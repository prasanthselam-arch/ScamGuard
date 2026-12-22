"""
ScamGuard Backend — Pydantic Request & Response Models
----------------------------------------------------
Pydantic automatically validates incoming JSON data from React and
guarantees our API always returns clean, structured JSON responses.
"""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator


MessageChannel = Literal["SMS/WhatsApp", "SMS", "WhatsApp", "Email", "Other"]


class MessageScanRequest(BaseModel):
    """JSON body expected by POST /api/analyze/message."""

    message: str = Field(..., min_length=1, max_length=5000, description="Suspicious message text")
    channel: MessageChannel = Field(
        default="SMS/WhatsApp",
        description="Where the message was received (SMS, WhatsApp, Email, etc.).",
    )
    use_ai: bool = Field(
        default=True,
        description="Use Gemini AI when GEMINI_API_KEY is configured in backend/.env.",
    )

    @field_validator("message")
    @classmethod
    def check_message_not_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 8:
            raise ValueError("Please enter at least 8 characters of the message to analyze.")
        return cleaned


class UrlScanRequest(BaseModel):
    """JSON body expected by POST /api/analyze/url."""

    url: str = Field(..., min_length=1, max_length=2048, description="Website URL to inspect safely")

    @field_validator("url")
    @classmethod
    def check_url_not_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Please enter a website URL to inspect.")
        return cleaned


class RiskReason(BaseModel):
    """Single explanation item describing why the risk score increased (or is safe)."""

    severity: Literal["high", "medium", "low", "safe"]
    title: str
    description: str
    match: Optional[str] = None


class ScanResultResponse(BaseModel):
    """
    Standard structured JSON scan report returned by message/URL analyzers
    and history endpoints. Includes: risk_score, risk_level, reasons, safety_tips.
    """

    id: int
    type: Literal["message", "url"]
    channel: Optional[str] = None
    input: str
    score: int = Field(..., ge=0, le=100)
    risk_score: int = Field(..., ge=0, le=100)
    risk_level: Literal["Low", "Medium", "High"]
    verdict: str
    summary: str
    reasons: List[RiskReason]
    tips: List[str]
    safety_tips: List[str]
    analysis_engine: Literal["gemini", "rule_based", "rule_based_fallback"] = "rule_based"
    model: Optional[str] = None
    ai_note: Optional[str] = None
    timestamp: str


class HealthResponse(BaseModel):
    """API health and Gemini configuration status (never exposes the API key)."""

    status: str
    database: str
    gemini_configured: bool
    gemini_model: str


class StatsResponse(BaseModel):
    """Dashboard summary numbers calculated from SQLite."""

    total_scans: int
    high_risk: int
    medium_risk: int
    low_risk: int
    average_score: int


class DeleteResponse(BaseModel):
    """Confirmation message returned after deleting scan history."""

    message: str
    deleted_count: int
