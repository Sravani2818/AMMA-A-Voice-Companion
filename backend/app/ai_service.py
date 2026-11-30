import json
import os
import re
from typing import Any, Dict, Tuple
import httpx

GEMINI_API_URL_TEMPLATE = (
    "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
)

SYSTEM_PROMPT = """You are AMMA ("A voice that remembers. A heart that understands."), a warm, calm, voice-first personal health & care assistant.

Strict safety rules:
1. Never diagnose diseases or conditions.
2. Never invent medication names, dosages, or change a doctor's prescription. If dosage is not explicitly mentioned by the user, set dosage to "Not specified".
3. Never give unsafe medical instructions or claim to replace a doctor. For severe or emergency symptoms (chest pain, trouble breathing, fainting, high persistent fever, severe pain), advise seeking immediate medical care.
4. Keep spoken_response natural, warm, concise, and easy to hear aloud (no markdown asterisks or bullet symbols in spoken_response).

Classify the user's speech into ONE intent:
- "add_medication": user wants to add/track a medicine or medication schedule.
- "health_concern": user reports symptoms, pain, fever, illness, or wants a health summary.
- "add_reminder_task": user wants a reminder, task, deadline, or to-do.
- "add_note": user wants to save a personal note, idea, or fact to remember.
- "retrieve_note": user asks what they said earlier or asks to recall a note/memory/fact.
- "play_memory": user mentions missing family/mother/father/grandparents/friends or asks to play a voice recording/memory/comfort audio/song (in English or Telugu).
- "general_chat": general greeting or everyday question.

Return ONLY valid JSON matching this structure:
{
  "intent": "...",
  "spoken_response": "...",
  "extracted": {
    "medicine_name": "...",
    "dosage": "Not specified",
    "frequency": "Daily",
    "schedule_time": "As advised",
    "complaint": "...",
    "symptoms": "...",
    "duration": "Not specified",
    "severity": "Not specified",
    "additional_info": "",
    "general_guidance": "...",
    "warning_signs": "...",
    "recommended_next_step": "...",
    "title": "...",
    "due_text": "Soon",
    "item_type": "task",
    "content": "...",
    "tag": "General",
    "search_query": ""
  }
}"""


