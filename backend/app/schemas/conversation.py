from pydantic import BaseModel
from datetime import datetime

class ConversationCreate(BaseModel):
    title: str | None = None
    subject: str | None = None
    mode: str = "qa"

class ConversationResponse(BaseModel):
    id: str
    title: str | None
    subject: str | None
    current_mode: str
    message_count: int
    last_message_at: datetime | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ConversationListItem(BaseModel):
    id: str
    title: str | None
    subject: str | None
    current_mode: str
    message_count: int
    last_message_at: datetime | None
    updated_at: datetime

    class Config:
        from_attributes = True
