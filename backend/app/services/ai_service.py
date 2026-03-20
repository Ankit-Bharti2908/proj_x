import json
import anthropic
from app.config import settings
from app.ai.prompts import get_qa_prompt, get_quiz_prompt, get_notes_prompt, get_lesson_prompt
from app.ai.parsers import parse_quiz_response, parse_notes_response, parse_lesson_response
from typing import AsyncGenerator


def get_client() -> anthropic.Anthropic | None:
    if not settings.anthropic_api_key:
        return None
    return anthropic.Anthropic(api_key=settings.anthropic_api_key)


def get_system_prompt(mode: str, subject: str = "general") -> str:
    if mode == "quiz":
        return get_quiz_prompt(count=3, grade_level="10th")
    elif mode == "notes":
        return get_notes_prompt(grade_level="10th")
    elif mode == "lesson":
        return get_lesson_prompt(grade_level="5th")
    else:
        return get_qa_prompt(grade_level="10th", subject=subject)


def get_temperature(mode: str) -> float:
    temps = {
        "qa": settings.ai_temperature_qa,
        "quiz": settings.ai_temperature_quiz,
        "notes": settings.ai_temperature_notes,
        "lesson": settings.ai_temperature_lesson,
    }
    return temps.get(mode, 0.7)


def get_max_tokens(mode: str) -> int:
    if mode in ("quiz", "notes", "lesson"):
        return settings.ai_max_tokens_artifact
    return settings.ai_max_tokens_qa


async def stream_qa_response(
    user_message: str,
    conversation_history: list[dict],
    mode: str = "qa",
    subject: str = "general",
) -> AsyncGenerator[str, None]:
    """Stream AI response as SSE events for Q&A mode."""
    client = get_client()

    if not client:
        # No API key - yield a helpful fallback
        fallback = "I'm NeoLearn AI! To get real AI responses, please add your Anthropic API key to the backend .env file (ANTHROPIC_API_KEY=sk-ant-...)."
        yield f"data: {json.dumps({'type': 'token', 'content': fallback})}\n\n"
        yield f"data: {json.dumps({'type': 'done', 'full_text': fallback})}\n\n"
        return

    system_prompt = get_system_prompt(mode, subject)

    # Build messages array from history
    messages = []
    for msg in conversation_history[-10:]:  # Last 10 messages for context
        messages.append({
            "role": "user" if msg["role"] == "user" else "assistant",
            "content": msg["content"],
        })
    messages.append({"role": "user", "content": user_message})

    full_text = ""

    with client.messages.stream(
        model=settings.anthropic_model,
        max_tokens=get_max_tokens(mode),
        temperature=get_temperature(mode),
        system=system_prompt,
        messages=messages,
    ) as stream:
        for text in stream.text_stream:
            full_text += text
            yield f"data: {json.dumps({'type': 'token', 'content': text})}\n\n"

    yield f"data: {json.dumps({'type': 'done', 'full_text': full_text})}\n\n"


async def stream_artifact_response(
    user_message: str,
    conversation_history: list[dict],
    mode: str,
    subject: str = "general",
) -> AsyncGenerator[str, None]:
    """Stream AI response for artifact modes (quiz/notes/lesson).
    First streams a chat message, then emits the parsed artifact."""
    client = get_client()

    if not client:
        fallback_text = f"I'd love to generate a {mode} for you! Please add your Anthropic API key to the backend .env file to enable AI generation."
        yield f"data: {json.dumps({'type': 'token', 'content': fallback_text})}\n\n"
        yield f"data: {json.dumps({'type': 'done', 'full_text': fallback_text})}\n\n"
        return

    system_prompt = get_system_prompt(mode, subject)

    messages = []
    for msg in conversation_history[-10:]:
        messages.append({
            "role": "user" if msg["role"] == "user" else "assistant",
            "content": msg["content"],
        })
    messages.append({"role": "user", "content": user_message})

    # For artifact modes, we need the full response to parse JSON
    # But we also want to show a chat message first
    chat_prefix = {
        "quiz": "I've created a practice quiz for you! Take your time with each question.",
        "notes": "I've generated study notes for you. Check them out in the panel!",
        "lesson": "Here's a complete lesson plan. Each section is editable.",
    }

    prefix = chat_prefix.get(mode, "Here's what I generated:")
    yield f"data: {json.dumps({'type': 'token', 'content': prefix})}\n\n"

    # Now generate the artifact content
    response = client.messages.create(
        model=settings.anthropic_model,
        max_tokens=get_max_tokens(mode),
        temperature=get_temperature(mode),
        system=system_prompt,
        messages=messages,
    )

    artifact_text = response.content[0].text

    # Parse based on mode
    parsed = None
    if mode == "quiz":
        parsed = parse_quiz_response(artifact_text)
    elif mode == "notes":
        parsed = parse_notes_response(artifact_text)
    elif mode == "lesson":
        parsed = parse_lesson_response(artifact_text)

    if parsed:
        yield f"data: {json.dumps({'type': 'artifact', 'artifact_type': mode, 'data': parsed})}\n\n"
    else:
        # Parsing failed, send the raw text as additional chat content
        yield f"data: {json.dumps({'type': 'token', 'content': ' Unfortunately, I had trouble formatting the output. Let me try again.'})}\n\n"

    yield f"data: {json.dumps({'type': 'done', 'full_text': prefix})}\n\n"
