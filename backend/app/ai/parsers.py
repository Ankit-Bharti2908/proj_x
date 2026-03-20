import json
import re

def extract_json(text: str) -> dict | None:
    """Extract JSON from AI response text, handling markdown code blocks."""
    # Try direct parse
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Try extracting from markdown code block
    match = re.search(r'```(?:json)?\s*\n?(.*?)\n?```', text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(1))
        except json.JSONDecodeError:
            pass

    # Try finding JSON object in text
    match = re.search(r'\{.*\}', text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(0))
        except json.JSONDecodeError:
            pass

    return None

def parse_quiz_response(text: str) -> dict | None:
    data = extract_json(text)
    if not data or "questions" not in data:
        return None
    for q in data["questions"]:
        if not all(k in q for k in ("question", "options", "correct", "hints", "explanation")):
            return None
        if len(q["options"]) != 4:
            return None
        if not isinstance(q["correct"], int) or q["correct"] < 0 or q["correct"] > 3:
            return None
    return data

def parse_notes_response(text: str) -> dict | None:
    data = extract_json(text)
    if not data or "blocks" not in data:
        return None
    valid_types = {"heading", "text", "callout", "expand", "quiz"}
    for block in data["blocks"]:
        if block.get("type") not in valid_types:
            return None
        if "content" not in block:
            return None
    return data

def parse_lesson_response(text: str) -> dict | None:
    data = extract_json(text)
    if not data or "sections" not in data:
        return None
    valid_types = {"objectives", "warmup", "activity", "practice", "assessment", "differentiation"}
    for section in data["sections"]:
        if section.get("type") not in valid_types:
            return None
        if "title" not in section:
            return None
    return data
