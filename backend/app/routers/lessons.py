from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.config import settings
from app.models.lesson import LessonPlan, LessonSection
from app.schemas.lesson import LessonResponse, LessonListItem, LessonSectionReorder

router = APIRouter(prefix="/v1/lessons", tags=["lessons"])

@router.get("", response_model=list[LessonListItem])
async def list_lessons(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(LessonPlan)
        .where(LessonPlan.user_id == settings.mock_user_id)
        .order_by(LessonPlan.updated_at.desc())
    )
    return result.scalars().all()

@router.get("/{lesson_id}", response_model=LessonResponse)
async def get_lesson(lesson_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(LessonPlan)
        .options(selectinload(LessonPlan.sections))
        .where(LessonPlan.id == lesson_id)
    )
    lesson = result.scalar_one_or_none()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    return lesson

@router.post("/{lesson_id}/sections/{section_id}/regenerate")
async def regenerate_section(
    lesson_id: str, section_id: str, db: AsyncSession = Depends(get_db)
):
    """AI-regenerate a single lesson section."""
    result = await db.execute(
        select(LessonSection).where(
            LessonSection.id == section_id,
            LessonSection.lesson_id == lesson_id,
        )
    )
    section = result.scalar_one_or_none()
    if not section:
        raise HTTPException(status_code=404, detail="Section not found")

    # Get lesson for context
    lesson_result = await db.execute(
        select(LessonPlan).where(LessonPlan.id == lesson_id)
    )
    lesson = lesson_result.scalar_one_or_none()

    from app.services.ai_service import get_client
    client = get_client()
    if not client:
        return {"status": "error", "message": "Add ANTHROPIC_API_KEY to .env"}

    prompt = f"Regenerate the '{section.section_type}' section titled '{section.title}' for a {lesson.grade_level or '5th'} grade lesson plan about '{lesson.title}'. Return only the new content text, no JSON."

    response = client.messages.create(
        model=settings.anthropic_model,
        max_tokens=1024,
        temperature=0.7,
        system="You are an expert educator creating lesson plan content.",
        messages=[{"role": "user", "content": prompt}],
    )

    section.content = response.content[0].text
    await db.commit()
    await db.refresh(section)

    return {
        "id": section.id,
        "section_type": section.section_type,
        "title": section.title,
        "content": section.content,
        "duration_min": section.duration_min,
    }


@router.post("/{lesson_id}/sections/reorder")
async def reorder_sections(lesson_id: str, data: LessonSectionReorder, db: AsyncSession = Depends(get_db)):
    for idx, section_id in enumerate(data.section_ids):
        result = await db.execute(
            select(LessonSection).where(
                LessonSection.id == section_id,
                LessonSection.lesson_id == lesson_id
            )
        )
        section = result.scalar_one_or_none()
        if section:
            section.sort_order = idx
    await db.commit()
    return {"status": "ok"}
