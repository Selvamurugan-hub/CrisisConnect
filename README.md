# CrisisConnect
**When Networks Fail, Help Must Continue.**

Offline-first disaster reporting and coordination web app built for the Google #BuildHybridAI 2026 hackathon,
using Firebase AI Logic hybrid inference (on-device Gemini Nano in Chrome, cloud Gemini as an opt-in fallback).

## Features
- Email/password registration and login; roles: citizen (default), volunteer, coordinator, administrator
- Report Emergency: validated form, saved to IndexedDB first, synced to Firestore when online
- AI suggestion (category, priority, summary) with a badge showing the real inference path (on-device vs cloud); always labelled "not a verified rescue decision"
- My Reports with search, filter, Pending Sync / Submitted / Sync failed states, manual "Sync now"
- Resources, Volunteers, Community Updates (Firestore-backed; coordinator-managed)
- Coordinator page: load all reports, change report status, cloud regional summary (cloud AI)
- Emergency map (Leaflet + OpenStreetMap) with filters; all map/dashboard sample data is labelled DEMO DATA
- English / Tamil switching (sidebar and main labels only), online/offline detection, responsive layout

## Technology stack
React 18, Vite 5, TypeScript, Tailwind CSS 3, Framer Motion, Lucide, React Router 6, Leaflet, idb (IndexedDB),
Firebase (Auth, Firestore, App Check, AI Logic via `firebase/ai`).

## Project layout
`src/services/` firebase.ts, hybridAI.ts, store.ts | `src/offline/db.ts` IndexedDB | `src/sync/sync.ts` sync queue |
`src/pages/` all screens | `src/components/` Layout, EmergencyMap | `src/data/demo.ts` demo data | `firestore.rules`, `firebase.json`

## Requirements (Windows)
Node.js 20 LTS or newer (includes npm), Google Chrome (desktop) for on-device AI. Optional: Firebase CLI (`npm i -g firebase-tools`).

## Setup
1. Extract the ZIP, open PowerShell in the `CrisisConnect` folder.
2. `npm install`
3. `Copy-Item .env.example .env`, then edit `.env` with your Firebase web app values.
4. Firebase console: create a project, add a Web app; enable Authentication > Email/Password; create a Firestore database;
   open **Firebase AI Logic** and enable it with the **Gemini Developer API** provider.
5. Deploy rules: `firebase login`, `firebase use --add` (pick your project), `firebase deploy --only firestore:rules`.
6. Optional App Check: register a reCAPTCHA v3 site key, put it in `.env`; for local dev add a debug token in the console and in `VITE_APPCHECK_DEBUG_TOKEN`. Only enforce App Check in the console after confirming the app works.
7. Roles: new users are `citizen`. To make a coordinator, edit the `role` field of `users/<uid>` in the Firestore console, then reload the app.

## Hybrid AI configuration
- `classifyReport` uses `ONLY_ON_DEVICE` by default, so report text stays on the device. If on-device AI is unavailable it fails with a visible message and the report can still be saved.
- Settings > "Allow cloud AI fallback" switches to `PREFER_ON_DEVICE`, which may send text to Gemini via Firebase.
- `summarizeRegion` (coordinators) is `ONLY_IN_CLOUD`.
- The result badge reads `inferenceSource` from the SDK response (JS SDK 12.5.0+).
- Chrome on-device model: desktop Chrome only, with the Prompt API / Gemini Nano available. Check `chrome://on-device-internals` and Chrome's documentation for current hardware requirements and any flags needed. The model downloads on first use, triggered by a button click, and can be large.

## Offline functionality
Reports are stored in IndexedDB (not localStorage) with state Pending Sync. A report is shown as Submitted only after Firestore confirms the write. Sync runs when the browser goes online, every 30 seconds, and via "Sync now". The Firestore document ID equals the report's client UUID, preventing duplicates. Resources, Volunteers, Updates and the Coordinator page need internet. Map tiles need internet.

## Development commands
`npm run dev` (http://localhost:5173) | `npm run typecheck` | `npm run build` | `npm run preview`

## Production build and deployment
Create `.env` first: Vite bakes the values in at build time. **Without them, the build contains only a "Firebase is not configured" screen.**
`npm run build`, then `firebase init hosting` (public directory `dist`, single-page app: yes; `firebase.json` is already provided) and `firebase deploy`.

## Known limitations / not tested
- Not yet verified end-to-end against a live Firebase project: auth, Firestore reads/writes, security rules, sync, AI inference source (written and type-checked only).
- No photo upload, no PWA/service worker, no volunteer-to-report assignment, no duplicate-report detection.
- Tamil translation covers only the sidebar and main labels.
- Some Firestore queries may ask you to create an index (the error message contains a link).
- Hero banner is a gradient, not a rescue photo. Sample data is not real.
- Bundle exceeds 500 kB (warning only).

## License
Apache License 2.0 (see LICENSE).
