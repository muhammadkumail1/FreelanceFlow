from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import asyncio
import json
import uuid
import os
from dotenv import load_dotenv

from models import UserProfile, PipelineRunRequest, LoginRequest
from database import init_db, get_user, save_user, get_pipeline_history, get_user_by_credentials
from pipeline import run_pipeline

load_dotenv()


# Maps run_id → asyncio.Queue for WebSocket streaming
active_pipelines: dict[str, asyncio.Queue] = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(title="FreelanceFlow API", version="1.0.0", lifespan=lifespan)

# Configure CORS for development and production
dev_origins = ["http://localhost:5173", "http://localhost:5174", "http://localhost:3000", "http://127.0.0.1:5173"]
prod_origins = ["https://*.vercel.app"]  # Allow all Vercel deployments
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")

allowed_origins = dev_origins + [frontend_url] if frontend_url != "http://localhost:5173" else dev_origins
# Add Vercel pattern
allowed_origins.append("https://*.vercel.app")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── User Endpoints ──────────────────────────────────────────────────────────

@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "FreelanceFlow"}


@app.post("/api/users")
async def create_user(profile: UserProfile):
    await save_user(profile)
    return {"message": "User profile saved", "user_id": profile.user_id}


@app.get("/api/users/{user_id}")
async def read_user(user_id: str):
    user = await get_user(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@app.get("/api/users/{user_id}/history")
async def read_user_history(user_id: str):
    history = await get_pipeline_history(user_id)
    return {"user_id": user_id, "history": history}


@app.post("/api/auth/login")
async def login(payload: LoginRequest):
    user = await get_user_by_credentials(payload.user_id, payload.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"message": "Login successful", "user": user}


# ─── Pipeline Endpoints ──────────────────────────────────────────────────────

@app.post("/api/pipeline/run")
async def start_pipeline(request: PipelineRunRequest):
    """
    Start the multi-agent pipeline for two users.
    Returns a run_id — client should immediately open WebSocket to /ws/pipeline/{run_id}.
    """
    run_id = str(uuid.uuid4())
    queue: asyncio.Queue = asyncio.Queue()
    active_pipelines[run_id] = queue

    async def callback(update: dict):
        if run_id in active_pipelines:
            await active_pipelines[run_id].put(update)

    # Fire and forget — results stream via WebSocket
    asyncio.create_task(run_pipeline(request, callback, run_id))

    return {"run_id": run_id, "message": "Pipeline started — connect to WebSocket for live updates"}


# ─── WebSocket ───────────────────────────────────────────────────────────────

@app.websocket("/ws/pipeline/{run_id}")
async def pipeline_websocket(websocket: WebSocket, run_id: str):
    await websocket.accept()

    if run_id not in active_pipelines:
        await websocket.send_text(json.dumps({"type": "error", "message": "Run ID not found"}))
        await websocket.close()
        return

    queue = active_pipelines[run_id]

    try:
        while True:
            try:
                data = await asyncio.wait_for(queue.get(), timeout=120.0)
            except asyncio.TimeoutError:
                await websocket.send_text(json.dumps({"type": "timeout"}))
                break

            await websocket.send_text(json.dumps(data))

            if data.get("type") in ("pipeline_complete", "pipeline_error"):
                break

    except WebSocketDisconnect:
        pass
    finally:
        active_pipelines.pop(run_id, None)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
