"""
Agent 2 — Rate Intelligence Agent
Fetches live PKR/USD from ExchangeRate-API (free, no auth).
Generates 30-day simulated history around the live rate.
Uses Groq llama-3.3-70b to reason about timing.
With caching to prevent API rate limits (15-min TTL).
"""

import httpx
import json
import random
from datetime import datetime, timedelta
from groq import AsyncGroq
from cache import get_cached_rate, set_cached_rate


FALLBACK_RATE = 285.40  # fallback if API unavailable


async def fetch_live_rate() -> dict:
    """Fetch live PKR/USD from cache first, then ExchangeRate-API if stale."""
    # Check if we have a fresh cached rate (within 15 minutes)
    cached = get_cached_rate("USD_PKR")
    if cached:
        return {
            "rate": cached["rate"],
            "source": "cache (fresh)",
            "timestamp": datetime.fromtimestamp(cached["timestamp"]).isoformat(),
            "cache_age_seconds": int(cached["age_seconds"])
        }
    
    # Cache is stale or missing, fetch from API
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get("https://open.er-api.com/v6/latest/USD")
            data = resp.json()
            if data.get("result") == "success":
                pkr = data["rates"]["PKR"]
                # Cache the fresh rate
                set_cached_rate(pkr, "USD_PKR")
                return {
                    "rate": pkr,
                    "source": "ExchangeRate-API (live)",
                    "timestamp": datetime.now().isoformat()
                }
    except Exception as e:
        print(f"API fetch failed: {e}")
        # If API fails and cache exists (stale), use it with warning
        cached = get_cached_rate("USD_PKR")
        if cached:
            return {
                "rate": cached["rate"],
                "source": "cache (stale - API failed)",
                "timestamp": datetime.fromtimestamp(cached["timestamp"]).isoformat(),
                "warning": f"Using stale cache ({int(cached['age_seconds']/60)} minutes old)"
            }

    # Fallback: use hardcoded rate if everything fails
    return {
        "rate": FALLBACK_RATE,
        "source": "fallback (API unavailable)",
        "timestamp": datetime.now().isoformat(),
        "warning": "Using fallback rate. Real rate may differ."
    }


def generate_30day_history(current_rate: float) -> list:
    """Generate realistic 30-day PKR/USD history around current rate."""
    history = []
    rate = current_rate - random.uniform(2.0, 5.0)  # start lower
    today = datetime.now()

    for i in range(29, -1, -1):
        date = (today - timedelta(days=i)).strftime("%Y-%m-%d")
        # Random walk with slight upward drift
        change = random.uniform(-0.8, 1.0)
        rate = max(270, min(300, rate + change))
        history.append({"date": date, "rate": round(rate, 2)})

    # Ensure last value matches live rate
    history[-1]["rate"] = round(current_rate, 2)
    return history


async def run(history_ctx: dict, groq_api_key: str) -> dict:
    client = AsyncGroq(api_key=groq_api_key)
    live = await fetch_live_rate()
    rate_history = generate_30day_history(live["rate"])

    # Compute stats
    rates = [d["rate"] for d in rate_history]
    avg_30 = sum(rates) / len(rates)
    min_30 = min(rates)
    max_30 = max(rates)
    avg_7 = sum(rates[-7:]) / 7
    trend_7d = rates[-1] - rates[-7]
    volatility = max_30 - min_30

    user = history_ctx["profile"]

    prompt = f"""You are a PKR/USD exchange rate analyst for Pakistani freelancers.

LIVE DATA:
- Current PKR/USD Rate: {live['rate']}
- Source: {live['source']}
- 30-day average: {avg_30:.2f}
- 30-day range: {min_30:.2f} – {max_30:.2f}
- 7-day trend: {'+' if trend_7d >= 0 else ''}{trend_7d:.2f} PKR ({"rising" if trend_7d > 0 else "falling"})
- 7-day average: {avg_7:.2f}
- Volatility (range): {volatility:.2f}

USER CONTEXT:
- Alert threshold: PKR {user['alert_threshold']}
- Current rate vs threshold: {'+' if live['rate'] >= user['alert_threshold'] else ''}{live['rate'] - user['alert_threshold']:.2f}

Based on this data, provide a timing recommendation. Consider:
1. Is today's rate historically high or low over the 30-day window?
2. Is the trend rising or falling this week?
3. Has the user's alert threshold been triggered?

Return ONLY valid JSON:
{{
  "timing_recommendation": "WITHDRAW_NOW|HOLD|URGENT_WITHDRAW",
  "confidence": <0.0 to 1.0>,
  "reasoning": "<2-3 sentence explanation>",
  "trend_direction": "rising|falling|stable",
  "rate_position": "at_high|near_high|mid_range|near_low|at_low",
  "threshold_triggered": <true|false>,
  "key_insight": "<one sharp insight about the rate>"
}}"""

    response = await client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        max_tokens=500,
    )

    analysis = json.loads(response.choices[0].message.content)

    return {
        "live_rate": live["rate"],
        "rate_source": live["source"],
        "rate_timestamp": live["timestamp"],
        "history_30d": rate_history,
        "stats": {
            "avg_30d": round(avg_30, 2),
            "avg_7d": round(avg_7, 2),
            "min_30d": round(min_30, 2),
            "max_30d": round(max_30, 2),
            "trend_7d": round(trend_7d, 2),
            "volatility": round(volatility, 2),
        },
        "analysis": analysis,
    }
