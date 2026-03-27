"""
Agent 4 — Tax & Compliance Agent
Applies FBR withholding tax rules to the specific user scenario.
Uses Groq llama-3.3-70b for multi-condition regulatory reasoning.
"""

import json
from groq import AsyncGroq

# FBR WHT rates on foreign remittances (Finance Act 2024)
FBR_WHT_RATES = {
    "filer": 0.01,      # 1% for active filers
    "non_filer": 0.02,  # 2% for non-filers
}

FBR_ANNUAL_THRESHOLD_PKR = 5_000_000  # Rs.5M threshold


async def run(history_ctx: dict, rate_data: dict, fee_data: dict, groq_api_key: str) -> dict:
    client = AsyncGroq(api_key=groq_api_key)
    user = history_ctx["profile"]
    live_rate = rate_data["live_rate"]

    fbr_status = user["fbr_status"]
    wht_rate = FBR_WHT_RATES[fbr_status]

    # Calculate WHT for best platform's amount
    best = fee_data.get("best_platform")
    best_comparison = next(
        (c for c in fee_data.get("platform_comparisons", []) if c["platform"] == best),
        None
    )

    if best_comparison:
        amount_usd = best_comparison["amount_usd"]
        gross_pkr = best_comparison["net_pkr"]
        wht_pkr = round(gross_pkr * wht_rate)
        net_after_tax_pkr = gross_pkr - wht_pkr
    else:
        total_usd = sum(user["balances"].values())
        gross_pkr = round(total_usd * live_rate)
        wht_pkr = round(gross_pkr * wht_rate)
        net_after_tax_pkr = gross_pkr - wht_pkr

    # YTD calculation
    ytd_pkr = user["ytd_remittances"] * live_rate
    ytd_after_this_withdrawal = ytd_pkr + gross_pkr
    threshold_proximity_pct = (ytd_after_this_withdrawal / FBR_ANNUAL_THRESHOLD_PKR) * 100
    threshold_warning = ytd_after_this_withdrawal > FBR_ANNUAL_THRESHOLD_PKR * 0.85

    prompt = f"""You are a Pakistani tax compliance specialist familiar with FBR (Federal Board of Revenue) rules.

USER SCENARIO:
- FBR Status: {fbr_status.upper()}
- WHT Rate applicable: {wht_rate*100:.0f}% (per Income Tax Ordinance 2001, Section 236Y)
- Withdrawal amount (gross PKR): Rs.{gross_pkr:,}
- WHT deducted: Rs.{wht_pkr:,}
- Net after WHT: Rs.{net_after_tax_pkr:,}
- YTD foreign remittances so far: ${user['ytd_remittances']:,} (~Rs.{ytd_pkr:,.0f})
- After this withdrawal, YTD total would be: Rs.{ytd_after_this_withdrawal:,.0f}
- Annual threshold (Rs.5M): {threshold_proximity_pct:.1f}% consumed
- Threshold warning triggered: {threshold_warning}

Provide a compliance assessment and any strategic tax timing advice.
Consider: Is this user close to the annual threshold? Should they stagger withdrawals?
Does their filer/non-filer status significantly affect the math here?

Return ONLY valid JSON:
{{
  "wht_rate_pct": {wht_rate*100:.0f},
  "wht_pkr": {wht_pkr},
  "net_after_tax_pkr": {net_after_tax_pkr},
  "threshold_warning": {str(threshold_warning).lower()},
  "threshold_proximity_pct": {round(threshold_proximity_pct, 1)},
  "tax_timing_advice": "immediate|spread_over_months|consult_advisor",
  "compliance_note": "<mandatory disclaimer>",
  "key_tax_insight": "<one specific actionable tax insight for this user>",
  "filer_benefit_pkr": <PKR saved vs non-filer rate (0 if already non-filer)>
}}"""

    response = await client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        max_tokens=600,
    )

    result = json.loads(response.choices[0].message.content)

    # Always override with deterministic values for accuracy
    result["wht_rate_pct"] = wht_rate * 100
    result["wht_pkr"] = wht_pkr
    result["net_after_tax_pkr"] = net_after_tax_pkr
    result["threshold_warning"] = threshold_warning
    result["filer_benefit_pkr"] = round(gross_pkr * (FBR_WHT_RATES["non_filer"] - FBR_WHT_RATES["filer"])) if fbr_status == "filer" else 0

    return result
