from pydantic import BaseModel
from datetime import datetime

class FlashcardResponse(BaseModel):
    id: str
    front_content: str
    back_content: str
    is_mastered: bool
    ease_factor: float
    interval_days: int
    next_review_at: datetime | None
    review_count: int

    class Config:
        from_attributes = True

class FlashcardDeckResponse(BaseModel):
    id: str
    title: str
    subject: str | None
    card_count: int
    mastered_count: int
    created_at: datetime
    updated_at: datetime
    cards: list[FlashcardResponse] = []

    class Config:
        from_attributes = True

class FlashcardDeckListItem(BaseModel):
    id: str
    title: str
    subject: str | None
    card_count: int
    mastered_count: int
    updated_at: datetime

    class Config:
        from_attributes = True
