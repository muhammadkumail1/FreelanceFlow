"""
Pipeline Orchestrator
Runs both user pipelines concurrently.
Pattern: History (seq) → Rate + Fee + Tax → Conflict (seq) → Advisory (seq)
Streams agent status updates via async callback.
"""

import asyncio
from datetime import datetime
from database import save_pipeline_result
import os
from dotenv import load_dotenv

load_dotenv()

AGENT_NAMES = [
    "History Agent",
    "Rate Intelligence Agent",
    "Fee Optimizer Agent",
    "Tax & Compliance Agent",
    "Conflict Resolution Agent",
    "Advisory Agent",
]


async def _emit(callback, run_id: str, user_id: str, user_name: str, agent_name: str, agent_index: int, status: str, output=None):
    update = {
        "type": "agent_update",
        "run_id": run_id,
        "user_id": user_id,
        "user_name": user_name,
        "agent_name": agent_name,
        "agent_index": agent_index,
        "status": status,
        "output": output,
        "timestamp": datetime.now().strftime("%H:%M:%S"),
    }
    await callback(update)


async def _use_shared_rate(shared_rate_data: dict):
    """Return already-fetched rate data."""
    return shared_rate_data["data"]


async def run_single_user_pipeline(user_profile: dict, shared_rate_data: dict, callback, run_id: str, groq_api_key: str) -> dict:
    from agents import history_agent, rate_agent, fee_agent, latency_agent, tax_agent, conflict_agent, advisory_agent

    uid = user_profile["user_id"]
    uname = user_profile["name"]

    # ─── Agent 1: History ───────────────────────────────────────────
    await _emit(callback, run_id, uid, uname, "History Agent", 0, "running")
    try:
        history_ctx = await history_agent.run(user_profile, groq_api_key)
        await _emit(
            callback,
            run_id,
            uid,
            uname,
            "History Agent",
            0,
            "complete",
            {"summary": history_ctx.get("summary", {})},
        )
    except Exception as e:
        await _emit(callback, run_id, uid, uname, "History Agent", 0, "error", {"error": str(e)})
        raise

    # ─── Agent 2: Rate ──────────────────────────────────────────────
    await _emit(callback, run_id, uid, uname, "Rate Intelligence Agent", 1, "running")
    try:
        if not shared_rate_data.get("done"):
            rate_result = await rate_agent.run(history_ctx, groq_api_key)
            shared_rate_data["data"] = rate_result
            shared_rate_data["done"] = True
        else:
            rate_result = await _use_shared_rate(shared_rate_data)

        await _emit(
            callback,
            run_id,
            uid,
            uname,
            "Rate Intelligence Agent",
            1,
            "complete",
            {
                "live_rate": rate_result["live_rate"],
                "recommendation": rate_result["analysis"]["timing_recommendation"],
            },
        )
    except Exception as e:
        await _emit(callback, run_id, uid, uname, "Rate Intelligence Agent", 1, "error", {"error": str(e)})
        raise

    # ─── Agent 3: Fee ───────────────────────────────────────────────
    await _emit(callback, run_id, uid, uname, "Fee Optimizer Agent", 2, "running")
    try:
        fee_result = await fee_agent.run(history_ctx, rate_result)
        await _emit(
            callback,
            run_id,
            uid,
            uname,
            "Fee Optimizer Agent",
            2,
            "complete",
            {
                "best_platform": fee_result["best_platform"],
                "savings_pkr": fee_result["savings_best_vs_worst_pkr"],
            },
        )
    except Exception as e:
        await _emit(callback, run_id, uid, uname, "Fee Optimizer Agent", 2, "error", {"error": str(e)})
        raise

    # ─── Agent 2.5: Latency Intelligence ────────────────────────────
    await _emit(callback, run_id, uid, uname, "Latency Intelligence Agent", 2.5, "running")
    try:
        latency_result = await latency_agent.run(history_ctx, fee_result)
        await _emit(
            callback,
            run_id,
            uid,
            uname,
            "Latency Intelligence Agent",
            2.5,
            "complete",
            {
                "fastest_platform": latency_result["fastest_platform"],
                "hours_to_delivery": latency_result["hours_to_delivery"],
            },
        )
    except Exception as e:
        await _emit(callback, run_id, uid, uname, "Latency Intelligence Agent", 2.5, "error", {"error": str(e)})
        raise

    # ─── Agent 4: Tax ───────────────────────────────────────────────
    await _emit(callback, run_id, uid, uname, "Tax & Compliance Agent", 3, "running")
    try:
        tax_result = await tax_agent.run(history_ctx, rate_result, fee_result, groq_api_key)
        await _emit(
            callback,
            run_id,
            uid,
            uname,
            "Tax & Compliance Agent",
            3,
            "complete",
            {
                "wht_pkr": tax_result["wht_pkr"],
                "net_after_tax_pkr": tax_result["net_after_tax_pkr"],
            },
        )
    except Exception as e:
        await _emit(callback, run_id, uid, uname, "Tax & Compliance Agent", 3, "error", {"error": str(e)})
        raise

    # ─── Agent 5: Conflict Resolution ───────────────────────────────
    await _emit(callback, run_id, uid, uname, "Conflict Resolution Agent", 4, "running")
    try:
        conflict_result = await conflict_agent.run(rate_result, fee_result, tax_result, groq_api_key)
        await _emit(
            callback,
            run_id,
            uid,
            uname,
            "Conflict Resolution Agent",
            4,
            "complete",
            {
                "has_conflict": conflict_result["has_conflict"],
                "type": conflict_result.get("conflict_type", "none"),
            },
        )
    except Exception as e:
        await _emit(callback, run_id, uid, uname, "Conflict Resolution Agent", 4, "error", {"error": str(e)})
        raise

    # ─── Agent 6: Advisory ──────────────────────────────────────────
    await _emit(callback, run_id, uid, uname, "Advisory Agent", 5, "running")
    try:
        advisory_result = await advisory_agent.run(
            history_ctx,
            rate_result,
            fee_result,
            latency_result,
            tax_result,
            conflict_result,
            groq_api_key,
        )
        await _emit(
            callback,
            run_id,
            uid,
            uname,
            "Advisory Agent",
            5,
            "complete",
            {
                "action": advisory_result["action"],
                "verdict": advisory_result.get("verdict_summary", ""),
            },
        )
    except Exception as e:
        await _emit(callback, run_id, uid, uname, "Advisory Agent", 5, "error", {"error": str(e)})
        raise

    full_result = {
        "user_profile": user_profile,
        "history_summary": history_ctx.get("summary", {}),
        "withdrawal_history": history_ctx.get("history", []),
        "rate_data": {
            "live_rate": rate_result["live_rate"],
            "stats": rate_result["stats"],
            "history_30d": rate_result["history_30d"],
            "analysis": rate_result["analysis"],
        },
        "fee_data": fee_result,
        "latency_data": latency_result,
        "tax_data": tax_result,
        "conflict_data": conflict_result,
        "advisory": advisory_result,
    }

    await save_pipeline_result(run_id, uid, full_result)
    return full_result


