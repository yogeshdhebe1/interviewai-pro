from pydantic import BaseModel
from typing import List
from app.models.report import HRDecision


class ReportResponse(BaseModel):
    id: str
    session_id: str
    technical_score: float
    communication_score: float
    confidence_score: float
    overall_score: float
    strengths: List[str]
    weaknesses: List[str]
    suggestions: List[str]
    hr_decision: HRDecision
