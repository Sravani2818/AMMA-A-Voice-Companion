# AMMA — A Voice Companion

*A voice that remembers. A heart that understands.*

AMMA is a voice-first companion built for Indian users (supporting English and Telugu speech/UI modes), combining spoken reminders and everyday tasks, comforting personal and family voice memories, and medication/health tracking with clear safety guardrails.

## Key Modules & Features

* **Authenticated Workspace + Captcha**: Sign Up / Sign In flow with captcha verification and per-user data isolation (`<Full Name> HOME`).
* **Voice-First Intent Routing**: Browser speech recognition + typed command input with spoken replies (`SpeechSynthesis`), automatic tab switching, and instant voice memory audio playback.
* **AMMA Health**: Track daily medications (marking doses taken) and save structured symptom summaries with general guidance and warning signs—scoped as a prototype assistant rather than a medical diagnosis.
* **AMMA Memories**: Record audio from the mic or upload audio files tagged by category (`Mother`, `Father`, `Family`, `Singing`, `Motivation`, `General`), search/filter recordings, and play them back on demand or by voice.
* **AMMA Everyday**: Manage daily reminders/tasks with completion toggles and save/search personal notes.

## Tech Stack

* **Frontend**: React, Vite, Tailwind CSS, Web Speech API (`SpeechRecognition` & `speechSynthesis`), `MediaRecorder`
* **Backend**: FastAPI (Python), SQLite / local persistence, JWT auth, Gemini API integration with local fallback handling
* **Containerization**: Docker & Docker Compose

## Run with Docker Compose

1. Clone the repository:

```bash
git clone [https://github.com/Sravani2818/AMMA-A-Voice-Companion.git](https://github.com/Sravani2818/AMMA-A-Voice-Companion.git)
cd AMMA-A-Voice-Companion