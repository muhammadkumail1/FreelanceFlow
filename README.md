<div align="center">

# FreelanceFlow 🇵🇰

### Autonomous multi-agent financial intelligence for Pakistani freelancers

🏆 **1st place, AI Mustaqbil 2.0 Hackathon** (Inseyab × NASTP, Open Innovation Track). Score 86/100, built in 24 hours by a 3-person team.

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React_+_Vite-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Groq](https://img.shields.io/badge/Groq-Llama_3.1_/_3.3-F55036?style=flat-square)
![WebSockets](https://img.shields.io/badge/Streaming-WebSockets-4B32C3?style=flat-square)

</div>

---

## The problem

Pakistani freelancers lose **4–8% of their earnings** between platform fees, FX spreads and withholding tax, and they usually decide *when* and *how* to withdraw by gut feel. FreelanceFlow runs a team of specialized agents that look at live exchange rates, fee schedules and FBR tax rules, then return a single personalized recommendation.

## How it works

```mermaid
flowchart LR
    U[Freelancer profile<br/>+ withdrawal history] --> H[History Agent]
    H --> R[Rate Intelligence<br/>live PKR/USD]
    H --> F[Fee Optimizer<br/>deterministic]
    F --> L[Latency Optimizer<br/>deterministic]
    R & F --> T[Tax & Compliance<br/>FBR WHT rules]
    R & F & T --> C[Conflict Resolution]
    C --> A[Advisory Agent]
    L --> A
    A --> O[Recommendation<br/>streamed to UI]
```

| # | Agent | Model | Job |
|---|---|---|---|
| 1 | **History** | Llama 3.1 8B | Reads the profile and withdrawal log, builds context |
| 2 | **Rate Intelligence** | Llama 3.3 70B | Pulls the live PKR/USD rate and analyzes the 30-day trend |
| 3 | **Fee Optimizer** | Pure Python | Calculates exact net PKR per platform (Payoneer, Wise, Upwork) |
| 3b | **Latency Optimizer** | Pure Python | Finds the fastest delivery path, trading cost against speed |
| 4 | **Tax & Compliance** | Llama 3.3 70B | Applies FBR withholding tax (1% filer / 2% non-filer) |
| 5 | **Conflict Resolution** | Llama 3.3 70B | Reconciles contradictions, e.g. "rate says HOLD, tax says WITHDRAW" |
| 6 | **Advisory** | Llama 3.3 70B | Combines everything into one actionable recommendation |

**Engineering highlights**
- Pipelines for multiple users run **concurrently on asyncio**, and every agent status change is **streamed live over WebSockets** to the React UI.
- Deterministic math stays in Python instead of going to an LLM, so fee and latency figures are exact and cheap to compute. The LLMs are used only where judgment is needed.
- A dedicated conflict-resolution step stops contradictory agent outputs from reaching the user.

---

## Tech stack

| Layer | Technology |
|---|---|
| Backend | FastAPI, asyncio, WebSockets |
| LLMs | Groq API (Llama 3.1 8B + Llama 3.3 70B) |
| Storage | JSON file store (users, withdrawal history, pipeline results) |
| FX data | ExchangeRate-API (free tier, live rate) |
| Frontend | React + Vite, Recharts |
| Deploy | Render (backend, `render.yaml`) + Vercel (frontend, `vercel.json`) |

---

## Quick start

**Prerequisites:** Python 3.10+, Node.js 18+, and a free [Groq API key](https://console.groq.com).

```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate          # Windows: .\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env              # then set GROQ_API_KEY
python main.py                    # http://localhost:8000
```

```bash
# Frontend (new terminal)
cd frontend
npm install
npm run dev                       # http://localhost:5173
```

### Demo walkthrough
1. Open `http://localhost:5173` and go to **Setup**. Two demo profiles (Ahmed, a filer, and Sara, a non-filer) are pre-filled.
2. Click **⚡ Run Both Pipelines**.
3. Watch the **Pipeline** tab, where each agent lights up live as it runs.
4. **Output** shows the two recommendations side by side.

---

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/login` | Demo login |
| POST | `/api/users` | Create a user profile |
| GET | `/api/users/{user_id}` | Get a user profile |
| GET | `/api/users/{user_id}/history` | Get withdrawal history |
| POST | `/api/pipeline/run` | Start a pipeline, returns `run_id` |
| WS | `/ws/pipeline/{run_id}` | Stream live agent updates |

---

## Project structure

```
backend/
├── main.py            # FastAPI app, REST + WebSocket endpoints
├── pipeline.py        # Async orchestrator, emits per-agent events
├── database.py        # JSON file store + demo seed data
├── models.py          # Pydantic models
└── agents/            # history, rate, fee, latency, tax, conflict, advisory
frontend/
└── src/
    ├── App.jsx        # Tab state + WebSocket handler
    ├── api.js         # REST / WebSocket client
    └── components/    # Landing, Login, Setup, Pipeline, Output, AdvisorChatbot
```

More detail: [TECHNICAL_DOCUMENTATION.md](TECHNICAL_DOCUMENTATION.md) · [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) · [RUNNING_STEPS.md](RUNNING_STEPS.md)

---

## Assumptions & notes

- Fee schedules come from public platform pages (Payoneer 2%; Wise ~0.41% + $3.69 fixed).
- FBR WHT: 1% for filers, 2% for non-filers (Finance Act 2024, Section 236Y).
- The live rate comes from ExchangeRate-API. The 30-day history is generated around the live rate for the demo.
- No platform credentials are ever stored or requested.

## Roadmap

- Real Payoneer / Wise API integration
- An ML model to predict withdrawal patterns
- SMS / email alerts when it's a good time to withdraw
- Support for non-USD earners
- An audit log of every agent decision
