# AMMA — A Voice Companion

*A voice that remembers. A heart that understands.*

AMMA is a voice-first companion built for Indian users, bringing together spoken reminders and everyday tasks, comforting personal and family voice memories, and medication/health tracking with clear safety guardrails.

## Run with Docker Compose

1. Clone the repository:
   git clone https://github.com/Sravani2818/AMMA-A-Voice-Companion.git
   cd AMMA-A-Voice-Companion

2. Create your environment file from the example template:
   cp .env.example .env
   (Add your own GEMINI_API_KEY and JWT_SECRET locally; never commit .env.)

3. Start the application:
   docker compose up -d --build