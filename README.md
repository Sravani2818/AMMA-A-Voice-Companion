# 🎙️ AMMA — A Voice Companion
> *"A voice that remembers. A heart that understands."*

**AMMA** is a voice-first personal companion built for natural everyday care in **English and Telugu**. Designed for students, working individuals, and elderly family members living apart or managing daily routines, AMMA lets users speak naturally, hear spoken responses, play comforting voice memories, stay on top of medications and tasks, and access safety support—all inside a personal workspace (`<Full Name> HOME`) protected by authentication and captcha verification.

---

## 💡 The Problem
Many people in India—including busy students, working professionals, and elderly family members—struggle to stay consistent with daily routines, remember prescribed medications on time, and find emotional comfort when feeling lonely or homesick. Navigating complex forms or dense menus often gets in the way when someone simply wants to speak and be understood in English or Telugu.

## ✨ The Solution
**AMMA** puts natural voice interaction at the center of daily support. Users can speak commands (or type when needed), listen to spoken replies, automatically jump into relevant workflows, and keep their health logs, voice memories, routines, and safety tools organized in one calm, responsive workspace.

---

## 🧩 Core Modules

- 🗣️ **Voice Intent Companion:** Listens via browser speech recognition (or accepts typed text), classifies intents across English and Telugu commands, speaks responses aloud (`speechSynthesis`), and automatically triggers the right workflow or audio playback.
- 🩺 **AMMA Health:** Helps track daily medications with taken/un-taken toggles and logs structured symptom notes with general wellness guidance and warning signs *(scoped as a prototype support assistant rather than a medical diagnosis)*.
- 🎵 **AMMA Memories:** Lets users record directly from their microphone or upload audio files across categories (**Mother**, **Father**, **Family**, **Singing**, **Motivation**, **General**), search and filter recordings, and play comforting voices or songs immediately.
- 🔔 **AMMA Everyday:** Organizes daily reminders and tasks with completion tracking alongside searchable personal notes for quick recall.
- 🛡️ **AMMA Safety:** Provides rapid voice-triggered safety support—including SOS/family-reach focus and destination/journey guidance—so help and reassurance are immediately accessible when needed.

---

## 🛠️ Tech Stack & Architecture

- **Frontend:** React, Vite, Tailwind CSS, Web Speech API (`SpeechRecognition` & `speechSynthesis`), and `MediaRecorder` in a responsive mobile-and-desktop layout.
- **Backend:** FastAPI (Python) with JWT authentication, local persistence, and Gemini integration with fallback handling.
- **Deployment:** Containerized with Docker and Docker Compose (`docker-compose.yml`), configured via `.env.example` without hardcoding secret keys.

---

## 🚀 Run with Docker Compose

1. **Clone the repository and enter the project folder:**
   ```bash
   git clone [https://github.com/Sravani2818/AMMA-A-Voice-Companion.git](https://github.com/Sravani2818/AMMA-A-Voice-Companion.git)
   cd AMMA-A-Voice-Companion
