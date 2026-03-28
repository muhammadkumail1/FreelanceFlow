"""
Agent 6 — Advisory Agent
Synthesizes all upstream outputs into DUAL personalized recommendations.
1. Max Payout Path (optimize for highest final PKR)
2. Fastest Path (optimize for lowest delivery time)

Uses Groq llama-3.3-70b-versatile for synthesis only.
Returns both options so user can decide.
"""

import json
from groq import AsyncGroq


async def run(
    history_ctx: dict,
    rate_data: dict,
    fee_data: dict,
    latency_data: dict,
    tax_data: dict,
    conflict_data: dict,
    groq_api_key: str,
) -> dict:
    client = AsyncGroq(api_key=groq_api_key)
    user = history_ctx["profile"]
    summary = history_ctx.get("summary", {})

    # Get actual comparison data
    best_platform = fee_data.get("best_platform", "payoneer")
    best_comp = next(
        (c for c in fee_data.get("platform_comparisons", []) if c["platform"] == best_platform),
        {"platform": best_platform, "net_pkr": 0, "amount_usd": 0}
    )

    # Get fastest platform data
    fastest_platform = latency_data.get("fastest_platform", best_platform)
    fastest_comp = next(
        (c for c in latency_data.get("all_paths_breakdown", []) if c.get("platform") == fastest_platform),
        {"platform": fastest_platform, "net_pkr": 0, "balance_usd": 0}
    )
    
    # Use actual balance from history for amount_usd if not in comp
    best_amount_usd = best_comp.get("amount_usd", user["balances"].get(best_platform, 0))
    fastest_amount_usd = fastest_comp.get("balance_usd", user["balances"].get(fastest_platform, 0))

    # Build comprehensive prompt for dual recommendation
    best_net_pkr = best_comp.get('net_pkr', 0)
    fastest_net_pkr = fastest_comp.get('net_pkr', 0)
    speed_cost = latency_data.get('speed_cost_pkr', 0) if fastest_platform != best_platform else 0
    
    prompt = f"""You are a senior financial advisor for Pakistani freelancers. Analyze the user's withdrawal options objectively.

USER: {user['name']} | FBR: {user['fbr_status'].upper()}
CURRENT BALANCES: Payoneer ${user['balances']['payoneer']}, Wise ${user['balances']['wise']}, Upwork ${user['balances']['upwork']}

PATH 1: MAXIMUM PKR (Fee-Optimized)
- Platform: {best_platform.upper()}
- Withdraw: ${best_amount_usd}
- Get: Rs.{best_net_pkr:,}
- Delivery: 3-5 business days
- Why: Lowest fees & best FX treatment

PATH 2: FASTEST DELIVERY (Speed-Optimized)  
- Platform: {fastest_platform.upper()}
- Withdraw: ${fastest_amount_usd}
- Get: Rs.{fastest_net_pkr:,}
- Delivery: {latency_data.get('hours_to_delivery', 24)} hours
- Speed cost: Rs.{speed_cost:,} less than Path 1

MARKET CONTEXT:
- Current rate: Rs.{rate_data['live_rate']:,.2f}/USD ({rate_data['analysis']['timing_recommendation']})
- Tax impact: WHT {tax_data.get('wht_rate_pct', 1):.0f}%
- Market conditions: {conflict_data.get('conflict_type', 'none')}

INSTRUCTION: Always provide BOTH paths as options. Never recommend HOLD unless balance is under $20. Users should choose based on urgency.

Return ONLY valid JSON (all amounts must be > 0):
{{
  "max_payout_path": {{
    "action": "WITHDRAW_NOW",
    "platform": "{best_platform}",
    "amount_usd": {best_amount_usd},
    "estimated_net_pkr": {best_net_pkr},
    "delivery_days": 5,
    "primary_reason": "Lowest fees - get maximum rupees if you can wait",
    "fee_cost_usd": {best_comp.get('fee_usd', 0)},
    "caution": "Takes 3-5 business days"
  }},
  "fastest_path": {{
    "action": "WITHDRAW_NOW",
    "platform": "{fastest_platform}",
    "destination": "{fastest_comp.get('fastest_destination', 'bank')}",
    "amount_usd": {fastest_amount_usd},
    "estimated_net_pkr": {fastest_net_pkr},
    "delivery_hours": {latency_data.get('hours_to_delivery', 24)},
    "delivery_days": {latency_data.get('days_to_delivery', 1)},
    "primary_reason": "Fastest delivery - choose this if you need money urgently",
    "speed_premium_cost_pkr": {speed_cost},
    "caution": "You lose Rs.{speed_cost:,} vs max-payout path"
  }},
  "overall_guidance": "You have Rs.{best_net_pkr:,} available via {best_platform} in 5 days, or Rs.{fastest_net_pkr:,} via {fastest_platform} today. Choose based on urgency.",
  "watch_triggers": ["PKR weakens below 280", "Payoneer has maintenance", "Wise adds new routes"]
}}"""

    response = await client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        max_tokens=900,
    )

    result = json.loads(response.choices[0].message.content)
    
    # Add metadata and ensure required top-level keys for pipeline compatibility
    result["dual_recommendation"] = True
    
    # Extract from max_payout_path for top-level display
    max_payout = result.get("max_payout_path", {})
    result["action"] = max_payout.get("action", "WITHDRAW_NOW")
    result["platform"] = max_payout.get("platform", best_platform)
    result["estimated_net_pkr"] = max_payout.get("estimated_net_pkr", best_net_pkr)
    result["amount_usd"] = max_payout.get("amount_usd", best_amount_usd)
    result["delivered_in_hours"] = 72  # Max payout takes 3-5 days
    result["delivered_in_days"] = 5
    result["verdict_summary"] = result.get("overall_guidance", "See dual recommendations")
    result["primary_reason"] = max_payout.get("primary_reason", "")
    
    result["agent_sources"] = {
        "rate_agent": rate_data["analysis"]["timing_recommendation"],
        "fee_agent": f"Best: {best_platform}",
        "latency_agent": f"Fastest: {fastest_platform}",
        "tax_agent": f"WHT: {tax_data.get('wht_rate_pct', 0):.0f}%",
        "conflict_agent": conflict_data.get("conflict_type", "none"),
    }
    
    return result
