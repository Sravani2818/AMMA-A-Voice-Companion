# AMMA Safety module

## What will change

- Add a fourth AMMA Safety view with elderly-friendly, zero-typing voice and large tap controls in English and Telugu.
- Add destination lookup through OpenStreetMap Nominatim, confirmation, Auto/Bike selection, fare and distance estimates, recent trips, and Rapido/Uber/Ola handoff links.
- Add family trip sharing with optional live location, plus an editable emergency contact and one-tap call/location alert.
- Keep the existing FastAPI API client and auth flow unchanged; store only emergency contact details locally.

## Technical details

- Keep the `/` route as the app screen; isolate safety UI and safe-trip/location helpers from the existing typed FastAPI client.
- Route existing voice commands into Safety, preserve English/Telugu behavior, and use safe browser fallbacks when location or sharing is unavailable.
- Validate with targeted tests, mocked browser flows, responsive preview checks, and project build diagnostics.