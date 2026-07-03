from pydantic import BaseModel, Field, EmailStr
from datetime import datetime
from typing import Optional


class User(BaseModel):
    name: str
    email: Optional[EmailStr] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
