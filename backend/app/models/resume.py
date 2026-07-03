from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class Education(BaseModel):
    degree: str = ""
    institution: str = ""
    year: str = ""


class Experience(BaseModel):
    role: str = ""
    company: str = ""
    duration: str = ""
    description: str = ""


class Project(BaseModel):
    title: str = ""
    description: str = ""
    tech_stack: List[str] = Field(default_factory=list)


class Resume(BaseModel):
    filename: str
    raw_text: str
    skills: List[str] = Field(default_factory=list)
    education: List[Education] = Field(default_factory=list)
    experience: List[Experience] = Field(default_factory=list)
    projects: List[Project] = Field(default_factory=list)
    parsed_at: datetime = Field(default_factory=datetime.utcnow)
