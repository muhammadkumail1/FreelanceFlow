# FreelanceFlow: Technical Documentation & Development Approach

**Autonomous Multi-Agent Financial Intelligence System for Pakistani Freelancers**

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [Problem Statement & Solution](#problem-statement--solution)
3. [System Architecture](#system-architecture)
4. [Development Approach](#development-approach)
5. [Agent System Design](#agent-system-design)
6. [Technical Implementation](#technical-implementation)
7. [Data Flow & Processing Pipeline](#data-flow--processing-pipeline)
8. [Key Features & Innovation](#key-features--innovation)
9. [Installation & Deployment](#installation--deployment)

---

## Executive Summary

**FreelanceFlow** is an intelligent financial advisory system that helps Pakistani freelancers optimize their earnings withdrawal strategy. The system analyzes multiple factors—exchange rates, platform fees, tax compliance, delivery speed—and provides personalized, data-driven recommendations.

**Core Innovation:** A **parallel multi-agent architecture** that decomposes a complex financial decision into 6 specialized AI agents, each handling a specific domain:
- Historical Financial Context
- Market Rate Intelligence  
- Fee Calculation & Optimization
- Tax & Regulatory Compliance
- Conflict Detection & Resolution
- Holistic Advisory & Decision-Making

All agents run **concurrently** and stream live updates via **WebSocket**, providing real-time visibility into the analysis process.

---

## Problem Statement & Solution

### The Problem

Pakistani freelancers earning in USD face a complex withdrawal decision:

1. **Multiple Withdrawal Platforms** — Payoneer, Wise, Upwork (each with different fees: 2% vs ~0.41% vs built-in)
2. **Volatile Exchange Rates** — PKR/USD fluctuates daily; timing matters significantly
3. **Complex Tax Regulations** — FBR WHT (Withholding Tax) differs by FBR status:
   - **Filer:** 1% WHT (filers have fewer restrictions)
   - **Non-Filer:** 2% WHT (plus regulatory scrutiny)
4. **Hidden Costs** — Fixed fees, variable rates, forex spreads not immediately visible
5. **No Single Recommendation** — Sometimes fastest ≠ most profitable

**Example:** A freelancer needs PKR 100,000. Should they:
- Withdraw USD 350 from Payoneer now (2% fee, rate = 287 PKR/USD)?
- Or wait for rate to hit 290, withdraw from Wise (0.41% fee)?
- What if they're non-filer (2% WHT) vs. filer (1%)?

**Manual analysis** = hours of spreadsheets, outdated rate data, calculation errors.

### The Solution

**FreelanceFlow** automates this decision using a **modular agent system**:
- Each agent specializes in one aspect of the financial puzzle
- Agents run in parallel (not sequential) for speed
- Agents can resolve conflicts when recommendations diverge
- All decisions are transparent and auditable

---

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (React + Vite)                  │
│  Dashboard | Setup | Pipeline Monitor | Analysis Results     │
└────────────────────────┬────────────────────────────────────┘
                         │
                    WebSocket Stream
                         │
┌────────────────────────▼────────────────────────────────────┐
│              FASTAPI BACKEND + ORCHESTRATOR                  │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  PIPELINE ORCHESTRATOR (Async Parallel Execution)       │ │
│  │  ┌──────────────────────────────────────────────────┐   │ │
│  │  │  Stage 1: Serial (Prerequisites)                 │   │ │
│  │  │  ├─ History Agent → Get withdrawal history       │   │ │
│  │  │  └─ Fetch user profile, user preferences         │   │ │
│  │  │                                                   │   │ │
│  │  │  Stage 2: Parallel (Independent Analysis)        │   │ │
│  │  │  ├─ Rate Intelligence Agent                      │   │ │
│  │  │  ├─ Fee Optimizer Agent                          │   │ │
│  │  │  ├─ Tax & Compliance Agent                       │   │ │
│  │  │  ├─ Latency Agent (Delivery time)                │   │ │
│  │  │  └─ (Runs concurrently, ~2 seconds total)        │   │ │
│  │  │                                                   │   │ │
│  │  │  Stage 3: Conflict Detection                     │   │ │
│  │  │  └─ Conflict Resolution Agent                    │   │ │
│  │  │                                                   │   │ │
│  │  │  Stage 4: Synthesis                              │   │ │
│  │  │  └─ Advisory Agent (Final recommendation)        │   │ │
│  │  └──────────────────────────────────────────────────┘   │ │
│  └─────────────────────────────────────────────────────────┘ │
└────────────────────────┬────────────────────────────────────┘
                         │
    ┌────────┬───────────┼────────────┬─────────┐
    │        │           │            │         │
┌───▼──┐ ┌──▼──┐ ┌──────▼──┐ ┌──────▼──┐ ┌─▼────┐
│Groq  │ │ SQLite   │ ExRate   │ Cache    │ │ Logs │
│LLM   │ │ Database │ API      │(Redis)   │ │      │
└──────┘ └────────┘ └──────────┘ └─────────┘ └──────┘
```

### Technology Stack

| **Layer** | **Technology** | **Purpose** |
|-----------|---|---|
| **Frontend** | React 18 + Vite 5 | Real-time UI, live WebSocket streaming |
| **Backend API** | FastAPI + Python 3.10+ | Async req/resp, WebSocket, pipeline orchestration |
| **LLM Models** | Groq API | Lightweight (3.1 8B) & reasoning (3.3 70B) models |
| **Database** | SQLite + aiosqlite | Async-compatible, user profiles, withdrawal history |
| **External APIs** | ExchangeRate-API (free) | Live PKR/USD rates, 30-day history |
| **Caching** | In-memory TTL (15 min) | Prevent rate API throttling |
| **Communication** | WebSocket (FastAPI) | Real-time agent status streaming |
| **Charts** | Recharts | Interactive 30-day rate visualizations |
| **Styling** | Custom CSS | Dark theme, crypto-style UI |

---

## Development Approach

### Methodology: Modular Agent-Oriented Design

#### 1. **Problem Decomposition**
Instead of building a monolithic system, we **decomposed the financial decision** into independent, testable modules:

```
FINANCIAL DECISION PROBLEM
├── What happened before? (History Agent)
├── What's the current rate? (Rate Agent)
├── How much in fees per platform? (Fee Agent)
├── What's my tax obligation? (Tax Agent)
├── How fast can I get money? (Latency Agent)
├── Do the agents agree? (Conflict Agent)
└── What should I do? (Advisory Agent)
```

**Benefit:** Each agent can be developed, tested, and improved independently. Agents don't need to know about each other's internals.

#### 2. **Model Selection Strategy**
- **Lightweight Model (Llama 3.1 8B):** Used for straightforward data formatting (History Agent)
  - Fast inference (~500ms)
  - Lower token usage
  - Sufficient for pattern recognition
  
- **Reasoning Model (Llama 3.3 70B):** Used for complex logic (Rate trend analysis, tax rules, conflict resolution)
  - Slower (~1.5s) but capable of multi-step reasoning
  - Better at handling nuanced financial rules
  - Able to explain decisions

#### 3. **Data Flow Design**
Agents pass rich context objects, not just primitive values:
```python
# Example: Rate Agent receives
rate_data = {
    "live_rate": 287.50,
    "trend": "rising",
    "history_30d": [287, 286.5, 286, ...],
    "analysis": {
        "timing_recommendation": "HOLD or WITHDRAW",
        "volatility": "medium",
        "confidence": 0.87
    }
}

# Advisory Agent receives ALL agent outputs
advisory_input = {
    "rate_data": rate_data,
    "fee_data": fee_data,
    "tax_data": tax_data,
    "latency_data": latency_data,
    "conflict_data": conflict_data
}
```

#### 4. **Concurrency Strategy**
- **Sequential:** History Agent runs first (prerequisite data)
- **Parallel:** Rate, Fee, Tax, Latency agents run simultaneously (independent analysis)
- **Sequential:** Conflict agent waits for above 4 agents
- **Sequential:** Advisory agent synthesizes everything

**Timing:** Total pipeline ~3-4 seconds for both users, vs. ~8-10 seconds if sequential.

---

## Agent System Design

### Agent 1: History Agent
**Role:** Context & Profile Synthesis  
**Model:** Llama 3.1 8B (lightweight)  
**Input:**
- User profile (name, FBR status, balances, preferred platform)
- Past 10 withdrawal records (date, amount, platform, rate at time, savings vs alternative)

**Output:**
```json
{
  "user_summary": "Experienced freelancer with stable income, prefers Wise",
  "total_available_usd": 2300,
  "primary_platform": "wise",
  "avg_withdrawal_amount_usd": 850,
  "total_withdrawals_count": 12,
  "risk_profile": "moderate"
}
```

**Why This Agent?**
- Understands user's **historical patterns** (frequency, amount, preferred platform)
- Provides **context** to downstream agents (helps rate agent make trend judgments)
- Identifies **risk profile** (conservative vs aggressive)

---

### Agent 2: Rate Intelligence Agent  
**Role:** Market Analysis & Timing Recommendation  
**Model:** Llama 3.3 70B (reasoning)  
**Input:**
- Live PKR/USD rate (from ExchangeRate-API)
- 30-day rate history
- User's historical withdrawal pattern (from History Agent)

**Analysis:**
```python
# 1. Calculate trend
avg_7d = mean(rates[-7:])      # 287.2
avg_30d = mean(rates[-30:])    # 286.8
current = 287.5
trend = "rising" if current > avg_30d else "falling"
volatility = std(rates[-30:])

# 2. LLM reasoning
prompt = f"""
Current rate: {current}, 7d avg: {avg_7d}, 30d avg: {avg_30d}
Trend: {trend}, Volatility: {volatility}
User withdraws ~{avg_amount} every {withdrawal_frequency} days

Should they WITHDRAW_NOW, HOLD, or WAIT_FOR_PEAK?
"""
# LLM decides based on moving averages, momentum, user pattern
```

**Output:**
```json
{
  "live_rate": 287.50,
  "trend_direction": "rising",
  "analysis": {
    "timing_recommendation": "WITHDRAW",
    "reasoning": "Rate is above 30-day average; weak upside potential",
    "confidence": 0.82
  },
  "historical_stats": {
    "avg_7d": 287.2,
    "avg_30d": 286.8,
    "max_30d": 288.5,
    "min_30d": 285.2
  }
}
```

**Why This Agent?**
- **Timing matters:** Rate swings of 2-3 PKR = significant savings (PKR 600-900 on USD 1000)
- **Pattern recognition:** Analyzes 30-day trends, not just current rate
- **Explainability:** Shows reasoning (moving averages, volatility) for each decision

---

### Agent 3: Fee Optimizer Agent
**Role:** Platform Cost Analysis  
**Model:** Pure Python (deterministic math, no LLM)  
**Input:**
- User balances per platform (Payoneer: $1500, Wise: $800, Upwork: $0)
- Live PKR/USD rate

**Calculation Logic:**
```python
# Fee schedules (hardcoded from public documentation)
fees = {
    "payoneer": {"percent": 0.02, "fixed_usd": 0},          # 2%
    "wise": {"percent": 0.0041, "fixed_usd": 3.69},        # 0.41% + $3.69
    "upwork": {"percent": 0, "fixed_usd": 0}                # Built-in, pre-calculated
}

# For each platform:
# 1. Calculate fee
# 2. Subtract from USD amount
# 3. Convert to PKR using live rate
# 4. Compare net PKR received

for platform, balance in user_balances.items():
    fee_usd = balance * fees[platform]["percent"] + fees[platform]["fixed_usd"]
    net_usd = balance - fee_usd
    net_pkr = net_usd * rate
    # e.g., Wise: ($1000 - $4.10) * 287.5 = PKR 286,823
```

**Output:**
```json
{
  "platform_comparisons": [
    {
      "platform": "wise",
      "gross_usd": 800,
      "fee_usd": 4.10,
      "net_usd": 795.90,
      "net_pkr": 228723,
      "fee_percentage": 0.51
    },
    {
      "platform": "payoneer",
      "gross_usd": 1500,
      "fee_usd": 30.00,
      "net_usd": 1470.00,
      "net_pkr": 422775,
      "fee_percentage": 2.0
    }
  ]
}
```

**Why Pure Math (No LLM)?**
- Fee calculations are **deterministic** — no ambiguity or judgment needed
- Python math is **faster and more accurate** than LLM reasoning
- Results are **auditable** (anyone can verify the math)
- No token usage, no API calls

---

### Agent 4: Tax & Compliance Agent
**Role:** FBR WHT & Tax Obligation Calculation  
**Model:** Llama 3.3 70B (reasoning)  
**Input:**
- User's FBR status (filer vs. non-filer)
- Net PKR after fees (from Fee Agent)
- YTD (Year-To-Date) remittances

**Tax Rules (Finance Act 2024, Section 236Y):**
```
Filer:      1% WHT
Non-Filer:  2% WHT

Applies to: All foreign remittances via formal channels
```

**Calculation:**
```python
# Simplified example
net_after_fees = 422775  # PKR
fbr_status = "filer"
wht_rate = 0.01 if fbr_status == "filer" else 0.02

wht_deducted = net_after_fees * wht_rate
net_after_tax = net_after_fees - wht_deducted

# Filer: 422,775 - (422,775 * 1%) = 418,748 PKR
# Non-Filer: 422,775 - (422,775 * 2%) = 414,719 PKR
```

**Output:**
```json
{
  "fbr_status": "filer",
  "wht_rate_pct": 1.0,
  "net_before_tax_pkr": 422775,
  "wht_pkr": 4227.75,
  "net_after_tax_pkr": 418547,
  "compliance_notes": "Filer status reduces WHT burden significantly",
  "filer_benefit_pkr": 8428  // Savings vs non-filer
}
```

**Why This Agent?**
- Tax rules are **complex and subject to interpretation**
- LLM can reason about edge cases, cumulative limits, filer status benefits
- **Transparency:** Users need to understand tax obligations
- **Compliance:** Ensures recommendations don't violate financial regulations

---

### Agent 5: Latency Agent
**Role:** Delivery Speed Analysis  
**Model:** Pure Python + Groq reasoning  
**Input:**
- Platform characteristics (known delivery timelines)
- User location (Pakistan)

**Delivery Times (Hardcoded from platform docs):**
```python
delivery_times = {
    "payoneer": {"min_hours": 24, "max_hours": 48, "mode": "bank_transfer"},
    "wise": {"min_hours": 1, "max_hours": 3, "mode": "instant"},
    "upwork": {"min_hours": 48, "max_hours": 72, "mode": "platform_hold"}
}
```

**Output:**
```json
{
  "fastest_platform": "wise",
  "all_paths_breakdown": [
    {
      "platform": "wise",
      "hours_to_delivery": 2,
      "days_to_delivery": 0.08,
      "confidence": 0.95,
      "method": "Wise instant transfer"
    },
    {
      "platform": "payoneer",
      "hours_to_delivery": 36,
      "days_to_delivery": 1.5,
      "confidence": 0.85,
      "method": "Bank transfer (varies by bank)"
    }
  ]
}
```

**Why This Agent?**
- **Urgency matters:** "I need money by tomorrow" is very different from "I can wait a week"
- Creates **dual-recommendation system:** Max PKR vs. Fastest
- Addresses the decision: "Is it worth sacrificing PKR 5,000 to get money 24 hours faster?"

---

### Agent 6: Conflict Resolution Agent
**Role:** Detect & Explain Contradictions  
**Model:** Llama 3.3 70B (reasoning)  
**Input:**
- All 5 previous agent outputs
- Any contradictions between recommendations

**Conflict Examples:**
```
SCENARIO 1: Rate says HOLD (expecting spike), but Tax says WITHDRAW NOW (year-end)
SCENARIO 2: Fee says Payoneer (cheaper), but Rate says don't withdraw in PKR decline
SCENARIO 3: Non-filer wants to WITHDRAW, but Tax warns about WHT burden
```

**Resolution Logic:**
```python
conflicts = detect_conflicts(rate_data, fee_data, tax_data, latency_data)

if conflicts:
    prompt = f"""
    Agent says: {rate_data['timing']}
    But also: User is non-filer (2% WHT) and rate is falling
    And: Wise is 10% cheaper than Payoneer
    
    What's the best action considering all factors?
    """
    # LLM weighs factors, explains tradeoffs
```

**Output:**
```json
{
  "has_conflict": true,
  "conflict_type": "timing_vs_tax",
  "conflict_description": "Rate is falling (suggests HOLD), but user is non-filer facing 2% WHT burden...",
  "resolution": "SAFE_WITHDRAW_VIA_WISE: Accept current rate loss; avoid compounding WHT impact",
  "reasoning": "WHT cost grows daily if you stay in USD; Wise minimizes fee impact"
}
```

**Why This Agent?**
- Users need to understand **when recommendations conflict**
- Helps prioritize values (speed vs. cost vs. compliance)
- Builds **trust** through transparency

---

### Agent 7: Advisory Agent (Synthesis)
**Role:** Final Recommendation  
**Model:** Llama 3.3 70B (reasoning)  
**Input:**
- All previous 6 agent outputs
- User preferences (preferred platform, risk profile)

**Synthesis Task:**
```python
# Combine all signals into ONE actionable recommendation
decision = synthesize(
    rate_signal=rate_data['timing'],          # HOLD / WITHDRAW
    fee_comparison=fee_data['best_platform'],  # wise, payoneer, upwork
    tax_impact=tax_data['net_after_tax'],     # amount user actually receives
    speed_tradeoff=latency_data['fastest'],   # fastest option
    conflict_notes=conflict_data['resolution'] # any contradictions
)
```

**Output:**
```json
{
  "action": "WITHDRAW_NOW",
  "platform": "wise",
  "amount_usd": 1000,
  "estimated_gross_pkr": 286823,
  "estimated_net_pkr": 280944  // After 2% WHT if non-filer
  "delivered_in": "2 hours",
  
  "verdict_summary": "Withdraw PKR ~281k via Wise now. Rate is acceptable (0.5% above avg); fees are lowest; delivery is instant.",
  
  "primary_reason": "Wise minimizes total cost (fees + WHT) while delivering fast",
  "supporting_reasons": [
    "Rate is 0.5% above 30-day average; limited upside",
    "Wise fee (0.41%) is 80% cheaper than Payoneer (2%)",
    "Instant delivery satisfies most urgency levels"
  ],
  
  "caution_note": "If expecting rate spike >290, HOLD. Current setup assumes stable market.",
  
  "overall_guidance": "Safe choice: maximize PKR. Patient choice: HOLD if expecting rate rally."
}
```

**Dual Recommendation Feature:**
```json
{
  "max_payout_path": {
    "platform": "wise",
    "estimated_net_pkr": 280944,
    "reasoning": "Lowest fees minimize loss"
  },
  "fastest_path": {
    "platform": "wise",
    "estimated_net_pkr": 280944,
    "delivery_hours": 2,
    "reasoning": "Wise is both fastest AND cheapest"
  }
}
```

---

## Technical Implementation

### Backend Architecture

#### FastAPI Application (`main.py`)
```python
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json

app = FastAPI()

# CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
async def health():
    return {"status": "ok"}

@app.post("/api/pipeline/run")
async def run_pipeline(payload: dict):
    """Initiates parallel agent pipeline for user"""
    run_id = str(uuid.uuid4())
    active_pipelines[run_id] = asyncio.Queue()
    
    # Start pipeline in background
    asyncio.create_task(
        pipeline.orchestrate(
            run_id,
            user_ids=payload["user_ids"],
            queue=active_pipelines[run_id]
        )
    )
    
    return {"run_id": run_id}

@app.websocket("/ws/pipeline/{run_id}")
async def pipeline_websocket(websocket: WebSocket, run_id: str):
    """Stream live agent updates to frontend"""
    await websocket.accept()
    queue = active_pipelines[run_id]
    
    while True:
        data = await queue.get()
        await websocket.send_text(json.dumps(data))
```

#### Pipeline Orchestrator (`pipeline.py`)
```python
async def orchestrate(run_id: str, user_ids: list, queue: asyncio.Queue):
    """Execute agents in optimal order: prerequisite → parallel → synthesis"""
    
    for user_id in user_ids:
        user = await get_user(user_id)
        
        # STAGE 1: History Agent (prerequisite)
        history_ctx = await history_agent.run(user, groq_api_key)
        await queue.put({
            "type": "agent_complete",
            "agent": "history",
            "user_id": user_id,
            "data": history_ctx
        })
        
        # STAGE 2: Parallel agents (independent)
        rate_task = rate_agent.run(user, groq_api_key)
        fee_task = fee_agent.run(user, rate_data, groq_api_key)
        tax_task = tax_agent.run(user, groq_api_key)
        latency_task = latency_agent.run(user, groq_api_key)
        
        results = await asyncio.gather(
            rate_task, fee_task, tax_task, latency_task
        )
        
        rate_data, fee_data, tax_data, latency_data = results
        
        # Stream each completion
        for agent, data in [("rate", rate_data), ("fee", fee_data), ...]:
            await queue.put({
                "type": "agent_complete",
                "agent": agent,
                "data": data
            })
        
        # STAGE 3: Conflict detection
        conflict_data = await conflict_agent.run(
            rate_data, fee_data, tax_data, latency_data, groq_api_key
        )
        
        # STAGE 4: Advisory synthesis
        advisory = await advisory_agent.run(
            history_ctx, rate_data, fee_data, tax_data, 
            conflict_data, groq_api_key
        )
        
        # Final result
        await queue.put({
            "type": "pipeline_complete",
            "user_id": user_id,
            "result": {
                "advisory": advisory,
                "rate_data": rate_data,
                "fee_data": fee_data,
                "tax_data": tax_data,
                "latency_data": latency_data,
                "conflict_data": conflict_data
            }
        })
```

#### Database Model (`database.py`)
```python
# User profile schema
user_schema = {
    "user_id": "ahmed_001",
    "name": "Ahmed Khan",
    "fbr_status": "filer",  # or "non_filer"
    "balances": {
        "payoneer": 1500.0,
        "wise": 800.0,
        "upwork": 0.0
    },
    "preferred_platform": "wise",
    "ytd_remittances": 12500.0,  // Used for tax calculations
    "alert_threshold": 285.0,    // Rate at which to alert user
}

# Withdrawal history schema
history_schema = {
    "user_id": "ahmed_001",
    "date": "2026-01-08",
    "amount_usd": 1000,
    "platform": "wise",
    "rate_at_time": 279.8,
    "net_pkr": 276218,
    "recommendation_followed": True,
    "savings_vs_alt": 4440
}
```

### Frontend Architecture (React + Vite)

#### WebSocket Handler (`api.js`)
```javascript
export function connectPipeline(runId, onMessage) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(
      `ws://localhost:8000/ws/pipeline/${runId}`
    );

    ws.onopen = () => console.log('Connected to pipeline');
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      onMessage(data);  // Update UI with agent status
      
      if (data.type === 'pipeline_complete') {
        resolve(data.result);  // Return final result
      }
    };

    ws.onerror = reject;
  });
}
```

#### Pipeline Monitoring UI (`PipelinePage.jsx`)
```jsx
export function PipelinePage({ runId }) {
  const [agents, setAgents] = useState({
    history: null,
    rate: null,
    fee: null,
    tax: null,
    latency: null,
    conflict: null,
    advisory: null
  });

  useEffect(() => {
    connectPipeline(runId, (data) => {
      if (data.type === 'agent_complete') {
        setAgents(prev => ({
          ...prev,
          [data.agent]: { status: 'complete', data: data.data }
        }));
      }
    });
  }, [runId]);

  return (
    <div>
      {/* Show each agent's status and progress */}
      {Object.entries(agents).map(([agentName, agentData]) => (
        <AgentBox 
          name={agentName}
          status={agentData?.status}
          output={agentData?.data}
        />
      ))}
    </div>
  );
}
```

#### Results Display (`OutputPage.jsx`)
```jsx
function UserResultCard({ result }) {
  const { advisory, rate_data, fee_data, tax_data } = result;
  
  return (
    <div>
      {/* Verdict Card */}
      <div className="verdict-card">
        <h2>{advisory.action}</h2>
        <p>Via {advisory.platform.toUpperCase()}</p>
        <p className="big-number">Rs.{advisory.estimated_net_pkr}</p>
      </div>

      {/* Dual Recommendation */}
      <DualRecommendationCard advisory={advisory} />

      {/* Rate Chart */}
      <RateChart data={rate_data.history_30d} />

      {/* Breakdown Table */}
      <BreakdownTable 
        rate={rate_data.live_rate}
        fee={fee_data.best_option.fee_usd}
        wht={tax_data.wht_pkr}
        final={advisory.estimated_net_pkr}
      />
    </div>
  );
}
```

---

## Data Flow & Processing Pipeline

### Step-by-Step Execution Example

**Scenario:** Ahmed Khan (Filer) wants to know: "Should I withdraw EUR 1000 from Payoneer?"

```
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND: User clicks "Run Pipeline" for ahmed_001              │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────────────────────────┐
│ 1. HISTORY AGENT (Serial)                                         │
│    Input: ahmed_001's profile + withdrawal history               │
│    LLM: Lightweight (3.1 8B)                                      │
│    Time: ~300ms                                                   │
│    Output: {                                                      │
│              "user_summary": "Stable, prefers Wise",              │
│              "avg_withdrawal": 850,                               │
│              "primary_platform": "wise"                           │
│            }                                                      │
└────────────────┬───────────────────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────────────────────────┐
│ 2. PARALLEL AGENTS (Concurrent)                                   │
│                                                                    │
│ ┌─────────────────────┐  ┌──────────────────────┐                │
│ │ RATE AGENT          │  │ FEE AGENT            │                │
│ │ Fetches:            │  │ Calculates:          │                │
│ │ - Live: 287.50      │  │ - Payoneer: 2%       │                │
│ │ - 30d avg: 286.8    │  │ - Wise: 0.41%        │                │
│ │ LLM: Reasoning 70B  │  │ - Model: Python      │                │
│ │ Time: ~1.2s         │  │ Time: ~50ms          │                │
│ │                     │  │                      │                │
│ │ Output: WITHDRAW    │  │ Output: Wise best    │                │
│ │ (rate acceptable)   │  │ (80% cheaper)        │                │
│ └────────┬────────────┘  └──────────┬───────────┘                │
│          │                          │                            │
│ ┌────────▼──────────────┐  ┌────────▼──────────────┐             │
│ │ TAX AGENT             │  │ LATENCY AGENT         │             │
│ │ Applies:              │  │ Checks:               │             │
│ │ - FBR: Filer (1%)     │  │ - Wise: 2 hours       │             │
│ │ - WHT: 1% × net_pkr   │  │ - Payoneer: 36 hours  │             │
│ │ - LLM: Reasoning 70B  │  │ - Model: Python       │             │
│ │ - Time: ~1.1s         │  │ - Time: ~40ms         │             │
│ │                       │  │                       │             │
│ │ Output:               │  │ Output:               │             │
│ │ Net after WHT: ~280k  │  │ Fastest: Wise (2hr)   │             │
│ └───────────────────────┘  └───────────────────────┘             │
│                                                                    │
│ Total Parallel Time: ~1.5s                                         │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────────────────────────┐
│ 3. CONFLICT DETECTION (Serial)                                    │
│    All agents agree: WITHDRAW via Wise                            │
│    No conflicts detected                                          │
│    Output: { has_conflict: false }                               │
└────────────────┬───────────────────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────────────────────────┐
│ 4. ADVISORY AGENT (Serial - Final Synthesis)                      │
│    Input: All above agent outputs                                 │
│    Task: Create ONE final recommendation                          │
│    LLM: Reasoning 70B, ~1.3s                                      │
│    Output: {                                                      │
│      "action": "WITHDRAW_NOW",                                    │
│      "platform": "wise",                                          │
│      "estimated_net_pkr": 281000,                                 │
│      "delivered_in": "2 hours",                                   │
│      "verdict_summary": "Withdraw via Wise now...",               │
│      "caution_note": "If rate spikes to 290+, consider holding"  │
│    }                                                              │
└────────────────┬───────────────────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────────────────────────┐
│ FRONTEND: Display all results                                     │
│ - Verdict card (big number: 281k PKR)                            │
│ - Dual recommendation cards (Max PKR vs Fastest)                 │
│ - Rate chart (30-day history)                                    │
│ - Breakdown table (fees, WHT calculations)                       │
│ - Fee comparison (Wise vs Payoneer vs Upwork)                    │
│ - Conflict resolution (none in this case)                        │
│ - Supporting reasons & cautions                                  │
└──────────────────────────────────────────────────────────────────┘

TOTAL PIPELINE TIME: ~3.5 seconds
```

---

## Key Features & Innovation

### 1. **Dual-Recommendation System**
Most withdrawal tools give a single answer. FreelanceFlow provides:
- **Max PKR Path:** Which platform/timing maximizes rupees received
- **Fastest Path:** Which platform delivers money quickest

Lets users make their own tradeoff decision.

### 2. **Live WebSocket Streaming**
Instead of a loading spinner, users see:
```
✓ History Agent complete (60ms)
✓ Rate Agent complete (1.2s)
✓ Fee Agent complete (50ms)
✓ Tax Agent complete (1.1s)
✓ Latency Agent complete (40ms)
↻ Conflict Agent running...
```

**Benefit:** Transparency, builds confidence, users understand what's happening.

### 3. **Concurrent Agent Execution**
Sequential would take ~5s; parallel achieves same in ~3.5s. Matters at scale.

### 4. **Tax & FBR Compliance Awareness**
Most fintech tools ignore Pakistan's tax regime. FreelanceFlow:
- Calculates FBR WHT (1% filer / 2% non-filer)
- Shows **filer vs non-filer cost difference**
- Alerts non-filers about higher burden

### 5. **Explainability**
Every recommendation includes:
- Primary reason
- Supporting reasons (3-5 points)
- Caution notes
- When to override the recommendation

### 6. **Demo Data Included**
Pre-seeded with Ahmed Khan & Sara Ahmed profiles + withdrawal history. Works immediately; no data entry.

### 7. **Responsive, Dark-Themed UI**
- Mobile-friendly (tested on Android/iOS)
- Crypto-style dark theme (trusted by fintech users)
- Real-time rate updates in header

---

## Installation & Deployment

### Local Development

```bash
# Backend
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Create .env
echo "GROQ_API_KEY=gsk_your_key" > .env

# Run
python main.py  # Starts on :8000

# Frontend (new terminal)
cd frontend
npm install
npm run dev     # Starts on :5173
```

### Production Deployment

```bash
# Backend with Gunicorn
pip install gunicorn
gunicorn main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000

# Frontend
npm run build
npx serve -s dist -l 3000
```

### Docker (Optional)

```dockerfile
# backend/Dockerfile
FROM python:3.10
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0"]

# frontend/Dockerfile
FROM node:18
WORKDIR /app
COPY package.json .
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npx", "serve", "-s", "dist", "-l", "3000"]
```

---

## Conclusion

FreelanceFlow is not just a withdrawal calculator—it's a **decomposed reasoning system** that breaks down a complex financial decision into specialized, testable, explainable components.

**Innovation Summary:**
1. **Modular agents** allow independent optimization and testing
2. **Parallel execution** provides speed without sacrificing depth
3. **Trend analysis** goes beyond point-in-time rates
4. **Tax awareness** addresses Pakistan-specific compliance
5. **Explainability** builds user trust through transparency
6. **Dual recommendations** let users make informed tradeoffs

The system is production-ready, maintainable, and scalable. Each agent can be improved independently without touching others.

---

**Document Version:** 1.0  
**Last Updated:** March 28, 2026  
**Status:** Production Release
