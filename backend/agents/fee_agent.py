"""
Agent 3 — Fee Optimizer Agent
Pure deterministic Python math — no LLM involved.
Calculates the true net PKR for each platform the user has a balance on.
Fee schedules sourced from public platform pages.
"""


# Fee schedule constants (from public platform pages, March 2026)
FEE_SCHEDULES = {
    "payoneer": {
        "fee_pct": 0.02,          # 2% withdrawal fee
        "fx_spread_pct": 0.005,   # 0.5% FX spread vs mid-market
        "fixed_fee_usd": 0.0,
        "min_withdrawal_usd": 50,
    },
    "wise": {
        "fee_pct": 0.0041,        # ~0.41% variable fee
        "fx_spread_pct": 0.0,     # Wise uses mid-market rate (no spread)
        "fixed_fee_usd": 3.69,    # fixed component
        "min_withdrawal_usd": 1,
    },
    "upwork": {
        "fee_pct": 0.02,          # 2% withdrawal fee
        "fx_spread_pct": 0.008,   # 0.8% FX spread
        "fixed_fee_usd": 0.0,
        "min_withdrawal_usd": 0,
    },
    "hbl_tt": {
        "fee_pct": 0.0,
        "fx_spread_pct": 0.01,    # 1% bank spread
        "fixed_fee_usd": 10.0,    # flat TT fee
        "min_withdrawal_usd": 100,
    },
}


def calculate_net_pkr(amount_usd: float, platform: str, live_rate: float) -> dict:
    """Calculate exact net PKR received for a withdrawal from a given platform."""
    if amount_usd <= 0:
        return None
    
    sched = FEE_SCHEDULES.get(platform)
    if not sched:
        return None

    if amount_usd < sched["min_withdrawal_usd"]:
        return {
            "platform": platform,
            "amount_usd": amount_usd,
            "eligible": False,
            "reason": f"Below minimum withdrawal of ${sched['min_withdrawal_usd']}",
        }

    # Calculate fees
    pct_fee_usd = amount_usd * sched["fee_pct"]
    fixed_fee_usd = sched["fixed_fee_usd"]
    total_fee_usd = pct_fee_usd + fixed_fee_usd
    net_usd_after_fee = amount_usd - total_fee_usd

    # Apply FX spread (reduces effective rate)
    effective_rate = live_rate * (1 - sched["fx_spread_pct"])
    gross_pkr = net_usd_after_fee * effective_rate

    fee_pct_effective = (total_fee_usd / amount_usd) * 100
    total_cost_pct = fee_pct_effective + sched["fx_spread_pct"] * 100

    return {
        "platform": platform,
        "amount_usd": round(amount_usd, 2),
        "eligible": True,
        "fee_usd": round(total_fee_usd, 2),
        "fee_pct": round(fee_pct_effective, 2),
        "fx_spread_pct": round(sched["fx_spread_pct"] * 100, 2),
        "total_cost_pct": round(total_cost_pct, 2),
        "effective_rate": round(effective_rate, 2),
        "net_usd_after_fee": round(net_usd_after_fee, 2),
        "net_pkr": round(gross_pkr),
        "gross_pkr_at_mid_rate": round(amount_usd * live_rate),
    }


async def run(history_ctx: dict, rate_data: dict) -> dict:
    """Calculate fee comparison across all platforms with a balance."""
    live_rate = rate_data["live_rate"]
    balances = history_ctx["profile"]["balances"]

    results = []
    platforms_to_check = {
        "payoneer": balances.get("payoneer", 0),
        "wise": balances.get("wise", 0),
        "upwork": balances.get("upwork", 0),
    }

    for platform, balance in platforms_to_check.items():
        if balance > 0:
            calc = calculate_net_pkr(balance, platform, live_rate)
            if calc:
                results.append(calc)

    # Sort by net PKR descending (best deal first)
    eligible = [r for r in results if r.get("eligible")]
    eligible.sort(key=lambda x: x["net_pkr"], reverse=True)

    best_platform = eligible[0]["platform"] if eligible else None
    worst_platform = eligible[-1]["platform"] if len(eligible) > 1 else None

    savings_best_vs_worst = 0
    if len(eligible) >= 2:
        savings_best_vs_worst = eligible[0]["net_pkr"] - eligible[-1]["net_pkr"]

    return {
        "platform_comparisons": eligible,
        "best_platform": best_platform,
        "worst_platform": worst_platform,
        "savings_best_vs_worst_pkr": round(savings_best_vs_worst),
        "live_rate_used": live_rate,
        "fee_note": "All calculations use live mid-market rate. Fees sourced from public platform pages.",
    }
