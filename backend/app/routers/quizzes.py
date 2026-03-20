from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.config import settings
from app.models.quiz import Quiz, QuizQuestion, QuizAttempt, QuizAttemptAnswer
from app.schemas.quiz import QuizResponse, QuizListItem, QuizAnswerSubmit, QuizAnswerResponse
from datetime import datetime

router = APIRouter(prefix="/v1/quizzes", tags=["quizzes"])

@router.get("", response_model=list[QuizListItem])
async def list_quizzes(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Quiz)
        .where(Quiz.user_id == settings.mock_user_id)
        .order_by(Quiz.updated_at.desc())
    )
    return result.scalars().all()

@router.get("/{quiz_id}", response_model=QuizResponse)
async def get_quiz(quiz_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Quiz)
        .options(selectinload(Quiz.questions))
        .where(Quiz.id == quiz_id)
    )
    quiz = result.scalar_one_or_none()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return quiz

@router.post("/{quiz_id}/attempts")
async def start_attempt(quiz_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Quiz).where(Quiz.id == quiz_id))
    quiz = result.scalar_one_or_none()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    attempt = QuizAttempt(
        quiz_id=quiz_id,
        user_id=settings.mock_user_id,
        total_questions=quiz.question_count,
    )
    db.add(attempt)
    await db.commit()
    await db.refresh(attempt)
    return {"id": attempt.id, "quiz_id": quiz_id, "total_questions": quiz.question_count}

@router.patch("/{quiz_id}/attempts/{attempt_id}", response_model=QuizAnswerResponse)
async def submit_answer(quiz_id: str, attempt_id: str, data: QuizAnswerSubmit, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(QuizQuestion).where(QuizQuestion.id == data.question_id)
    )
    question = result.scalar_one_or_none()
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    is_correct = data.selected_option == question.correct_index

    answer = QuizAttemptAnswer(
        attempt_id=attempt_id,
        question_id=data.question_id,
        selected_index=data.selected_option,
        is_correct=is_correct,
        hints_used=data.hints_used,
        time_spent_ms=data.time_spent_ms,
    )
    db.add(answer)

    if is_correct:
        result = await db.execute(
            select(QuizAttempt).where(QuizAttempt.id == attempt_id)
        )
        attempt = result.scalar_one_or_none()
        if attempt:
            attempt.correct_count += 1

    await db.commit()

    return QuizAnswerResponse(
        correct=is_correct,
        correct_index=question.correct_index,
        explanation=question.explanation,
        theory=question.theory,
    )
