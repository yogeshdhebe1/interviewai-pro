from pydantic import BaseModel
from typing import List
from app.models.question import Question, Evaluation


class StartInterviewResponse(BaseModel):
    session_id: str
    questions: List[Question]


class SubmitAnswerResponse(BaseModel):
    transcript: str
    evaluation: Evaluation


class SimpleMessageResponse(BaseModel):
    message: str
