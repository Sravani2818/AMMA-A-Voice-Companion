# AMMA — A Voice Companion

*A voice that remembers. A heart that understands.*

## The Problem

Many people in India—including busy students, working individuals, and elderly family members living apart or managing daily routines—struggle to stay consistent with everyday tasks, remember prescribed medications on time, and find emotional comfort when feeling lonely or homesick. Typing into complex forms or navigating dense menus often gets in the way when someone simply wants to speak naturally in English or Telugu.

## The Solution

**AMMA** is a voice-first personal companion built around natural speech and everyday care. Users can speak or type commands, hear spoken responses, switch seamlessly between core workflows, and keep their personal data organized inside an authenticated workspace (`<Full Name> HOME`) with captcha verification.

## Core Modules

* **Voice Intent Companion**: Listens via browser speech recognition (or accepts typed text), routes intents, speaks replies back (`SpeechSynthesis`), and triggers module actions automatically.
* **AMMA Health**: Helps track daily medications with taken/un-taken toggles and records structured symptom summaries with general guidance and warning signs—explicitly scoped as a prototype support assistant rather than a medical diagnosis.
* **AMMA Memories**: Lets users record audio directly from their microphone or upload audio files across categories (`Mother`, `Father`, `Family`, `Singing`, `Motivation`, `General`), search/filter recordings, and play comforting voices or songs immediately.
* **AMMA Everyday**: Organizes daily reminders and tasks with completion tracking alongside searchable personal notes.

## Tech Stack & Architecture

* **Frontend**: React, Vite, Tailwind CSS, Web Speech API (`SpeechRecognition` & `speechSynthesis`), and `MediaRecorder` in a responsive mobile-and-desktop layout.
* **Backend**: FastAPI (Python) with JWT authentication, local persistence, and Gemini integration with fallback handling.
* **Deployment**: Containerized with Docker and Docker Compose (`docker-compose.yml`), configured via `.env.example`.

## Run with Docker Compose

1. Clone the repository:

```bash
git clone [https://github.com/Sravani2818/AMMA-A-Voice-Companion.git](https://github.com/Sravani2818/AMMA-A-Voice-Companion.git)
cd AMMA-A-Voice-Companion
