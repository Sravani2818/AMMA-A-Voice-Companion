# AMMA frontend redesign

## What will change

- Replace the template home screen with AMMA’s sign-in/sign-up and authenticated workspace.
- Build the voice companion with English (India)/Telugu modes, browser speech input/output, typed commands, intent-based navigation, and instant memory playback.
- Redesign Health, Memories, and Everyday views for medication tracking, symptom summaries, audio recording/upload/search/playback, reminders, tasks, and notes.
- Apply a warm ivory-and-sand palette with plum and terracotta accents, responsive navigation, and subtle voice-wave feedback.

## API compatibility

- Keep FastAPI endpoints, methods, request and response fields, bearer JWT handling, captcha exchange, audio multipart field, and `VITE_API_BASE_URL` unchanged.
- Leave the FastAPI backend, its data, and its environment secrets untouched.

## Technical details

- Use a small typed API module for the existing `/api` calls and render the experience in the TanStack `/` route.
- Define shared visual tokens in `src/styles.css`; add unique page metadata on the index route.
- Add focused API-contract coverage and verify the UI at desktop and mobile sizes using mocked responses; live backend verification depends on `VITE_API_BASE_URL`.