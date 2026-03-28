from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from enum import Enum
from datetime import datetime


class FBRStatus(str, Enum):
    filer = "filer"
    non_filer = "non_filer"


class PlatformBalances(BaseModel):
    payoneer: float = 0.0
    wise: float = 0.0
    upwork: float = 0.0


class UserProfile(BaseModel):
    user_id: str
    name: str
    fbr_status: FBRStatus
    balances: PlatformBalances
    alert_threshold: float = 285.0
    preferred_platform: str = "payoneer"
    ytd_remittances: float = 0.0
    currency: str = "USD"  # USD, CAD, EUR, GBP, AUD, etc.


class PipelineRunRequest(BaseModel):
    user: UserProfile


class LoginRequest(BaseModel):
    user_id: str
    password: str


class AgentUpdate(BaseModel):
    type: str = "agent_update"
    run_id: str
    user_id: str
    user_name: str
    agent_name: str
    agent_index: int
    status: str  # pending | running | complete | error
    output: Optional[Dict[str, Any]] = None
    timestamp: str = Field(default_factory=lambda: datetime.now().strftime("%H:%M:%S"))


class PipelineCompleteUpdate(BaseModel):
    type: str = "pipeline_complete"
    run_id: str
    results: Dict[str, Any]
    timestamp: str = Field(default_factory=lambda: datetime.now().isoformat())
