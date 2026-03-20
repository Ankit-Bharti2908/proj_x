from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.config import settings
from app.models.user import User

router = APIRouter(prefix="/v1/users", tags=["users"])

@router.get("/me")
async def get_current_user(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(User).where(User.id == settings.mock_user_id)
    )
    user = result.scalar_one_or_none()
    if not user:
        return {
            "id": settings.mock_user_id,
            "display_name": "Sarah Chen",
            "grade_level": "10th",
            "role": "student",
            "streak_current": 12,
            "streak_longest": 15,
        }
    return {
        "id": user.id,
        "display_name": user.display_name,
        "grade_level": user.grade_level,
        "role": user.role,
        "streak_current": user.streak_current,
        "streak_longest": user.streak_longest,
    }

@router.get("/me/streak")
async def get_streak(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(User).where(User.id == settings.mock_user_id)
    )
    user = result.scalar_one_or_none()
    return {
        "current": user.streak_current if user else 12,
        "longest": user.streak_longest if user else 15,
    }
