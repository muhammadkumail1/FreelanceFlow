import json
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any, Optional

DATA_DIR = Path(__file__).resolve().parent / "data"
USERS_FILE = DATA_DIR / "users.json"
HISTORY_FILE = DATA_DIR / "withdrawal_history.json"
PIPELINE_FILE = DATA_DIR / "pipeline_results.json"


def _ensure_data_dir() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    for path in (USERS_FILE, HISTORY_FILE, PIPELINE_FILE):
        if not path.exists():
            path.write_text("[]", encoding="utf-8")


def _read_json(path: Path) -> list[dict[str, Any]]:
    _ensure_data_dir()
    try:
        raw = path.read_text(encoding="utf-8").strip()
        if not raw:
            return []
        data = json.loads(raw)
        return data if isinstance(data, list) else []
    except (json.JSONDecodeError, OSError):
        return []


def _write_json(path: Path, data: list[dict[str, Any]]) -> None:
    _ensure_data_dir()
    path.write_text(json.dumps(data, indent=2), encoding="utf-8")


async def init_db() -> None:
    _ensure_data_dir()
    await seed_demo_data()


async def seed_demo_data() -> None:
    users = _read_json(USERS_FILE)
    existing_ids = {user.get("user_id") for user in users}

    demo_users = [
        {
            "user_id": "ahmed_001",
            "name": "Ahmed Khan",
            "password": "demo123",
            "fbr_status": "filer",
            "balances": {"payoneer": 1500.0, "wise": 800.0, "upwork": 0.0},
            "alert_threshold": 285.0,
            "preferred_platform": "payoneer",
            "ytd_remittances": 12500.0,
            "currency": "USD",
            "created_at": datetime.utcnow().isoformat(),
        },
        {
            "user_id": "sara_002",
            "name": "Sara Ahmed",
            "password": "demo123",
            "fbr_status": "non_filer",
            "balances": {"payoneer": 400.0, "wise": 0.0, "upwork": 0.0},
            "alert_threshold": 283.0,
            "preferred_platform": "payoneer",
            "ytd_remittances": 3200.0,
            "currency": "USD",
            "created_at": datetime.utcnow().isoformat(),
        },
    ]

    for user in demo_users:
        if user["user_id"] not in existing_ids:
            users.append(user)

    _write_json(USERS_FILE, users)

    history = _read_json(HISTORY_FILE)
    if not history:
        history.extend([
            {
                "id": str(uuid.uuid4()),
                "user_id": "ahmed_001",
                "date": "2025-12-10",
                "amount_usd": 800,
                "platform": "wise",
                "rate_at_time": 282.4,
                "net_pkr": 198240,
                "recommendation_followed": True,
                "savings_vs_alt": 4440,
            },
            {
                "id": str(uuid.uuid4()),
                "user_id": "ahmed_001",
                "date": "2026-01-08",
                "amount_usd": 1000,
                "platform": "wise",
                "rate_at_time": 279.8,
                "net_pkr": 276218,
                "recommendation_followed": True,
                "savings_vs_alt": 7800,
            },
            {
                "id": str(uuid.uuid4()),
                "user_id": "ahmed_001",
                "date": "2026-01-28",
                "amount_usd": 600,
                "platform": "payoneer",
                "rate_at_time": 281.2,
                "net_pkr": 163898,
                "recommendation_followed": False,
                "savings_vs_alt": -3200,
            },
            {
                "id": str(uuid.uuid4()),
                "user_id": "ahmed_001",
                "date": "2026-02-15",
                "amount_usd": 900,
                "platform": "wise",
                "rate_at_time": 284.1,
                "net_pkr": 253545,
                "recommendation_followed": True,
                "savings_vs_alt": 6100,
            },
            {
                "id": str(uuid.uuid4()),
                "user_id": "ahmed_001",
                "date": "2026-03-05",
                "amount_usd": 1200,
                "platform": "wise",
                "rate_at_time": 285.0,
                "net_pkr": 340200,
                "recommendation_followed": True,
                "savings_vs_alt": 9600,
            },
            {
                "id": str(uuid.uuid4()),
                "user_id": "sara_002",
                "date": "2026-01-20",
                "amount_usd": 400,
                "platform": "payoneer",
                "rate_at_time": 280.5,
                "net_pkr": 109956,
                "recommendation_followed": True,
                "savings_vs_alt": 0,
            },
            {
                "id": str(uuid.uuid4()),
                "user_id": "sara_002",
                "date": "2026-02-22",
                "amount_usd": 350,
                "platform": "payoneer",
                "rate_at_time": 283.0,
                "net_pkr": 97069,
                "recommendation_followed": True,
                "savings_vs_alt": 0,
            },
        ])
        _write_json(HISTORY_FILE, history)


async def get_user(user_id: str) -> Optional[dict[str, Any]]:
    users = _read_json(USERS_FILE)
    for user in users:
        if user.get("user_id") == user_id:
            return {k: v for k, v in user.items() if k != "password"}
    return None


async def get_user_by_credentials(user_id: str, password: str) -> Optional[dict[str, Any]]:
    users = _read_json(USERS_FILE)
    for user in users:
        if user.get("user_id") == user_id and user.get("password") == password:
            return {k: v for k, v in user.items() if k != "password"}
    return None


async def save_user(profile: Any) -> None:
    users = _read_json(USERS_FILE)
    existing_index = next((i for i, u in enumerate(users) if u.get("user_id") == profile.user_id), None)

    balances = profile.balances.model_dump() if hasattr(profile.balances, "model_dump") else dict(profile.balances)
    fbr_status = getattr(profile.fbr_status, "value", profile.fbr_status)

    payload = {
        "user_id": profile.user_id,
        "name": profile.name,
        "fbr_status": fbr_status,
        "balances": balances,
        "alert_threshold": profile.alert_threshold,
        "preferred_platform": profile.preferred_platform,
        "ytd_remittances": profile.ytd_remittances,
        "currency": getattr(profile, "currency", "USD"),
        "created_at": datetime.utcnow().isoformat(),
    }

    if existing_index is None:
        users.append(payload)
    else:
        original = users[existing_index]
        if "password" in original:
            payload["password"] = original["password"]
        users[existing_index] = payload

    _write_json(USERS_FILE, users)


async def get_pipeline_history(user_id: str) -> list[dict[str, Any]]:
    rows = [row for row in _read_json(HISTORY_FILE) if row.get("user_id") == user_id]
    rows.sort(key=lambda row: row.get("date", ""), reverse=True)
    return rows[:10]


async def save_pipeline_result(run_id: str, user_id: str, result: dict[str, Any]) -> None:
    rows = _read_json(PIPELINE_FILE)
    rows.append(
        {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "run_id": run_id,
            "result": result,
            "created_at": datetime.utcnow().isoformat(),
        }
    )
    _write_json(PIPELINE_FILE, rows)
