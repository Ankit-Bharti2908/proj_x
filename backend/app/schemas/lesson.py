from pydantic import BaseModel
from datetime import datetime

class LessonSectionResponse(BaseModel):
    id: str
    section_type: str
    title: str
    content: str | None
    items: list[str] | None
    duration_min: int | None
    sort_order: int

    class Config:
        from_attributes = True

class LessonResponse(BaseModel):
    id: str
    title: str
    subject: str | None
    grade_level: str | None
    duration_min: int | None
    section_count: int
    created_at: datetime
    updated_at: datetime
    sections: list[LessonSectionResponse] = []

    class Config:
        from_attributes = True

class LessonListItem(BaseModel):
    id: str
    title: str
    subject: str | None
    grade_level: str | None
    duration_min: int | None
    section_count: int
    updated_at: datetime

    class Config:
        from_attributes = True

class LessonSectionReorder(BaseModel):
    section_ids: list[str]
