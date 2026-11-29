from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class SignupRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=180)
    password: str = Field(..., min_length=6, max_length=128)
    captcha_answer: str = Field(..., min_length=1, max_length=20)
    captcha_token: str = Field(..., min_length=10)


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=180)
    password: str = Field(..., min_length=1, max_length=128)
    captcha_answer: str = Field(..., min_length=1, max_length=20)
    captcha_token: str = Field(..., min_length=10)


class AuthResponse(BaseModel):
    token: str
    user: Dict[str, Any]


class VoiceIntentRequest(BaseModel):
    transcript: str = Field(..., min_length=1)
    language: str = Field(default="en-IN")


class VoiceIntentResponse(BaseModel):
    intent: str
    spoken_response: str
    used_ai: bool
    mode_notice: Optional[str] = None
    extracted: Dict[str, Any] = Field(default_factory=dict)
    created_record: Optional[Dict[str, Any]] = None
    matched_items: List[Dict[str, Any]] = Field(default_factory=list)


class MedicationCreate(BaseModel):
    medicine_name: str = Field(..., min_length=1)
    dosage: str = Field(default="Not specified")
    frequency: str = Field(default="Daily")
    schedule_time: str = Field(default="As advised")
    notes: str = Field(default="")


class MedicationUpdate(BaseModel):
    taken_today: Optional[int] = None
    schedule_time: Optional[str] = None
    frequency: Optional[str] = None
    notes: Optional[str] = None


class HealthRecordCreate(BaseModel):
    complaint: str = Field(..., min_length=1)
    symptoms: str = Field(..., min_length=1)
    duration: str = Field(default="Not specified")
    severity: str = Field(default="Not specified")
    additional_info: str = Field(default="")


class ReminderTaskCreate(BaseModel):
    title: str = Field(..., min_length=1)
    due_text: str = Field(default="Soon")
    item_type: str = Field(default="task")


class ReminderTaskUpdate(BaseModel):
    completed: int


class NoteCreate(BaseModel):
    title: str = Field(default="Voice Note")
    content: str = Field(..., min_length=1)
    tag: str = Field(default="General")