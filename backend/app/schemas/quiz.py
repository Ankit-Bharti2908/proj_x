from pydantic import BaseModel
from datetime import datetime

class QuizQuestionResponse(BaseModel):
    id: str
    question_text: str
    options: list[str]
    correct_index: int
    hints: list[str]
    explanation: str | None
    theory: str | None
    sort_order: int

    class Config:
        from_attributes = True

class QuizResponse(BaseModel):
    id: str
    title: str
    subject: str | None
    question_count: int
    best_score: float | None
    attempt_count: int
    difficulty: str
    created_at: datetime
    questions: list[QuizQuestionResponse] = []

    class Config:
        from_attributes = True

class QuizListItem(BaseModel):
    id: str
    title: str
    subject: str | None
    question_count: int
    best_score: float | None
    attempt_count: int
    created_at: datetime

    class Config:
        from_attributes = True

class QuizAttemptCreate(BaseModel):
    pass

class QuizAnswerSubmit(BaseModel):
    question_id: str
    selected_option: int
    hints_used: int = 0
    time_spent_ms: int | None = None

class QuizAnswerResponse(BaseModel):
    correct: bool
    correct_index: int
    explanation: str | None
    theory: str | None
