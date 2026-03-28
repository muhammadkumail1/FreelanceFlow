# FreelanceFlow 🇵🇰
**Autonomous Multi-Agent Financial Intelligence for Pakistani Freelancers**

AI Mustaqbil 2.0 · Open Innovation Track

---

## What It Does

Analyzes when and how a Pakistani freelancer should withdraw earnings by running 6 specialized AI agents:

1. **History Agent** (Groq Llama 3.1 8B) — reads profile & withdrawal log
2. **Rate Intelligence Agent** (Groq Llama 3.3 70B) — fetches live PKR/USD, analyzes 30-day trend
3. **Fee Optimizer Agent** (Python math) — calculates exact net PKR per platform
4. **Tax & Compliance Agent** (Groq Llama 3.3 70B) — applies FBR WHT rules (1% filer / 2% non-filer)
5. **Conflict Resolution Agent** (Groq Llama 3.3 70B) — detects contradictions (rate says HOLD, tax says WITHDRAW)
6. **Advisory Agent** (Groq Llama 3.3 70B) — synthesizes everything into one personalized recommendation

Both user pipelines run **concurrently** and stream status updates live via **WebSocket**.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI + Python |
| LLM | Groq API (Llama 3.1 8B + 3.3 70B) |
| Database | SQLite (aiosqlite async) |
| Live FX Rate | ExchangeRate-API (free, no auth) |
| Streaming | WebSocket (FastAPI) |
| Frontend | React + Vite |
| Charts | Recharts |
| Styling | Custom CSS |

---

## Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- A free Groq API key from https://console.groq.com

---

### Backend

```bash
cd backend

# 1. Create virtual environment
python -m venv venv

# Windows PowerShell:
.\venv\Scripts\Activate.ps1

# 2. Install dependencies
pip install -r requirements.txt

# 3. Create .env file
cp .env.example .env
# Edit .env and add your Groq API key:
# GROQ_API_KEY=gsk_your_actual_key_here

# 4. Run the server
python main.py
# Server starts at http://localhost:8000
# DB is auto-created with demo data (Ahmed + Sara)
```

---

### Frontend

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev
# Opens at http://localhost:5173
```

---

## How to Run the Demo

1. Open `http://localhost:5173`
2. Click **Setup** tab — Ahmed and Sara's profiles are pre-filled
3. Click **⚡ Run Both Pipelines**
4. Watch the **Pipeline** tab — 6 agents per user, live WebSocket updates
5. Auto-navigates to **Output** when complete — side-by-side results

---

## Project Structure

```
freelanceflow/
├── backend/
│   ├── main.py              ← FastAPI app + WebSocket
│   ├── pipeline.py          ← Orchestrator (parallel asyncio)
│   ├── models.py            ← Pydantic models
│   ├── database.py          ← SQLAlchemy async + seed data
│   ├── requirements.txt
│   ├── .env.example
│   └── agents/
│       ├── history_agent.py
│       ├── rate_agent.py    ← Fetches live PKR/USD
│       ├── fee_agent.py     ← Pure Python math, no LLM
│       ├── tax_agent.py
│       ├── conflict_agent.py
│       └── advisory_agent.py
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx          ← Tab state + WebSocket handler
        ├── api.js           ← API/WebSocket client
        ├── styles.css       ← Dark crypto design system
        └── components/
            ├── DashboardPage.jsx
            ├── SetupPage.jsx
            ├── PipelinePage.jsx
            └── OutputPage.jsx
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/pipeline/run` | Start pipeline, returns `run_id` |
| WS | `/ws/pipeline/{run_id}` | Stream live agent updates |
| GET | `/api/users/{user_id}` | Get user profile |
| GET | `/api/users/{user_id}/history` | Get withdrawal history |

---

## Notes

- All fee schedules are hardcoded from public platform pages (Payoneer 2%, Wise ~0.41% + $3.69 fixed)
- FBR WHT rates: filer 1%, non-filer 2% (Finance Act 2024, Section 236Y)
- Rate data: live from ExchangeRate-API free tier; 30-day history is generated around the live rate

---

## Deployment

### Push to Repository (With Force)

```bash
# Stage all changes
git add .

# Commit with message
git commit -m "Production release: 6-agent pipeline, dual recommendations, advanced UI"

# Force push to main (replaces existing remote content)
git push -f origin main
```

### Production Environment Variables

Create `.env` in backend folder:
```
GROQ_API_KEY=gsk_your_key_here
DATABASE_PATH=./data/freelanceflow.db
ENVIRONMENT=production
```

### Running in Production

#### Backend (Gunicorn + Uvicorn)
```bash
cd backend
pip install gunicorn uvicorn

# Start with 4 workers
gunicorn main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

#### Frontend (Build + Serve)
```bash
cd frontend
npm run build
# Outputs optimized build to dist/

# Serve with a static server (e.g., http-server)
npx http-server dist -p 3000
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `GROQ_API_KEY not found` | Ensure `.env` file exists in backend folder with valid key |
| WebSocket connection fails | Check backend is running (`http://localhost:8000/api/health`) |
| `Module not found: agents` | Run from `backend/` folder, not root |
| Vite build errors | Delete `node_modules`, run `npm install` again |
| Database locked | Delete `data/` folder, it will auto-recreate with seed data |

---

## Future Enhancements

- Integration with actual Payoneer/Wise APIs for real-time rates
- Machine learning model for withdrawal pattern prediction
- SMS/Email notifications for optimal withdrawal windows
- Multi-currency support for non-USD earning users
- Detailed audit logs for all agent decisions
- No platform credentials are ever stored or requested
