from pydantic import BaseModel, Field
from typing import List, Literal
from datetime import datetime


class HRDecision(BaseModel):
    verdict: Literal["Selected", "Maybe", "Rejected"]
    reasoning: str


class Report(BaseModel):
    session_id: str
    technical_score: float
    communication_score: float
    confidence_score: float
    overall_score: float
    strengths: List[str]
    weaknesses: List[str]
    suggestions: List[str]
    hr_decision: HRDecision
    generated_at: datetime = Field(default_factory=datetime.utcnow)
