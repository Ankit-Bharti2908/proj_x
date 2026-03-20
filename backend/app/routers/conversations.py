from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.config import settings
from app.models.conversation import Conversation
from app.models.message import Message
from app.schemas.conversation import ConversationCreate, ConversationResponse, ConversationListItem
from app.schemas.message import MessageCreate, MessageResponse
from app.services.ai_service import stream_qa_response, stream_artifact_response
from datetime import datetime
import json

router = APIRouter(prefix="/v1/conversations", tags=["conversations"])


@router.get("", response_model=list[ConversationListItem])
async def list_conversations(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Conversation)
        .where(Conversation.user_id == settings.mock_user_id)
        .order_by(Conversation.updated_at.desc())
    )
    return result.scalars().all()


@router.post("", response_model=ConversationResponse)
async def create_conversation(data: ConversationCreate, db: AsyncSession = Depends(get_db)):
    conv = Conversation(
        user_id=settings.mock_user_id,
        title=data.title,
        subject=data.subject,
        current_mode=data.mode,
    )
    db.add(conv)
    await db.commit()
    await db.refresh(conv)
    return conv


@router.get("/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(conversation_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Conversation).where(Conversation.id == conversation_id)
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv


@router.get("/{conversation_id}/messages", response_model=list[MessageResponse])
async def get_messages(conversation_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
    )
    return result.scalars().all()


@router.post("/{conversation_id}/messages/stream")
async def send_message_stream(
    conversation_id: str, data: MessageCreate, db: AsyncSession = Depends(get_db)
):
    """Send a message and stream the AI response via SSE."""
    # Save user message
    user_msg = Message(
        conversation_id=conversation_id,
        role="user",
        content=data.content,
        mode=data.mode,
    )
    db.add(user_msg)

    # Update conversation
    result = await db.execute(
        select(Conversation).where(Conversation.id == conversation_id)
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    conv.message_count += 1
    conv.last_message_at = datetime.utcnow()
    conv.current_mode = data.mode
    if not conv.title and len(data.content) > 0:
        conv.title = data.content[:50] + ("..." if len(data.content) > 50 else "")

    await db.commit()

    # Get conversation history for context
    history_result = await db.execute(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
    )
    history = [
        {"role": m.role, "content": m.content}
        for m in history_result.scalars().all()
    ]

    mode = data.mode or "qa"
    subject = data.subject or conv.subject or "general"

    async def event_generator():
        full_text = ""
        artifact_data = None

        if mode in ("quiz", "notes", "lesson"):
            stream = stream_artifact_response(data.content, history, mode, subject)
        else:
            stream = stream_qa_response(data.content, history, mode, subject)

        async for event in stream:
            yield event
            # Parse the event to capture full text for DB storage
            if event.startswith("data: "):
                try:
                    event_data = json.loads(event[6:].strip())
                    if event_data.get("type") == "done":
                        full_text = event_data.get("full_text", full_text)
                    elif event_data.get("type") == "token":
                        full_text += event_data.get("content", "")
                    elif event_data.get("type") == "artifact":
                        artifact_data = event_data
                except (json.JSONDecodeError, KeyError):
                    pass

        # Save AI message to DB after streaming completes
        async with db.begin():
            ai_msg = Message(
                conversation_id=conversation_id,
                role="assistant",
                content=full_text or "Response generated.",
                mode=mode,
                artifact_type=mode if artifact_data else None,
            )
            db.add(ai_msg)
            if conv:
                conv.message_count += 1

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/{conversation_id}/messages", response_model=MessageResponse)
async def send_message(
    conversation_id: str, data: MessageCreate, db: AsyncSession = Depends(get_db)
):
    """Non-streaming message endpoint (fallback)."""
    user_msg = Message(
        conversation_id=conversation_id,
        role="user",
        content=data.content,
        mode=data.mode,
    )
    db.add(user_msg)

    result = await db.execute(
        select(Conversation).where(Conversation.id == conversation_id)
    )
    conv = result.scalar_one_or_none()
    if conv:
        conv.message_count += 1
        conv.last_message_at = datetime.utcnow()
        conv.current_mode = data.mode
        if not conv.title and len(data.content) > 0:
            conv.title = data.content[:50] + ("..." if len(data.content) > 50 else "")

    await db.commit()
    await db.refresh(user_msg)

    ai_text = "I'm NeoLearn AI! To get real AI responses, add your ANTHROPIC_API_KEY to .env."
    ai_msg = Message(
        conversation_id=conversation_id,
        role="assistant",
        content=ai_text,
        mode=data.mode,
    )
    db.add(ai_msg)
    if conv:
        conv.message_count += 1
    await db.commit()
    await db.refresh(ai_msg)

    return ai_msg
