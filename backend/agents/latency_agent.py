"""
Agent 2.5 — Latency/Speed Intelligence Agent
Calculates fastest delivery path for withdrawals.
Complements Fee Agent by optimizing for speed instead of cost.
Deterministic Python — no LLM needed.
"""

from utils.latency_data import (
    get_gateway_latency,
    check_platform_limits,
    recommend_best_gateway,
    GATEWAY_LATENCIES
)


async def run(history_ctx: dict, fee_data: dict) -> dict:
    """
    Calculate fastest delivery path for each platform with a balance.
    Ignores fees, optimizes purely for delivery speed.
    
    Args:
        history_ctx: User profile and history
        fee_data: Fee calculations (for reference on net amounts)
    
    Returns:
        Fastest path recommendation with delivery estimates
    """
    balances = history_ctx["profile"]["balances"]
    user_name = history_ctx["profile"]["name"]
    
    # For each platform, calculate fastest destination
    fastest_paths = []
    
    platforms_to_check = {
        "wise": balances.get("wise", 0),
        "payoneer": balances.get("payoneer", 0),
        "upwork": balances.get("upwork", 0),
    }
    
    for platform, balance_usd in platforms_to_check.items():
        if balance_usd <= 0:
            continue
        
        # Get net PKR (from fee data for this platform)
        net_pkr = next(
            (c.get("net_pkr", 0) for c in fee_data.get("platform_comparisons", []) 
             if c.get("platform") == platform),
            0
        )
        
        if net_pkr <= 0:
            continue
        
        # Recommend fastest delivery destination for this amount
        best_gateway = recommend_best_gateway(
            source=platform,
            target_amount_pkr=net_pkr,
            delivery_preference="speed"
        )
        
        fastest_paths.append({
            "platform": platform,
            "balance_usd": round(balance_usd, 2),
            "net_pkr": net_pkr,
            "fastest_destination": best_gateway.get("recommended_destination", "bank"),
            "hours_to_delivery": best_gateway.get("hours_to_delivery", 96),
            "days_to_delivery": best_gateway.get("days_to_delivery", 4),
            "delivery_class": best_gateway.get("delivery_class", "slow"),
            "allowed": best_gateway.get("allowed", True),
            "constraint_note": best_gateway.get("reason", "")
        })
    
    # Find the absolute fastest option
    fastest_overall = None
    min_hours = float('inf')
    
    for path in fastest_paths:
        if path["allowed"] and path["hours_to_delivery"] < min_hours:
            min_hours = path["hours_to_delivery"]
            fastest_overall = path
    
    # Calculate speed vs cost tradeoff
    # Compare fastest platform to optimal fee platform
    best_fee_platform = fee_data.get("best_platform", "payoneer")
    best_fee_amount = next(
        (c.get("net_pkr", 0) for c in fee_data.get("platform_comparisons", [])
         if c.get("platform") == best_fee_platform),
        0
    )
    
    speed_loss_pkr = 0
    speed_recommendation = None
    
    if fastest_overall and fastest_overall["platform"] != best_fee_platform:
        fastest_amount = fastest_overall["net_pkr"]
        speed_loss_pkr = best_fee_amount - fastest_amount
        
        # Determine if speed loss is worth it
        if fastest_overall["hours_to_delivery"] < 24:  # Less than a day
            speed_recommendation = "WORTHY"  # Speed is worth the cost
        elif fastest_overall["hours_to_delivery"] < 48:  # 1-2 days
            speed_recommendation = "MARGINAL"  # Borderline
        else:
            speed_recommendation = "NOT_WORTH"  # Slow anyway, pay full fee
    
    return {
        "fastest_platform": fastest_overall["platform"] if fastest_overall else "N/A",
        "fastest_destination": fastest_overall["fastest_destination"] if fastest_overall else "bank",
        "hours_to_delivery": fastest_overall["hours_to_delivery"] if fastest_overall else 96,
        "days_to_delivery": fastest_overall["days_to_delivery"] if fastest_overall else 4,
        "delivery_class": fastest_overall["delivery_class"] if fastest_overall else "slow",
        "net_pkr_fastest_path": fastest_overall["net_pkr"] if fastest_overall else 0,
        
        "fee_optimized_platform": best_fee_platform,
        "net_pkr_fee_optimized": best_fee_amount,
        
        "speed_cost_pkr": speed_loss_pkr,
        "speed_cost_percentage": round((speed_loss_pkr / best_fee_amount * 100), 2) if best_fee_amount > 0 else 0,
        "speed_worthiness": speed_recommendation,
        
        "all_paths_breakdown": fastest_paths,
        
        "recommendation": {
            "if_urgent": f"Use {fastest_overall['fastest_destination'].upper()} via {fastest_overall['platform'].upper()} = {fastest_overall['days_to_delivery']} days, costs Rs.{speed_loss_pkr:,} less than optimal",
            "if_patient": f"Use {best_fee_platform.upper()} (optimal fees) = Rs.{best_fee_amount:,} with standard delivery",
        }
    }
