from pydantic import BaseModel
from typing import List
from app.models.resume import Education, Experience, Project


class ResumeResponse(BaseModel):
    id: str
    filename: str
    skills: List[str]
    education: List[Education]
    experience: List[Experience]
    projects: List[Project]


class ResumeUploadResponse(BaseModel):
    message: str
    resume: dict
