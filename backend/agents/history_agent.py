"""
Agent 1 — History Agent
Reads user profile + past withdrawal history from DB and formats
a context object for all downstream agents.
Model: llama-3.1-8b-instant (lightweight, no heavy reasoning needed)
"""

import json
from groq import AsyncGroq
from database import get_pipeline_history


async def run(user_profile: dict, groq_api_key: str) -> dict:
    client = AsyncGroq(api_key=groq_api_key)
    history = await get_pipeline_history(user_profile["user_id"])

    prompt = f"""You are a financial data formatter for a Pakistani freelancer assistant.

User Profile:
- Name: {user_profile['name']}
- FBR Status: {user_profile['fbr_status']}
- Balances: Payoneer ${user_profile['balances']['payoneer']}, Wise ${user_profile['balances']['wise']}, Upwork ${user_profile['balances']['upwork']}
- Alert Threshold: PKR {user_profile['alert_threshold']}
- Preferred Platform: {user_profile['preferred_platform']}
- YTD Foreign Remittances: ${user_profile['ytd_remittances']}

Recent Withdrawal History (last {len(history)} entries):
{json.dumps(history, indent=2)}

Summarize this user's financial profile in a structured JSON format for downstream agents.

Return ONLY one valid JSON object with these exact keys:
{{
  "user_summary": "brief 1-sentence description",
  "total_available_usd": 0,
  "primary_platform": "payoneer|wise|upwork",
  "ytd_remittances_usd": 0,
  "months_since_last_withdrawal": 0,
  "avg_withdrawal_amount_usd": 0,
  "total_withdrawals_count": 0,
  "estimated_total_savings_pkr": 0,
  "risk_profile": "conservative|moderate|aggressive"
}}"""

    try:
        response = await client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
            temperature=0,
            max_tokens=500,
        )
        content = response.choices[0].message.content
        summary = json.loads(content)

    except Exception:
        # Fallback: ask normally, then extract JSON from the response text
        fallback_prompt = prompt + "\n\nDo not include markdown fences. Output JSON only."

        response = await client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": fallback_prompt}],
            temperature=0,
            max_tokens=500,
        )

        content = (response.choices[0].message.content or "").strip()

        # Remove markdown code fences if present
        if content.startswith("```"):
            content = content[content.find("{"):content.rfind("}")+1]

        try:
            summary = json.loads(content)
        except json.JSONDecodeError:
            # Last resort: try to extract JSON between first { and last }
            start = content.find("{")
            end = content.rfind("}")
            if start == -1 or end == -1 or end <= start:
                raise ValueError(f"History agent returned non-JSON output: {content}")
            summary = json.loads(content[start:end + 1])

    return {
        "profile": user_profile,
        "history": history,
        "summary": summary,
    }