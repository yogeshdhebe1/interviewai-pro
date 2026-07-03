from pydantic import BaseModel, Field
from typing import List, Literal
from datetime import datetime
from app.models.question import Question


class InterviewSession(BaseModel):
    resume_id: str
    status: Literal["in_progress", "completed"] = "in_progress"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    questions: List[Question] = Field(default_factory=list)
