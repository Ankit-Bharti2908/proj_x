from pydantic import BaseModel
from datetime import datetime

class NoteBlockResponse(BaseModel):
    id: str
    block_type: str
    content: str
    block_data: dict
    sort_order: int

    class Config:
        from_attributes = True

class NoteResponse(BaseModel):
    id: str
    title: str
    subject: str | None
    block_count: int
    read_time_min: int | None
    created_at: datetime
    updated_at: datetime
    blocks: list[NoteBlockResponse] = []

    class Config:
        from_attributes = True

class NoteListItem(BaseModel):
    id: str
    title: str
    subject: str | None
    block_count: int
    read_time_min: int | None
    updated_at: datetime

    class Config:
        from_attributes = True

class NoteAskRequest(BaseModel):
    question: str

class NoteAskResponse(BaseModel):
    question: str
    answer: str
