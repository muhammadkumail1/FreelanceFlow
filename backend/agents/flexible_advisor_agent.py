"""
Flexible Advisor Agent
Answers "what if" questions like "I need Rs.X by time Y"
Evaluates which withdrawal paths are viable for custom constraints.
Uses Groq for intelligent constraint matching.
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
    user_query: str,
    groq_api_key: str,
) -> dict:
    """
    Handle flexible advisor questions.
    
    Args:
        user_query: Questions like "I need 50k rupees by tomorrow" or "fastest way to get 100k"
        Other args: Same as advisory_agent
    
    Returns:
        Constraint-matched recommendation with viable options
    """
    client = AsyncGroq(api_key=groq_api_key)
    user = history_ctx["profile"]
    
    # Get all withdrawal options
    all_options = fee_data.get("platform_comparisons", [])
    fastest_option = latency_data.get("all_paths_breakdown", [])
    
    # Build options list for the prompt
    options_text = ""
    for opt in all_options:
        platform = opt.get("platform", "unknown")
        hours = next(
            (f["hours_to_delivery"] for f in fastest_option if f["platform"] == platform),
            120
        )
        days = hours / 24
        options_text += f"- {platform.upper()}: Rs.{opt.get('net_pkr', 0):,} in {days:.1f} days\n"
    
    prompt = f"""You are a financial advisor answering a USER'S SPECIFIC NEED.

USER: {user['name']} | Available balances: Payoneer ${user['balances']['payoneer']}, Wise ${user['balances']['wise']}, Upwork ${user['balances']['upwork']}

USER QUESTION/NEED: "{user_query}"

WITHDRAWAL OPTIONS:
{options_text}

CONSTRAINTS CONTEXT:
- Exchange rate: Rs.{rate_data.get('live_rate', 290):,.2f}/USD (market signal: {rate_data.get('analysis', {}).get('timing_recommendation', 'stable')})
- Tax WHT: {tax_data.get('wht_rate_pct', 1):.0f}%
- Market condition: {conflict_data.get('conflict_type', 'none')}

TASK: Parse the user's question to identify:
1. TARGET AMOUNT in rupees they need
2. TARGET TIME (how urgently: "today", "by tomorrow", "within 3 days", etc)
3. Which withdrawal options are VIABLE for their constraints

Then recommend the BEST option(s) that:
- Deliver the needed amount ON TIME
- Among viable options, pick the one that gives most rupees

Return ONLY valid JSON:
{{
  "parsed_need": {{
    "target_amount_pkr": <number or null if not specified>,
    "target_time_hours": <number or null>,
    "urgency_level": "immediate | urgent | flexible | patient"
  }},
  "viable_options": [
    {{
      "platform": "platform_name",
      "will_deliver": "<amount_pkr>",
      "in_hours": <hours>,
      "meets_amount_need": true|false,
      "meets_time_need": true|false,
      "reason": "why this works or doesn't"
    }}
  ],
  "best_recommendation": {{
    "platform": "recommended_platform",
    "will_deliver_pkr": <pkr_amount>,
    "meets_your_need": true|false,
    "in_hours": <hours>,
    "in_days": <days>,
    "explanation": "why this is best for your specific need",
    "alternative": "if best doesn't work, try this",
    "action": "WITHDRAW_NOW if viable, else EXPLAIN_LIMITATION"
  }},
  "advice": "2-3 sentences explaining their options"
}}"""

    response = await client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
        max_tokens=800,
    )

    result = json.loads(response.choices[0].message.content)
    
    # Ensure numeric fields are actual numbers
    if "best_recommendation" in result:
        best = result["best_recommendation"]
        if "in_hours" in best:
            try:
                best["in_hours"] = float(best["in_hours"])
            except (ValueError, TypeError):
                best["in_hours"] = 0
        if "in_days" in best:
            try:
                best["in_days"] = float(best["in_days"])
            except (ValueError, TypeError):
                best["in_days"] = best.get("in_hours", 0) / 24 if best.get("in_hours", 0) > 0 else 0
        if "will_deliver_pkr" in best:
            try:
                best["will_deliver_pkr"] = int(best["will_deliver_pkr"])
            except (ValueError, TypeError):
                best["will_deliver_pkr"] = 0
    
    # Same for viable_options
    if "viable_options" in result:
        for opt in result["viable_options"]:
            if "in_hours" in opt:
                try:
                    opt["in_hours"] = float(opt["in_hours"])
                except (ValueError, TypeError):
                    opt["in_hours"] = 0
    
    result["is_flexible_query"] = True
    result["original_query"] = user_query
    
    return result
