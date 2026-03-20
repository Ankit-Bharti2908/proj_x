from pydantic import BaseModel
from datetime import datetime

class MessageCreate(BaseModel):
    content: str
    mode: str = "qa"
    subject: str | None = None

class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    mode: str | None
    artifact_id: str | None
    artifact_type: str | None
    created_at: datetime

    class Config:
        from_attributes = True
