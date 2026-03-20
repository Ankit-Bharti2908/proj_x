from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.config import settings
from app.models.note import Note, NoteBlock
from app.schemas.note import NoteResponse, NoteListItem, NoteAskRequest, NoteAskResponse

router = APIRouter(prefix="/v1/notes", tags=["notes"])


from pydantic import BaseModel

class NoteCreateRequest(BaseModel):
    title: str
    subject: str | None = None
    content: str | None = None


@router.post("", response_model=NoteResponse)
async def create_note(data: NoteCreateRequest, db: AsyncSession = Depends(get_db)):
    """Create a note from chat content (Save to Notes action)."""
    note = Note(
        user_id=settings.mock_user_id,
        title=data.title,
        subject=data.subject,
        block_count=1 if data.content else 0,
        read_time_min=1,
    )
    db.add(note)
    await db.flush()

    if data.content:
        block = NoteBlock(
            note_id=note.id,
            block_type="text",
            content=data.content,
            sort_order=0,
        )
        db.add(block)

    await db.commit()
    await db.refresh(note)

    result = await db.execute(
        select(Note)
        .options(selectinload(Note.blocks))
        .where(Note.id == note.id)
    )
    return result.scalar_one()


@router.get("", response_model=list[NoteListItem])
async def list_notes(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Note)
        .where(Note.user_id == settings.mock_user_id)
        .order_by(Note.updated_at.desc())
    )
    return result.scalars().all()

@router.get("/{note_id}", response_model=NoteResponse)
async def get_note(note_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Note)
        .options(selectinload(Note.blocks))
        .where(Note.id == note_id)
    )
    note = result.scalar_one_or_none()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note

@router.post("/{note_id}/ask", response_model=NoteAskResponse)
async def ask_about_note(note_id: str, data: NoteAskRequest, db: AsyncSession = Depends(get_db)):
    # Get note content for context
    result = await db.execute(
        select(Note).options(selectinload(Note.blocks)).where(Note.id == note_id)
    )
    note = result.scalar_one_or_none()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")

    note_content = "\n".join(b.content for b in note.blocks)

    from app.services.ai_service import get_client
    from app.config import settings as cfg
    client = get_client()
    if not client:
        return NoteAskResponse(
            question=data.question,
            answer="Add your ANTHROPIC_API_KEY to .env to enable AI-powered Q&A on notes.",
        )

    response = client.messages.create(
        model=cfg.anthropic_model,
        max_tokens=2048,
        temperature=0.7,
        system=f"You are a helpful tutor. The student is reading notes titled '{note.title}'. Here are the notes:\n\n{note_content}\n\nAnswer the student's question about these notes concisely.",
        messages=[{"role": "user", "content": data.question}],
    )

    return NoteAskResponse(
        question=data.question,
        answer=response.content[0].text,
    )
