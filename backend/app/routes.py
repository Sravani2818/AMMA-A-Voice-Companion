import base64
import hashlib
import hmac
import json
import os
import random
import secrets
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse

from app.ai_service import understand_voice_intent
from app.db import get_connection
from app.schemas import (
    AuthResponse,
    HealthRecordCreate,
    LoginRequest,
    MedicationCreate,
    MedicationUpdate,
    NoteCreate,
    ReminderTaskCreate,
    ReminderTaskUpdate,
    SignupRequest,
    VoiceIntentRequest,
    VoiceIntentResponse,
)

router = APIRouter(prefix="/api")

ALLOWED_AUDIO_EXTENSIONS = {".webm", ".mp3", ".wav", ".ogg", ".m4a", ".aac"}
MAX_AUDIO_BYTES = 25 * 1024 * 1024  # 25 MB


def _auth_secret() -> bytes:
    configured = (os.getenv("AUTH_SECRET") or os.getenv("GEMINI_API_KEY") or "").strip()
    if configured:
        return configured.encode("utf-8")
    return b"amma-local-prototype-secret-change-in-env"


def _hash_password(password: str, salt_hex: Optional[str] = None) -> tuple[str, str]:
    salt = bytes.fromhex(salt_hex) if salt_hex else secrets.token_bytes(16)
    derived = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 120_000)
    return derived.hex(), salt.hex()


def _verify_password(password: str, expected_hash: str, salt_hex: str) -> bool:
    computed, _ = _hash_password(password, salt_hex)
    return hmac.compare_digest(computed, expected_hash)


