# Amma Voice And Memory

Redesign ONLY the frontend UI of AMMA ("A voice that remembers. A heart that understands.") into a warm, modern, calm, high-craft interface for Indian users (supporting English and Telugu speech/UI modes). Keep the backend API endpoints, request/response fields, JWT auth flow, and environment variable handling (VITE_API_BASE_URL) compatible with the existing FastAPI backend.

Include these exact experiences cleanly and responsively across desktop and mobile:

1. Sign Up / Sign In screen with captcha verification and per-user workspace (<Full Name> HOME).

2. Prominent Voice Companion hero/bar with browser speech recognition (SpeechRecognition), spoken replies (speechSynthesis), typed command input, language toggle (English / Telugu), automatic tab navigation, and instant voice memory playback.

3. Three clear module views:

   - AMMA Health: daily medication list with taken/un-taken toggles + structured symptom logger showing general guidance and warning signs (with a clear prototype/non-diagnostic note).

   - AMMA Memories: mic recorder (MediaRecorder) + audio file upload with category tags (Mother, Father, Family, Singing, Motivation, General), search/filter, and audio playback.

   - AMMA Everyday: daily reminders/tasks with completion toggles + searchable personal notes.

Design direction: warm ivory/sand and deep plum/terracotta or soft slate-indigo palette, crisp cards, generous spacing, subtle voice-wave visual feedback when listening/speaking, and clean typography. Do not hardcode any API keys or secrets.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/7ef3759e-bcc6-4fe8-9877-2643edd6e012).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