async def run_pipeline(request, callback, run_id: str):
    """Run pipeline for a single user."""
    try:
        groq_api_key = os.getenv("GROQ_API_KEY", "")
        if not groq_api_key:
            await callback(
                {
                    "type": "pipeline_error",
                    "run_id": run_id,
                    "error": {"config": "GROQ_API_KEY not set in .env"},
                }
            )
            return

        # Shared state for rate data
        shared_rate_data = {"done": False, "data": None}

        user_dict = request.user.model_dump()
        user_dict["fbr_status"] = request.user.fbr_status.value
        user_dict["balances"] = request.user.balances.model_dump()

        result = await run_single_user_pipeline(user_dict, shared_rate_data, callback, run_id, groq_api_key)

        if isinstance(result, Exception):
            final_results = {}
            errors = {user_dict["user_id"]: str(result)}
        else:
            final_results = {user_dict["user_id"]: result}
            errors = {}

        if final_results:
            await callback(
                {
                    "type": "pipeline_complete",
                    "run_id": run_id,
                    "results": final_results,
                    "errors": errors,
                    "timestamp": datetime.now().isoformat(),
                }
            )
        else:
            await callback(
                {
                    "type": "pipeline_error",
                    "run_id": run_id,
                    "error": errors,
                }
            )
    except Exception as e:
        await callback(
            {
                "type": "pipeline_error",
                "run_id": run_id,
                "error": {"system": str(e)},
            }
        )