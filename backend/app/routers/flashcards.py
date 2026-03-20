from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.config import settings
from app.models.flashcard import FlashcardDeck, Flashcard
from app.schemas.flashcard import FlashcardDeckResponse, FlashcardDeckListItem

router = APIRouter(prefix="/v1/decks", tags=["flashcards"])

@router.get("", response_model=list[FlashcardDeckListItem])
async def list_decks(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(FlashcardDeck)
        .where(FlashcardDeck.user_id == settings.mock_user_id)
        .order_by(FlashcardDeck.updated_at.desc())
    )
    return result.scalars().all()

@router.get("/{deck_id}", response_model=FlashcardDeckResponse)
async def get_deck(deck_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(FlashcardDeck)
        .options(selectinload(FlashcardDeck.cards))
        .where(FlashcardDeck.id == deck_id)
    )
    deck = result.scalar_one_or_none()
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    return deck