def _sign_token(payload: dict) -> str:
    raw = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    b64 = base64.urlsafe_b64encode(raw).decode("ascii")
    sig = hmac.new(_auth_secret(), b64.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{b64}.{sig}"


def _verify_signed_token(token: str) -> Optional[dict]:
    if not token or "." not in token:
        return None
    b64, sig = token.rsplit(".", 1)
    expected_sig = hmac.new(_auth_secret(), b64.encode("ascii"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected_sig):
        return None
    try:
        padded = b64 + "=" * (-len(b64) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8"))
        exp = float(payload.get("exp", 0))
        if exp < time.time():
            return None
        return payload
    except Exception:
        return None


def _create_captcha_challenge() -> dict:
    a = random.randint(2, 9)
    b = random.randint(1, 9)
    op = random.choice(["+", "-"])
    if op == "-" and b > a:
        a, b = b, a
    answer = a + b if op == "+" else a - b
    question = f"{a} {op} {b} = ?"
    token = _sign_token(
        {
            "purpose": "captcha",
            "ans": str(answer),
            "exp": time.time() + 600,
            "nonce": secrets.token_hex(4),
        }
    )
    return {"question": question, "captcha_token": token}


def _validate_captcha(captcha_token: str, captcha_answer: str) -> None:
    payload = _verify_signed_token(captcha_token)
    if not payload or payload.get("purpose") != "captcha":
        raise HTTPException(status_code=400, detail="Captcha expired or invalid. Please refresh captcha.")
    if str(payload.get("ans", "")).strip() != str(captcha_answer or "").strip():
        raise HTTPException(status_code=400, detail="Incorrect captcha answer. Please try again.")


def _issue_session_token(user_id: int, email: str, full_name: str) -> str:
    return _sign_token(
        {
            "purpose": "session",
            "user_id": user_id,
            "email": email,
            "full_name": full_name,
            "exp": time.time() + 86400 * 7,
        }
    )


def get_current_user(authorization: Optional[str] = Header(default=None)) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Authentication required. Please sign in first.")
    token = authorization.split(" ", 1)[1].strip()
    payload = _verify_signed_token(token)
    if not payload or payload.get("purpose") != "session" or not payload.get("user_id"):
        raise HTTPException(status_code=401, detail="Session expired or invalid. Please sign in again.")

    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id, full_name, email, created_at FROM users WHERE id = ?",
            (int(payload["user_id"]),),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=401, detail="User account not found.")
        return dict(row)
    finally:
        conn.close()


@router.get("/auth/captcha")
def get_captcha():
    return _create_captcha_challenge()


@router.post("/auth/signup", response_model=AuthResponse, status_code=201)
def signup(req: SignupRequest):
    _validate_captcha(req.captcha_token, req.captcha_answer)
    clean_name = req.full_name.strip()
    clean_email = req.email.strip().lower()
    if len(clean_name) < 2:
        raise HTTPException(status_code=400, detail="Full name must be at least 2 characters.")
    if "@" not in clean_email or "." not in clean_email.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    pw_hash, pw_salt = _hash_password(req.password)
    conn = get_connection()
    try:
        existing = conn.execute("SELECT id FROM users WHERE email = ?", (clean_email,)).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="An account with this email already exists.")
        cur = conn.execute(
            "INSERT INTO users (full_name, email, password_hash, password_salt) VALUES (?, ?, ?, ?)",
            (clean_name, clean_email, pw_hash, pw_salt),
        )
        conn.commit()
        user_row = conn.execute(
            "SELECT id, full_name, email, created_at FROM users WHERE id = ?",
            (cur.lastrowid,),
        ).fetchone()
        user_dict = dict(user_row)
        token = _issue_session_token(user_dict["id"], user_dict["email"], user_dict["full_name"])
        return AuthResponse(token=token, user=user_dict)
    finally:
        conn.close()


@router.post("/auth/login", response_model=AuthResponse)
def login(req: LoginRequest):
    _validate_captcha(req.captcha_token, req.captcha_answer)
    clean_email = req.email.strip().lower()
    conn = get_connection()
    try:
        user_row = conn.execute(
            "SELECT id, full_name, email, password_hash, password_salt, created_at FROM users WHERE email = ?",
            (clean_email,),
        ).fetchone()
        if not user_row or not _verify_password(
            req.password, user_row["password_hash"], user_row["password_salt"]
        ):
            raise HTTPException(status_code=401, detail="Invalid email or password.")
        user_dict = {
            "id": user_row["id"],
            "full_name": user_row["full_name"],
            "email": user_row["email"],
            "created_at": user_row["created_at"],
        }
        token = _issue_session_token(user_dict["id"], user_dict["email"], user_dict["full_name"])
        return AuthResponse(token=token, user=user_dict)
    finally:
        conn.close()


@router.get("/auth/me")
def get_me(current_user: dict = Depends(get_current_user)):
    return {"user": current_user}


def _get_upload_dir() -> Path:
    path = Path(os.getenv("UPLOAD_DIR", "/app/uploads/audio"))
    path.mkdir(parents=True, exist_ok=True)
    return path


def _row_to_dict(row) -> dict:
    return dict(row) if row is not None else {}


def _build_doctor_summary(
    complaint: str,
    symptoms: str,
    duration: str,
    severity: str,
    additional_info: str,
    general_guidance: str,
    warning_signs: str,
    recommended_next_step: str,
) -> str:
    lines = [
        f"Chief Complaint: {complaint}",
        f"Reported Symptoms: {symptoms}",
        f"Duration: {duration or 'Not specified'}",
        f"Severity: {severity or 'Not specified'}",
    ]
    if additional_info:
        lines.append(f"Additional Context: {additional_info}")
    lines.extend(
        [
            f"General Guidance Provided: {general_guidance}",
            f"Warning Signs to Watch: {warning_signs}",
            f"Recommended Next Step: {recommended_next_step}",
            "Note: Prototype summary for discussion with a clinician; not a medical diagnosis.",
        ]
    )
    return "\n".join(lines)


def _insert_medication(
    user_id: int,
    medicine_name: str,
    dosage: str = "Not specified",
    frequency: str = "Daily",
    schedule_time: str = "As advised",
    notes: str = "",
) -> dict:
    conn = get_connection()
    try:
        cur = conn.execute(
            """
            INSERT INTO medications (user_id, medicine_name, dosage, frequency, schedule_time, notes)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                medicine_name.strip(),
                (dosage or "Not specified").strip(),
                (frequency or "Daily").strip(),
                (schedule_time or "As advised").strip(),
                notes.strip(),
            ),
        )
        conn.commit()
        row = conn.execute(
            "SELECT * FROM medications WHERE id = ? AND user_id = ?",
            (cur.lastrowid, user_id),
        ).fetchone()
        return _row_to_dict(row)
    finally:
        conn.close()


def _insert_health_record(
    user_id: int,
    payload: HealthRecordCreate,
    guidance_override: Optional[dict] = None,
) -> dict:
    g_override = guidance_override or {}
    general_guidance = (
        g_override.get("general_guidance")
        or "Rest, stay hydrated, and monitor symptoms closely. This is general guidance, not a diagnosis."
    )
    warning_signs = (
        g_override.get("warning_signs")
        or "Seek prompt medical attention for severe pain, trouble breathing, chest discomfort, confusion, or high/worsening fever."
    )
    recommended_next_step = (
        g_override.get("recommended_next_step")
        or "Consult a qualified doctor or clinic if symptoms persist or worsen."
    )
    summary = _build_doctor_summary(
        complaint=payload.complaint,
        symptoms=payload.symptoms,
        duration=payload.duration,
        severity=payload.severity,
        additional_info=payload.additional_info,
        general_guidance=general_guidance,
        warning_signs=warning_signs,
        recommended_next_step=recommended_next_step,
    )

    conn = get_connection()
    try:
        cur = conn.execute(
            """
            INSERT INTO health_records (
                user_id, complaint, symptoms, duration, severity, additional_info,
                general_guidance, warning_signs, recommended_next_step, doctor_summary
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                payload.complaint.strip(),
                payload.symptoms.strip(),
                (payload.duration or "Not specified").strip(),
                (payload.severity or "Not specified").strip(),
                payload.additional_info.strip(),
                general_guidance.strip(),
                warning_signs.strip(),
                recommended_next_step.strip(),
                summary,
            ),
        )
        conn.commit()
        row = conn.execute(
            "SELECT * FROM health_records WHERE id = ? AND user_id = ?",
            (cur.lastrowid, user_id),
        ).fetchone()
        return _row_to_dict(row)
    finally:
        conn.close()


def _insert_reminder_task(
    user_id: int,
    title: str,
    due_text: str = "Soon",
    item_type: str = "task",
) -> dict:
    normalized_type = "reminder" if item_type.lower() == "reminder" else "task"
    conn = get_connection()
    try:
        cur = conn.execute(
            """
            INSERT INTO reminders_tasks (user_id, title, due_text, item_type, completed)
            VALUES (?, ?, ?, ?, 0)
            """,
            (user_id, title.strip(), (due_text or "Soon").strip(), normalized_type),
        )
        conn.commit()
        row = conn.execute(
            "SELECT * FROM reminders_tasks WHERE id = ? AND user_id = ?",
            (cur.lastrowid, user_id),
        ).fetchone()
        return _row_to_dict(row)
    finally:
        conn.close()


def _insert_note(
    user_id: int,
    content: str,
    title: str = "Voice Note",
    tag: str = "General",
) -> dict:
    clean_content = content.strip()
    clean_title = (title or clean_content[:40] or "Voice Note").strip()
    clean_tag = (tag or "General").strip()
    conn = get_connection()
    try:
        cur = conn.execute(
            """
            INSERT INTO notes (user_id, title, content, tag)
            VALUES (?, ?, ?, ?)
            """,
            (user_id, clean_title, clean_content, clean_tag),
        )
        conn.commit()
        row = conn.execute(
            "SELECT * FROM notes WHERE id = ? AND user_id = ?",
            (cur.lastrowid, user_id),
        ).fetchone()
        return _row_to_dict(row)
    finally:
        conn.close()


def _search_memories(user_id: int, query: str) -> list[dict]:
    conn = get_connection()
    try:
        q = f"%{query.strip()}%"
        rows = conn.execute(
            """
            SELECT * FROM memories
            WHERE user_id = ? AND (title LIKE ? OR person_or_category LIKE ? OR description LIKE ?)
            ORDER BY created_at DESC, id DESC
            """,
            (user_id, q, q, q),
        ).fetchall()
        return [_row_to_dict(r) for r in rows]
    finally:
        conn.close()


def _search_notes(user_id: int, query: str) -> list[dict]:
    conn = get_connection()
    try:
        if not query.strip():
            rows = conn.execute(
                "SELECT * FROM notes WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 10",
                (user_id,),
            ).fetchall()
            return [_row_to_dict(r) for r in rows]
        q = f"%{query.strip()}%"
        rows = conn.execute(
            """
            SELECT * FROM notes
            WHERE user_id = ? AND (title LIKE ? OR content LIKE ? OR tag LIKE ?)
            ORDER BY created_at DESC, id DESC
            """,
            (user_id, q, q, q),
        ).fetchall()
        return [_row_to_dict(r) for r in rows]
    finally:
        conn.close()


# ---------------- VOICE INTENT ENDPOINT ----------------

@router.post("/voice/intent", response_model=VoiceIntentResponse)
async def handle_voice_intent(
    req: VoiceIntentRequest,
    current_user: dict = Depends(get_current_user),
):
    user_id = int(current_user["id"])
    parsed, used_ai, notice = await understand_voice_intent(req.transcript, req.language)
    intent = parsed.get("intent", "general_chat")
    extracted = parsed.get("extracted") or {}
    spoken_response = parsed.get("spoken_response") or "I heard you."
    created_record = None
    matched_items = []

    if intent == "add_medication":
        med_name = str(extracted.get("medicine_name") or "Prescribed Medicine").strip()
        dosage = str(extracted.get("dosage") or "Not specified").strip()
        frequency = str(extracted.get("frequency") or "Daily").strip()
        schedule_time = str(extracted.get("schedule_time") or "As advised").strip()
        notes = str(extracted.get("notes") or req.transcript).strip()
        created_record = _insert_medication(user_id, med_name, dosage, frequency, schedule_time, notes)

    elif intent == "health_concern":
        complaint = str(extracted.get("complaint") or req.transcript[:120]).strip()
        symptoms = str(extracted.get("symptoms") or req.transcript).strip()
        duration = str(extracted.get("duration") or "Not specified").strip()
        severity = str(extracted.get("severity") or "Not specified").strip()
        additional_info = str(extracted.get("additional_info") or "").strip()
        record_payload = HealthRecordCreate(
            complaint=complaint,
            symptoms=symptoms,
            duration=duration,
            severity=severity,
            additional_info=additional_info,
        )
        created_record = _insert_health_record(user_id, record_payload, guidance_override=extracted)

    elif intent == "add_reminder_task":
        title = str(extracted.get("title") or req.transcript).strip()
        due_text = str(extracted.get("due_text") or "Soon").strip()
        item_type = str(extracted.get("item_type") or "task").strip()
        created_record = _insert_reminder_task(user_id, title, due_text, item_type)

    elif intent == "add_note":
        content = str(extracted.get("content") or req.transcript).strip()
        title = str(extracted.get("title") or content[:40] or "Voice Note").strip()
        tag = str(extracted.get("tag") or "Voice Note").strip()
        created_record = _insert_note(user_id, content, title, tag)

    elif intent == "retrieve_note":
        search_q = str(extracted.get("search_query") or req.transcript).strip()
        matched_items = _search_notes(user_id, search_q)
        if matched_items:
            top = matched_items[0]
            spoken_response = f"I found your note: {top['content']}."
        else:
            spoken_response = "I could not find a saved note matching that yet."

    elif intent == "play_memory":
        search_q = str(extracted.get("search_query") or "mother").strip()
        matched_items = _search_memories(user_id, search_q)
        if not matched_items:
            matched_items = _search_memories(user_id, "")
        if matched_items:
            top = matched_items[0]
            spoken_response = f"Playing your saved memory: {top['title']} ({top['person_or_category']})."
        else:
            spoken_response = "You don't have a saved voice recording for that yet. You can record or upload one in AMMA Memories."

    return VoiceIntentResponse(
        intent=intent,
        spoken_response=spoken_response,
        used_ai=used_ai,
        mode_notice=notice,
        extracted=extracted,
        created_record=created_record,
        matched_items=matched_items,
    )


# ---------------- HEALTH: MEDICATIONS ----------------

@router.get("/health/medications")
def list_medications(current_user: dict = Depends(get_current_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT * FROM medications WHERE user_id = ? ORDER BY id DESC",
            (int(current_user["id"]),),
        ).fetchall()
        return {"medications": [_row_to_dict(r) for r in rows]}
    finally:
        conn.close()


@router.post("/health/medications", status_code=201)
def create_medication(
    payload: MedicationCreate,
    current_user: dict = Depends(get_current_user),
):
    med = _insert_medication(
        user_id=int(current_user["id"]),
        medicine_name=payload.medicine_name,
        dosage=payload.dosage,
        frequency=payload.frequency,
        schedule_time=payload.schedule_time,
        notes=payload.notes,
    )
    return {"medication": med}


@router.patch("/health/medications/{med_id}")
def update_medication(
    med_id: int,
    payload: MedicationUpdate,
    current_user: dict = Depends(get_current_user),
):
    user_id = int(current_user["id"])
    conn = get_connection()
    try:
        existing = conn.execute(
            "SELECT * FROM medications WHERE id = ? AND user_id = ?",
            (med_id, user_id),
        ).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Medication not found")

        taken_today = payload.taken_today if payload.taken_today is not None else existing["taken_today"]
        last_taken_at = existing["last_taken_at"]
        if payload.taken_today is not None:
            last_taken_at = datetime.now(timezone.utc).isoformat() if payload.taken_today else None

        schedule_time = (
            payload.schedule_time.strip()
            if payload.schedule_time is not None
            else existing["schedule_time"]
        )
        frequency = (
            payload.frequency.strip() if payload.frequency is not None else existing["frequency"]
        )
        notes = payload.notes.strip() if payload.notes is not None else existing["notes"]

        conn.execute(
            """
            UPDATE medications
            SET taken_today = ?, last_taken_at = ?, schedule_time = ?, frequency = ?, notes = ?
            WHERE id = ? AND user_id = ?
            """,
            (taken_today, last_taken_at, schedule_time, frequency, notes, med_id, user_id),
        )
        conn.commit()
        updated = conn.execute(
            "SELECT * FROM medications WHERE id = ? AND user_id = ?",
            (med_id, user_id),
        ).fetchone()
        return {"medication": _row_to_dict(updated)}
    finally:
        conn.close()


@router.delete("/health/medications/{med_id}")
def delete_medication(
    med_id: int,
    current_user: dict = Depends(get_current_user),
):
    conn = get_connection()
    try:
        cur = conn.execute(
            "DELETE FROM medications WHERE id = ? AND user_id = ?",
            (med_id, int(current_user["id"])),
        )
        conn.commit()
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Medication not found")
        return {"deleted": True, "id": med_id}
    finally:
        conn.close()


# ---------------- HEALTH: RECORDS & SUMMARIES ----------------

@router.get("/health/records")
def list_health_records(current_user: dict = Depends(get_current_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT * FROM health_records WHERE user_id = ? ORDER BY id DESC",
            (int(current_user["id"]),),
        ).fetchall()
        return {"records": [_row_to_dict(r) for r in rows]}
    finally:
        conn.close()


@router.post("/health/records", status_code=201)
def create_health_record(
    payload: HealthRecordCreate,
    current_user: dict = Depends(get_current_user),
):
    record = _insert_health_record(int(current_user["id"]), payload)
    return {"record": record}


@router.delete("/health/records/{record_id}")
def delete_health_record(
    record_id: int,
    current_user: dict = Depends(get_current_user),
):
    conn = get_connection()
    try:
        cur = conn.execute(
            "DELETE FROM health_records WHERE id = ? AND user_id = ?",
            (record_id, int(current_user["id"])),
        )
        conn.commit()
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Health record not found")
        return {"deleted": True, "id": record_id}
    finally:
        conn.close()


# ---------------- MEMORIES: AUDIO STORAGE & METADATA ----------------

@router.get("/memories")
def list_memories(
    q: str = Query(default=""),
    category: str = Query(default=""),
    current_user: dict = Depends(get_current_user),
):
    conn = get_connection()
    try:
        sql = "SELECT * FROM memories WHERE user_id = ?"
        params = [int(current_user["id"])]
        if q.strip():
            like_q = f"%{q.strip()}%"
            sql += " AND (title LIKE ? OR person_or_category LIKE ? OR description LIKE ?)"
            params.extend([like_q, like_q, like_q])
        if category.strip() and category.strip().lower() != "all":
            sql += " AND lower(person_or_category) = lower(?)"
            params.append(category.strip())
        sql += " ORDER BY id DESC"
        rows = conn.execute(sql, params).fetchall()
        return {"memories": [_row_to_dict(r) for r in rows]}
    finally:
        conn.close()


@router.post("/memories", status_code=201)
async def create_memory(
    title: str = Form(...),
    person_or_category: str = Form(default="General"),
    description: str = Form(default=""),
    audio_file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    clean_title = title.strip()
    if not clean_title:
        raise HTTPException(status_code=400, detail="Title is required")

    ext = Path(audio_file.filename or "recording.webm").suffix.lower() or ".webm"
    if ext not in ALLOWED_AUDIO_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported audio format '{ext}'. Allowed: {', '.join(sorted(ALLOWED_AUDIO_EXTENSIONS))}",
        )

    content_bytes = await audio_file.read()
    if not content_bytes:
        raise HTTPException(status_code=400, detail="Uploaded audio file is empty")
    if len(content_bytes) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=400, detail="Audio file exceeds 25 MB limit")

    upload_dir = _get_upload_dir()
    safe_stored_name = f"{uuid.uuid4().hex}{ext}"
    dest_path = upload_dir / safe_stored_name
    dest_path.write_bytes(content_bytes)

    conn = get_connection()
    try:
        cur = conn.execute(
            """
            INSERT INTO memories (user_id, title, person_or_category, description, file_name, file_path, mime_type)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                int(current_user["id"]),
                clean_title,
                (person_or_category or "General").strip(),
                description.strip(),
                audio_file.filename or safe_stored_name,
                str(dest_path),
                audio_file.content_type or "audio/webm",
            ),
        )
        conn.commit()
        row = conn.execute(
            "SELECT * FROM memories WHERE id = ? AND user_id = ?",
            (cur.lastrowid, int(current_user["id"])),
        ).fetchone()
        return {"memory": _row_to_dict(row)}
    finally:
        conn.close()


def _resolve_user_for_media(
    authorization: Optional[str] = Header(default=None),
    token: Optional[str] = Query(default=None),
) -> dict:
    raw_token = token
    if authorization and authorization.lower().startswith("bearer "):
        raw_token = authorization.split(" ", 1)[1].strip()
    if not raw_token:
        raise HTTPException(status_code=401, detail="Authentication required.")
    payload = _verify_signed_token(raw_token)
    if not payload or payload.get("purpose") != "session" or not payload.get("user_id"):
        raise HTTPException(status_code=401, detail="Invalid or expired session token.")
    return {"id": int(payload["user_id"])}


@router.get("/memories/{memory_id}/audio")
def stream_memory_audio(
    memory_id: int,
    media_user: dict = Depends(_resolve_user_for_media),
):
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT * FROM memories WHERE id = ? AND user_id = ?",
            (memory_id, media_user["id"]),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Memory not found")
        file_path = Path(row["file_path"])
        if not file_path.exists() or not file_path.is_file():
            raise HTTPException(status_code=404, detail="Audio file missing on disk")
        return FileResponse(
            path=str(file_path),
            media_type=row["mime_type"] or "audio/webm",
            filename=row["file_name"],
        )
    finally:
        conn.close()


@router.delete("/memories/{memory_id}")
def delete_memory(
    memory_id: int,
    current_user: dict = Depends(get_current_user),
):
    user_id = int(current_user["id"])
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT * FROM memories WHERE id = ? AND user_id = ?",
            (memory_id, user_id),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Memory not found")
        file_path = Path(row["file_path"])
        conn.execute("DELETE FROM memories WHERE id = ? AND user_id = ?", (memory_id, user_id))
        conn.commit()
        if file_path.exists() and file_path.is_file():
            file_path.unlink()
        return {"deleted": True, "id": memory_id}
    finally:
        conn.close()


# ---------------- EVERYDAY: REMINDERS/TASKS & NOTES ----------------

@router.get("/everyday/items")
def list_everyday_items(current_user: dict = Depends(get_current_user)):
    conn = get_connection()
    try:
        rows = conn.execute(
            "SELECT * FROM reminders_tasks WHERE user_id = ? ORDER BY completed ASC, id DESC",
            (int(current_user["id"]),),
        ).fetchall()
        return {"items": [_row_to_dict(r) for r in rows]}
    finally:
        conn.close()


@router.post("/everyday/items", status_code=201)
def create_everyday_item(
    payload: ReminderTaskCreate,
    current_user: dict = Depends(get_current_user),
):
    item = _insert_reminder_task(
        user_id=int(current_user["id"]),
        title=payload.title,
        due_text=payload.due_text,
        item_type=payload.item_type,
    )
    return {"item": item}


@router.patch("/everyday/items/{item_id}")
def update_everyday_item(
    item_id: int,
    payload: ReminderTaskUpdate,
    current_user: dict = Depends(get_current_user),
):
    user_id = int(current_user["id"])
    conn = get_connection()
    try:
        existing = conn.execute(
            "SELECT * FROM reminders_tasks WHERE id = ? AND user_id = ?",
            (item_id, user_id),
        ).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Item not found")
        completed_val = 1 if payload.completed else 0
        conn.execute(
            "UPDATE reminders_tasks SET completed = ? WHERE id = ? AND user_id = ?",
            (completed_val, item_id, user_id),
        )
        conn.commit()
        updated = conn.execute(
            "SELECT * FROM reminders_tasks WHERE id = ? AND user_id = ?",
            (item_id, user_id),
        ).fetchone()
        return {"item": _row_to_dict(updated)}
    finally:
        conn.close()


@router.delete("/everyday/items/{item_id}")
def delete_everyday_item(
    item_id: int,
    current_user: dict = Depends(get_current_user),
):
    conn = get_connection()
    try:
        cur = conn.execute(
            "DELETE FROM reminders_tasks WHERE id = ? AND user_id = ?",
            (item_id, int(current_user["id"])),
        )
        conn.commit()
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Item not found")
        return {"deleted": True, "id": item_id}
    finally:
        conn.close()


@router.get("/everyday/notes")
def list_everyday_notes(
    q: str = Query(default=""),
    current_user: dict = Depends(get_current_user),
):
    return {"notes": _search_notes(int(current_user["id"]), q)}


@router.post("/everyday/notes", status_code=201)
def create_everyday_note(
    payload: NoteCreate,
    current_user: dict = Depends(get_current_user),
):
    note = _insert_note(
        user_id=int(current_user["id"]),
        content=payload.content,
        title=payload.title,
        tag=payload.tag,
    )
    return {"note": note}


@router.delete("/everyday/notes/{note_id}")
def delete_everyday_note(
    note_id: int,
    current_user: dict = Depends(get_current_user),
):
    conn = get_connection()
    try:
        cur = conn.execute(
            "DELETE FROM notes WHERE id = ? AND user_id = ?",
            (note_id, int(current_user["id"])),
        )
        conn.commit()
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Note not found")
        return {"deleted": True, "id": note_id}
    finally:
        conn.close()