"""
Agent 6 — Advisory Agent
Synthesizes all upstream outputs into a single, personalized,
actionable recommendation. Highest reasoning demand.
Uses Groq llama-3.3-70b-versatile.
"""

import json
from groq import AsyncGroq


async def run(
    history_ctx: dict,
    rate_data: dict,
    fee_data: dict,
    tax_data: dict,
    conflict_data: dict,
    groq_api_key: str,
) -> dict:
    client = AsyncGroq(api_key=groq_api_key)
    user = history_ctx["profile"]
    summary = history_ctx.get("summary", {})

    # Build best platform detail
    best_platform = fee_data.get("best_platform", "payoneer")
    best_comp = next(
        (c for c in fee_data.get("platform_comparisons", []) if c["platform"] == best_platform),
        {}
    )

    prompt = f"""You are a senior financial advisor for Pakistani freelancers. Synthesize all agent outputs into one personalized recommendation.

USER: {user['name']} | FBR: {user['fbr_status'].upper()} | Risk: {summary.get('risk_profile', 'moderate')}
BALANCES: Payoneer ${user['balances']['payoneer']}, Wise ${user['balances']['wise']}, Upwork ${user['balances']['upwork']}
TOTAL AVAILABLE: ${summary.get('total_available_usd', 0)}

RATE AGENT → {rate_data['analysis']['timing_recommendation']} (confidence: {rate_data['analysis'].get('confidence', 0.7):.0%})
  Live rate: {rate_data['live_rate']} PKR/USD | Position: {rate_data['analysis'].get('rate_position', 'unknown')}
  Insight: "{rate_data['analysis'].get('key_insight', '')}"

FEE AGENT → Best: {best_platform.upper()} | Net PKR: Rs.{best_comp.get('net_pkr', 0):,}
  Fee: {best_comp.get('fee_pct', 0):.1f}% | Savings vs worst: Rs.{fee_data.get('savings_best_vs_worst_pkr', 0):,}

TAX AGENT → WHT: {tax_data.get('wht_rate_pct', 2):.0f}% = Rs.{tax_data.get('wht_pkr', 0):,}
  Net after tax: Rs.{tax_data.get('net_after_tax_pkr', 0):,}
  Threshold: {tax_data.get('threshold_proximity_pct', 0):.1f}% consumed | Warning: {tax_data.get('threshold_warning', False)}
  Tax insight: "{tax_data.get('key_tax_insight', '')}"

CONFLICT AGENT → {conflict_data.get('conflict_type', 'none').upper()} | Urgency: {conflict_data.get('urgency_level', 'low').upper()}
  {conflict_data.get('conflict_description', 'No conflicts.')}
  Resolution hint: "{conflict_data.get('resolution_hint', '')}"

Based on ALL of the above, provide a final personalized recommendation. Be specific — name exact PKR amounts, exact platform, exact reasons. If the amounts are small or conditions unfavorable, say HOLD and explain clearly.

Return ONLY valid JSON:
{{
  "action": "WITHDRAW_NOW|HOLD|PARTIAL_WITHDRAW|URGENT_WITHDRAW",
  "platform": "<platform name or null if HOLD>",
  "amount_usd": <amount to withdraw or 0 if HOLD>,
  "estimated_net_pkr": <after fees and WHT, or 0>,
  "primary_reason": "<the single most important reason for this decision>",
  "supporting_reasons": ["<reason 2>", "<reason 3>"],
  "caution_note": "<one honest risk/limitation the user should know>",
  "if_you_hold": "<what to watch for before next decision>",
  "verdict_summary": "<one punchy sentence the user can remember>"
}}"""

    response = await client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        max_tokens=700,
    )

    result = json.loads(response.choices[0].message.content)
    result["agent_sources"] = {
        "rate_agent": rate_data["analysis"]["timing_recommendation"],
        "fee_agent": f"Best: {best_platform}",
        "tax_agent": f"WHT: {tax_data.get('wht_rate_pct', 0):.0f}%",
        "conflict_agent": conflict_data.get("conflict_type", "none"),
    }
    return result
