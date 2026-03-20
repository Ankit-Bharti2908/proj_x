from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from app.database import get_db
from app.config import settings
from app.models.conversation import Conversation
from app.models.quiz import Quiz
from app.models.note import Note
from app.models.flashcard import FlashcardDeck
from app.models.lesson import LessonPlan

router = APIRouter(prefix="/v1/search", tags=["search"])

@router.get("")
async def search(
    q: str = Query(..., min_length=1),
    type: str = Query("all"),
    db: AsyncSession = Depends(get_db),
):
    results = {"chats": [], "quizzes": [], "notes": [], "flashcards": [], "lessons": []}
    user_id = settings.mock_user_id
    query = f"%{q}%"

    if type in ("all", "chats"):
        r = await db.execute(
            select(Conversation)
            .where(Conversation.user_id == user_id, Conversation.title.ilike(query))
            .limit(10)
        )
        results["chats"] = [{"id": c.id, "title": c.title, "subject": c.subject} for c in r.scalars()]

    if type in ("all", "quizzes"):
        r = await db.execute(
            select(Quiz)
            .where(Quiz.user_id == user_id, Quiz.title.ilike(query))
            .limit(10)
        )
        results["quizzes"] = [{"id": q.id, "title": q.title, "subject": q.subject} for q in r.scalars()]

    if type in ("all", "notes"):
        r = await db.execute(
            select(Note)
            .where(Note.user_id == user_id, Note.title.ilike(query))
            .limit(10)
        )
        results["notes"] = [{"id": n.id, "title": n.title, "subject": n.subject} for n in r.scalars()]

    if type in ("all", "flashcards"):
        r = await db.execute(
            select(FlashcardDeck)
            .where(FlashcardDeck.user_id == user_id, FlashcardDeck.title.ilike(query))
            .limit(10)
        )
        results["flashcards"] = [{"id": d.id, "title": d.title, "subject": d.subject} for d in r.scalars()]

    if type in ("all", "lessons"):
        r = await db.execute(
            select(LessonPlan)
            .where(LessonPlan.user_id == user_id, LessonPlan.title.ilike(query))
            .limit(10)
        )
        results["lessons"] = [{"id": l.id, "title": l.title, "subject": l.subject} for l in r.scalars()]

    return results