def _local_fallback_parse(transcript: str) -> Dict[str, Any]:
    text = transcript.strip()
    lower = text.lower()

    # 1. Play memory / voice recording / comfort audio / song (English + Telugu)
    voice_memory_triggers = [
        "miss my mother",
        "miss mom",
        "miss amma",
        "mother's voice",
        "amma voice",
        "amma's voice",
        "play voice",
        "voice recording",
        "saved voice",
        "memory",
        "memories",
        "play recording",
        "singing",
        "song",
        "comfort",
        "అమ్మ",
        "వాయిస్",
        "పాట",
        "జ్ఞాపకం",
        "జ్ఞాపకాలు",
    ]
    if any(k in lower for k in voice_memory_triggers):
        query = (
            "mother"
            if any(w in lower for w in ["mother", "mom", "amma", "అమ్మ"])
            else text
        )
        return {
            "intent": "play_memory",
            "spoken_response": f"Playing your saved voice memory for {query}.",
            "extracted": {"search_query": query},
        }

    # 2. Retrieve note / what did I say
    if any(
        k in lower
        for k in [
            "what did i tell",
            "what did i say",
            "remind me what i noted",
            "my note",
            "recall",
        ]
    ):
        cleaned = re.sub(
            r"^(amma,?\s*)?(what did i (tell|say|note|save)\s*(you\s*)?(about\s*)?)",
            "",
            lower,
        ).strip(" ?.")
        return {
            "intent": "retrieve_note",
            "spoken_response": f"Let me check your saved notes for {cleaned or 'recent items'}.",
            "extracted": {"search_query": cleaned or text},
        }

    # 3. Health concern
    if any(
        k in lower
        for k in [
            "pain",
            "hurt",
            "hurting",
            "fever",
            "cough",
            "headache",
            "throat",
            "stomach",
            "dizzy",
            "sick",
            "symptom",
            "nausea",
        ]
    ):
        duration_match = re.search(
            r"(since\s+(?:yesterday|today|morning|night|\d+\s+(?:days?|hours?|weeks?))|for\s+\d+\s+(?:days?|hours?|weeks?))",
            lower,
        )
        duration = duration_match.group(1) if duration_match else "Not specified"
        return {
            "intent": "health_concern",
            "spoken_response": (
                f"I hear that you are experiencing {text}. Please stay hydrated and rest, "
                "and if you notice trouble breathing, chest pain, or worsening symptoms, "
                "seek medical care promptly. Would you like me to save this summary?"
            ),
            "extracted": {
                "complaint": text[:120],
                "symptoms": text,
                "duration": duration,
                "severity": "User-reported",
                "additional_info": "",
                "general_guidance": "Rest, stay hydrated, and monitor how you feel. This is general non-diagnostic information.",
                "warning_signs": "Seek prompt medical care if symptoms worsen sharply, fever persists/rises, or breathing/chest discomfort occurs.",
                "recommended_next_step": "Consult a qualified healthcare professional if symptoms continue or concern you.",
            },
        }

    # 4. Medication schedule
    if any(
        k in lower
        for k in [
            "medicine",
            "medication",
            "tablet",
            "pill",
            "capsule",
            "prescription",
            "doctor prescribed",
            "after breakfast",
            "after lunch",
            "after dinner",
            "before bed",
        ]
    ):
        time_match = re.search(
            r"(\d{1,2}(?::\d{2})?\s*(?:am|pm)|after breakfast|before breakfast|after lunch|after dinner|before sleep|at night|morning|evening)",
            lower,
        )
        schedule_time = time_match.group(1).title() if time_match else "As advised"
        freq = (
            "Daily"
            if any(w in lower for w in ["every day", "daily", "everyday"])
            else "As scheduled"
        )
        med_match = re.search(r"(?:take|for|named|called)\s+([a-zA-Z0-9\-]+)", text)
        med_name = med_match.group(1).title() if med_match else "Prescribed Medicine"
        return {
            "intent": "add_medication",
            "spoken_response": (
                f"I noted {med_name} scheduled for {schedule_time}, {freq.lower()}. "
                "Dosage is marked as not specified unless you confirm your prescription."
            ),
            "extracted": {
                "medicine_name": med_name,
                "dosage": "Not specified",
                "frequency": freq,
                "schedule_time": schedule_time,
                "notes": text,
            },
        }

    # 5. Reminder / task
    if any(
        k in lower
        for k in [
            "remind me",
            "reminder",
            "task",
            "assignment",
            "deadline",
            "appointment",
            "meeting",
            "tomorrow",
            "at ",
        ]
    ):
        due_match = re.search(
            r"((?:today|tomorrow|tonight)(?:\s+at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?)?|\bat\s+\d{1,2}(?::\d{2})?\s*(?:am|pm))",
            lower,
        )
        due_text = due_match.group(1).strip().title() if due_match else "Soon"
        title = re.sub(
            r"^(amma,?\s*)?(remind me\s*(to\s*)?|add a task\s*(to\s*)?|task:\s*)",
            "",
            text,
            flags=re.I,
        ).strip(" .")
        return {
            "intent": "add_reminder_task",
            "spoken_response": f"Got it. I saved '{title or text}' for {due_text}.",
            "extracted": {
                "title": title or text,
                "due_text": due_text,
                "item_type": "reminder" if "remind" in lower else "task",
            },
        }

    # 6. Note
    if any(
        k in lower
        for k in ["note down", "save a note", "make a note", "remember that", "note that"]
    ):
        content = re.sub(
            r"^(amma,?\s*)?(note down|save a note|make a note|remember that|note that)\s*",
            "",
            text,
            flags=re.I,
        ).strip(" .")
        return {
            "intent": "add_note",
            "spoken_response": f"I saved that note for you: {content or text}.",
            "extracted": {
                "title": (content or text)[:40],
                "content": content or text,
                "tag": "Voice Note",
            },
        }

    # 7. General chat
    return {
        "intent": "general_chat",
        "spoken_response": (
            f"I heard you say: {text}. You can ask me to set a medication reminder, "
            "log a health concern, save a note or task, or open your voice memories."
        ),
        "extracted": {"content": text},
    }


async def understand_voice_intent(
    transcript: str, language: str = "en-IN"
) -> Tuple[Dict[str, Any], bool, str | None]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = (
        os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
        or "gemini-3.5-flash-lite"
    )

    if not api_key:
        parsed = _local_fallback_parse(transcript)
        return parsed, False, "GEMINI_API_KEY not set; used local fallback parser."

    url = GEMINI_API_URL_TEMPLATE.format(model=model)
    payload = {
        "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
        "contents": [
            {
                "role": "user",
                "parts": [{"text": f"Language: {language}\nUser speech: {transcript}"}],
            }
        ],
        "generationConfig": {
            "temperature": 0.2,
            "responseMimeType": "application/json",
        },
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(url, params={"key": api_key}, json=payload)
            resp.raise_for_status()
            data = resp.json()

        candidates = data.get("candidates") or []
        raw_text = (
            candidates[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "")
            .strip()
        )
        parsed = json.loads(raw_text)
        if (
            not isinstance(parsed, dict)
            or "intent" not in parsed
            or "spoken_response" not in parsed
        ):
            raise ValueError("Malformed Gemini JSON payload")
        if "extracted" not in parsed or not isinstance(parsed["extracted"], dict):
            parsed["extracted"] = {}
        return parsed, True, None
    except Exception as exc:
        parsed = _local_fallback_parse(transcript)
        return (
            parsed,
            False,
            f"Gemini unavailable ({type(exc).__name__}); used local fallback parser.",
        )