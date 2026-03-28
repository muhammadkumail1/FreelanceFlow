"""
Simple TTL-based Cache for Exchange Rates
Prevents API rate limit abuse by caching rates for 15 minutes
"""

import json
import time
import os
from pathlib import Path


CACHE_FILE = Path(__file__).parent.parent / "data" / "rate_cache.json"
CACHE_TTL_SECONDS = 900  # 15 minutes


def ensure_cache_dir():
    """Create cache directory if it doesn't exist."""
    CACHE_FILE.parent.mkdir(parents=True, exist_ok=True)


def get_cached_rate(currency_pair: str = "USD_PKR") -> dict:
    """
    Get cached exchange rate if it's still fresh.
    
    Args:
        currency_pair: e.g., "USD_PKR"
    
    Returns:
        {"rate": float, "timestamp": float} or None if expired
    """
    ensure_cache_dir()
    
    try:
        if not CACHE_FILE.exists():
            return None
        
        with open(CACHE_FILE, "r") as f:
            cache = json.load(f)
        
        # Check if cache is still valid (within TTL)
        cache_age = time.time() - cache.get("timestamp", 0)
        
        if cache_age < CACHE_TTL_SECONDS:
            if currency_pair in cache.get("rates", {}):
                return {
                    "rate": cache["rates"][currency_pair],
                    "timestamp": cache["timestamp"],
                    "age_seconds": cache_age,
                    "from_cache": True
                }
    except Exception as e:
        print(f"Cache read error: {e}")
    
    return None


def set_cached_rate(rate: float, currency_pair: str = "USD_PKR") -> bool:
    """
    Cache an exchange rate with current timestamp.
    
    Args:
        rate: The exchange rate value
        currency_pair: e.g., "USD_PKR"
    
    Returns:
        True if successful
    """
    ensure_cache_dir()
    
    try:
        cache = {"timestamp": time.time(), "rates": {}}
        
        # Load existing cache and preserve other rates
        if CACHE_FILE.exists():
            try:
                with open(CACHE_FILE, "r") as f:
                    existing = json.load(f)
                    # Only preserve if still fresh
                    if time.time() - existing.get("timestamp", 0) < CACHE_TTL_SECONDS:
                        cache["rates"] = existing.get("rates", {})
            except:
                pass
        
        # Update with new rate
        cache["rates"][currency_pair] = rate
        
        # Write to cache
        with open(CACHE_FILE, "w") as f:
            json.dump(cache, f)
        
        return True
    except Exception as e:
        print(f"Cache write error: {e}")
        return False


def clear_cache():
    """Clear all cached rates."""
    ensure_cache_dir()
    try:
        if CACHE_FILE.exists():
            CACHE_FILE.unlink()
        return True
    except Exception as e:
        print(f"Cache clear error: {e}")
        return False


def get_cache_age() -> float:
    """Get age of cache in seconds, or -1 if no cache exists."""
    ensure_cache_dir()
    
    try:
        if CACHE_FILE.exists():
            with open(CACHE_FILE, "r") as f:
                cache = json.load(f)
                return time.time() - cache.get("timestamp", 0)
    except:
        pass
    
    return -1


def is_cache_fresh() -> bool:
    """Check if cached rate is still within TTL."""
    return get_cache_age() >= 0 and get_cache_age() < CACHE_TTL_SECONDS
