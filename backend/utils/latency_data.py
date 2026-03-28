"""
Latency Data for Pakistani Freelancer Withdrawal Agents
Contains gateway speeds, delivery estimates, and platform limits
Updated: March 28, 2026
"""

# Gateway Latency Lookup (in hours) - realistic estimates for Pakistan
GATEWAY_LATENCIES = {
    # WISE (fastest settlement to Pakistani banks)
    "wise_to_jazzcash": 1,           # Instant/same-day settlement
    "wise_to_easypaisa": 2,          # 2 hours (fast mobile wallet)
    "wise_to_hbl": 24,               # 1 business day (HBL integration)
    "wise_to_standard_bank": 48,     # 2 business days (standard wire)
    
    # PAYONEER (moderate speed)
    "payoneer_to_payoneer_wallet": 1,  # Instant if receiving is PayoneerUser
    "payoneer_to_bank": 72,            # 3 business days (standard)
    "payoneer_to_mobile_wallet": 24,   # 1 business day
    
    # UPWORK (slowest - requires bank transfer)
    "upwork_to_bank": 120,             # 5 business days standard
    "upwork_to_wise": 168,             # 7 days (via intermediary)
    
    # HBL Direct (Traditional)
    "hbl_direct_to_bank": 24,          # 1 business day interbank
}

# Platform Receive Limits (Boundary Constraints)
PLATFORM_LIMITS = {
    "jazzcash": {
        "monthly_max_pkr": 100_000,
        "daily_max_pkr": 50_000,
        "min_deposit_pkr": 1_000,
        "description": "JazzCash wallet limits (CNIC-verified)"
    },
    "easypaisa": {
        "monthly_max_pkr": 3_000_000,
        "daily_max_pkr": 300_000,
        "min_deposit_pkr": 1_000,
        "description": "Easypaisa wallet (typically no limits for businesses)"
    },
    "hbl": {
        "monthly_max_pkr": None,  # No limit for banks
        "daily_max_pkr": 10_000_000,  # SBP high-value transfer limit
        "min_deposit_pkr": 0,
        "description": "HBL Bank account"
    },
    "standard_bank": {
        "monthly_max_pkr": None,
        "daily_max_pkr": 10_000_000,
        "min_deposit_pkr": 0,
        "description": "Any Pakistani bank account"
    }
}

# Delivery Window Classifications
DELIVERY_WINDOWS = {
    "instant": (0, 2),           # 0-2 hours
    "same_day": (2, 12),         # 2-12 hours
    "next_day": (12, 36),        # 12-36 hours
    "business_day": (36, 72),    # 1-3 business days
    "slow": (72, 168),           # 3-7 days
}

# Cost of Speed (PKR loss per hour difference)
# Psychological: faster routes often cost more in fees
SPEED_PREMIUM_MAPPING = {
    "instant": 1.2,      # 20% premium vs optimal fee path
    "same_day": 1.08,    # 8% premium
    "next_day": 1.03,    # 3% premium
    "business_day": 1.0, # No premium (this is fee-optimized)
}


def get_gateway_latency(source: str, destination: str) -> dict:
    """
    Get latency for a specific source->destination gateway combination.
    
    Args:
        source: "wise", "payoneer", "upwork"
        destination: "jazzcash", "hbl", "bank", "easypaisa"
    
    Returns:
        {"hours": int, "delivery_class": str, "business_days": float}
    """
    key = f"{source.lower()}_to_{destination.lower()}".replace(" ", "_")
    
    if key in GATEWAY_LATENCIES:
        hours = GATEWAY_LATENCIES[key]
    else:
        # Fallback: assume standard bank wire (3-5 days)
        hours = 96
    
    # Classify into delivery window
    delivery_class = "slow"
    for window_name, (min_h, max_h) in DELIVERY_WINDOWS.items():
        if min_h <= hours < max_h:
            delivery_class = window_name
            break
    
    # Convert hours to business days (account for weekends)
    # Rough estimate: 24 hours per business day
    business_days = hours / 24
    
    return {
        "hours": hours,
        "days": round(hours / 24, 1),
        "delivery_class": delivery_class,
        "business_days": round(business_days, 2),
    }


def check_platform_limits(platform: str, amount_pkr: float) -> dict:
    """
    Check if amount violates platform receive limits.
    
    Args:
        platform: "jazzcash", "easypaisa", "hbl", "standard_bank"
        amount_pkr: Amount in PKR
    
    Returns:
        {"allowed": bool, "reason": str, "limit_type": str}
    """
    if platform not in PLATFORM_LIMITS:
        return {"allowed": True, "reason": "Platform not constrained", "limit_type": "none"}
    
    limits = PLATFORM_LIMITS[platform]
    
    # Check daily limit
    if limits["daily_max_pkr"] and amount_pkr > limits["daily_max_pkr"]:
        return {
            "allowed": False,
            "reason": f"Exceeds daily limit of Rs.{limits['daily_max_pkr']:,}",
            "limit_type": "daily",
            "limit_value": limits["daily_max_pkr"]
        }
    
    # Check monthly limit
    if limits["monthly_max_pkr"] and amount_pkr > limits["monthly_max_pkr"]:
        return {
            "allowed": False,
            "reason": f"Exceeds monthly limit of Rs.{limits['monthly_max_pkr']:,}",
            "limit_type": "monthly",
            "limit_value": limits["monthly_max_pkr"]
        }
    
    # Check minimum
    if amount_pkr < limits["min_deposit_pkr"]:
        return {
            "allowed": False,
            "reason": f"Below minimum of Rs.{limits['min_deposit_pkr']:,}",
            "limit_type": "minimum",
            "limit_value": limits["min_deposit_pkr"]
        }
    
    return {"allowed": True, "reason": "Within limits", "limit_type": "none"}


def recommend_best_gateway(source: str, target_amount_pkr: float, delivery_preference: str = "balanced") -> dict:
    """
    Recommend best gateway based on speed preference and limits.
    
    Args:
        source: "wise", "payoneer", "upwork"
        target_amount_pkr: Amount user will receive in PKR
        delivery_preference: "speed" | "cost" | "balanced"
    
    Returns:
        {
            "recommended_destination": "jazzcash|easypaisa|hbl|bank",
            "hours_to_delivery": int,
            "allowed": bool,
            "reason": str
        }
    """
    # Define destination priority based on preference
    if delivery_preference == "speed":
        destinations = ["jazzcash", "easypaisa", "hbl", "standard_bank"]
    elif delivery_preference == "cost":
        destinations = ["standard_bank", "hbl", "easypaisa", "jazzcash"]
    else:  # balanced
        destinations = ["hbl", "jazzcash", "easypaisa", "standard_bank"]
    
    for dest in destinations:
        latency = get_gateway_latency(source, dest)
        limits = check_platform_limits(dest, target_amount_pkr)
        
        if limits["allowed"]:
            return {
                "recommended_destination": dest,
                "hours_to_delivery": latency["hours"],
                "days_to_delivery": latency["days"],
                "delivery_class": latency["delivery_class"],
                "allowed": True,
                "reason": f"Can deliver to {dest} in {latency['hours']} hours"
            }
    
    # If none allowed, return most permissive but flag it
    return {
        "recommended_destination": "standard_bank",
        "hours_to_delivery": GATEWAY_LATENCIES.get(f"{source}_to_bank", 96),
        "allowed": False,
        "reason": f"Amount may exceed limits for faster options. Standard bank transfer recommended.",
    }
