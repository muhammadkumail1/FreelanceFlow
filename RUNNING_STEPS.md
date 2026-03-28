# FreelanceFlow - Running Steps Guide

## Prerequisites
- Python 3.9+ (installed)
- Node.js 16+ (installed)
- GROQ_API_KEY environment variable set
- Virtual environment activated (backend/.venv)

---

## 🚀 QUICK START (2 Commands)

### Terminal 1: Start Backend
```bash
cd c:\Users\hp\Desktop\Freelance\Hackathon\backend
python main.py
```
✓ Should print: `Uvicorn running on http://0.0.0.0:8000`

### Terminal 2: Start Frontend
```bash
cd c:\Users\hp\Desktop\Freelance\Hackathon\frontend
npm run dev
```
✓ Should print: `VITE v... ready in ... ms`
✓ Open: http://localhost:5174

---

## 📋 STEP-BY-STEP SETUP

### 1️⃣ Backend Setup

#### 1.1 Navigate to Backend
```bash
cd c:\Users\hp\Desktop\Freelance\Hackathon\backend
```

#### 1.2 Activate Virtual Environment (Windows)
```bash
.\.venv\Scripts\Activate.ps1
```

**If you get execution policy error:**
```bash
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\.venv\Scripts\Activate.ps1
```

**Expected output:** `(.venv)` appears at start of prompt

#### 1.3 Verify GROQ_API_KEY is Set
```bash
$env:GROQ_API_KEY
```
✓ Should show your API key (not empty)

**If empty, set it:**
```bash
$env:GROQ_API_KEY = "your-groq-api-key-here"
```

#### 1.4 Start Backend Server
```bash
python main.py
```

**Expected output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

**Test health endpoint in another terminal:**
```bash
curl http://localhost:8000/api/health
```
Should return: `{"status":"healthy"}`

---

### 2️⃣ Frontend Setup

#### 2.1 Open New Terminal (Keep Backend Running)

#### 2.2 Navigate to Frontend
```bash
cd c:\Users\hp\Desktop\Freelance\Hackathon\frontend
```

#### 2.3 Install Dependencies (First Time Only)
```bash
npm install
```

#### 2.4 Start Dev Server
```bash
npm run dev
```

**Expected output:**
```
VITE v5.x.x ready in XXX ms

➜  Local:   http://localhost:5174/
```

#### 2.5 Open in Browser
```
http://localhost:5174
```

✓ You should see the landing page with "MASTER YOUR WITHDRAWAL STRATEGY"

---

## 🧪 TESTING THE SYSTEM

### 1. Landing Page → Login
1. Click **"Start Optimizing"** button
2. Click **← Back** to return to landing
3. Click **"Start Optimizing"** again
4. Select **"Ahmed Khan"** or **"Sara Ahmed"**
5. Auto-populate credentials, click **"Sign In"**

### 2. Dashboard (Edit Profile)
1. Change platform balances:
   - Payoneer: $500
   - Wise: $200
   - Upwork: $300
2. Change currency to **EUR** or **GBP**
3. Watch exchange rate update in real-time
4. Click **Setup** tab

### 3. Setup Page (Exchange Rates)
1. Verify conversion rate displays (e.g., "1 EUR = 315 PKR")
2. Change currency dropdown
3. Verify exchange rate updates

### 4. Run Pipeline (Full AI Analysis)
1. Go to **Pipeline** tab
2. Click anywhere on the page (or button if visible)
3. Watch agents execute sequentially:
   - ✓ History Agent (loads user context)
   - ✓ Rate Intelligence (fetches live PKR/USD)
   - ✓ Fee Optimizer (calculates platform costs)
   - **✓ Latency Intelligence (NEW - calculates fastest path)**
   - ✓ Tax & Compliance (applies WHT)
   - ✓ Conflict Resolution (checks for conflicts)
   - ✓ Advisory Agent (generates DUAL recommendations)

### 5. Output Page (Results)
Expected to see:
- ✓ Max Payout Path (highest PKR option)
- ✓ Fastest Path (lowest delivery time option)
- ✓ Both with fee breakdown, delivery days, net amounts

---

## 🔍 VERIFY NEW FEATURES

### Check Cache is Working
1. Run pipeline once
2. Wait <5 seconds
3. Run pipeline again
4. Check browser console → API should show "cache (fresh)"

### Check Latency Agent
1. Go to Output page after pipeline completes
2. Look for "fastest_path" section (should show hours/days)
3. Should show "speed_premium_cost_pkr" (cost of choosing speed)

