from pydantic import BaseModel
from typing import Optional, Literal


class Evaluation(BaseModel):
    correctness: float
    communication: float
    confidence: float
    feedback: str


class Question(BaseModel):
    question_id: str
    question_text: str
    type: Literal["technical", "hr"]
    difficulty: Literal["easy", "medium", "hard"]
    skill_tag: Optional[str] = ""
    answer_text: str = ""
    audio_url: str = ""
    evaluation: Optional[Evaluation] = None
