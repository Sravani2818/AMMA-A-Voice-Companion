import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db import init_db
from app.routes import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="AMMA API", version="0.3.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.get("/api/health")
def health_check():
    gemini_configured = bool(os.getenv("GEMINI_API_KEY", "").strip())
    sarvam_configured = bool(os.getenv("SARVAM_API_KEY", "").strip())
    return {
        "status": "ok",
        "service": "AMMA Backend",
        "features": {
            "gemini_ai_configured": gemini_configured,
            "sarvam_voice_configured": sarvam_configured,
            "fallback_mode_active": not gemini_configured,
        },
        "notices": []
        if gemini_configured
        else [
            "GEMINI_API_KEY is not set. Running with local fallback intent parsing; AI-powered responses are unavailable until configured."
        ],
    }