### Check Dual Recommendations
1. Both "max_payout_path" AND "fastest_path" should appear
2. Each should have different platforms/delivery times
3. Example:
   - Max Payout: Payoneer, 5 days, Rs.142,500
   - Fastest: Wise, 1 day, Rs.142,000 (costs Rs.500 extra)

---

## 🐛 TROUBLESHOOTING

### Backend won't start
```bash
# Check if port 8000 is already in use
netstat -ano | findstr :8000

# Kill process using port 8000
taskkill /PID <PID> /F

# Or use different port
python main.py --port 8001
```

### Frontend won't start
```bash
# Clear node_modules cache
rm -r node_modules package-lock.json
npm install
npm run dev
```

### GROQ API key missing
```bash
# Check .env file exists
cat .env

# If missing, create it
echo "GROQ_API_KEY=your-key-here" > .env
```

### Exchange rate not updating
```bash
# Check cache file
cat backend/data/rate_cache.json

# If stuck, clear cache
rm backend/data/rate_cache.json
```

### Rate agent timing out
1. Check internet connection
2. API might be rate-limited (use cache)
3. Try again after 2 minutes

---

## 📊 API ENDPOINTS AVAILABLE

### Authentication
```
POST /api/auth/login
Body: {"user_id": "ahmed_001", "password": "demo123"}
```

### User Management
```
GET /api/users/{user_id}
PUT /api/users/{user_id}
```

### Pipeline Execution
```
POST /api/pipeline/run
Body: {"user": UserProfile}
```

### WebSocket (Real-time Updates)
```
WS /ws/pipeline/{run_id}
```

### Health Check
```
GET /api/health
```

---

## 📁 PROJECT STRUCTURE

```
Hackathon/
├── backend/
│   ├── cache.py                    ← NEW (rate caching)
│   ├── main.py                     (FastAPI server)
│   ├── models.py                   (request/response schemas)
│   ├── database.py                 (user persistence)
│   ├── pipeline.py                 (agent orchestration)
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── history_agent.py
│   │   ├── rate_agent.py           (MODIFIED - uses cache)
│   │   ├── fee_agent.py
│   │   ├── latency_agent.py        ← NEW
│   │   ├── tax_agent.py
│   │   ├── conflict_agent.py
│   │   └── advisory_agent.py       (MODIFIED - dual recommendations)
│   └── utils/
│       ├── __init__.py
│       └── latency_data.py         ← NEW (gateway speeds)
│
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx
    │   ├── api.js
    │   ├── styles.css
    │   └── components/
    │       ├── LandingPage.jsx
    │       ├── LoginPage.jsx
    │       ├── DashboardPage.jsx
    │       ├── SetupPage.jsx
    │       ├── PipelinePage.jsx
    │       └── OutputPage.jsx
```

---

## ⏱️ EXPECTED PERFORMANCE

| Component | Time |
|-----------|------|
| Landing Page Load | <500ms |
| Login | <1s |
| Dashboard Load | <2s |
| Exchange Rate Fetch | <5s (first) / <100ms (cached) |
| Full Pipeline Run | 15-30s |
| Output Display | <2s |

---

## 🎯 DEMO USERS

### User 1: Ahmed Khan (Filer)
- **User ID:** `ahmed_001`
- **Password:** `demo123`
- **FBR Status:** Filer (1% WHT)
- **Default Balances:** Payoneer $1,500 | Wise $800 | Upwork $0

### User 2: Sara Ahmed (Non-Filer)
- **User ID:** `sara_002`
- **Password:** `demo123`
- **FBR Status:** Non-Filer (2% WHT)
- **Default Balances:** Payoneer $400 | Wise $0 | Upwork $0

---

## 📚 WHAT TO TEST

- [x] Landing page design (NFT.io style)
- [x] Login/authentication flow
- [x] Dashboard profile editing
- [x] Real-time exchange rates (multi-currency)
- [x] **NEW: Caching system** (rate is fresh within 15 mins)
- [x] **NEW: Latency calculations** (gateway speeds)
- [x] **NEW: Dual recommendations** (max payout + fastest)
- [x] Pipeline visualization with real-time agent status
- [x] Output with detailed fee breakdown
- [x] Speed vs cost tradeoff display

---

## 🚀 NEXT STEPS

If you want to deploy:
1. Build frontend: `npm run build`
2. Serve static files from FastAPI
3. Set production GROQ API key
4. Use production database
5. Add HTTPS + domain

For local testing, current setup is complete!

---

Good luck! 🎉
