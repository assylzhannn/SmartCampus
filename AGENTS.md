## Project
Smart Campus room availability checker; one room, fictional data.
Stack: Vite + React + TypeScript, Tailwind CSS, Vitest.

## Constraints
Preserve AC1–AC6; no backend, login or booking creation.
- AC1: reject start >= end and past requests.
- AC2: reject durations longer than 120 minutes.
- AC3: reject a blocked room.
- AC4: reject overlaps; allow bookings touching only at endpoints.
- AC5–AC6: do not mutate booking data; retain clear desktop/mobile feedback.

## Engineering rules
- Prefer pure functions and minimal changes; use at most 2 justified patterns.
- Avoid Singleton, Factory or unnecessary class hierarchies without a concrete need.
- Do not mutate booking fixtures; keep responsive UI feedback.
- Keep the existing UI and function inputs/outputs.

## Commands
- Install: `npm install`
- Dev server: `npm run dev`
- Tests: `npm test` (runs `vitest run`)
- Type check: `npm run typecheck`
- Lint: `npm run lint`
- Build: `npm run build`

## Forbidden scope changes
- No backend, database, login or saved booking creation.
- Do not use or add Supabase code (`@supabase/supabase-js` is installed but out of scope).
- No new dependencies, no new features, no UI redesign.
- Do not weaken or delete existing test assertions.

## Verification
Run `npm test` and `npm run typecheck`; add focused regression tests.
Report changed files, rationale and test evidence (command, output, pass/fail count).
+## Purpose
+Interactive prototype of a smart-campus room availability checker. One room at
+a time, fictional data, no persisted bookings. Stack: Vite + React + TypeScript,
+Tailwind CSS, Vitest. Audience: campus users; aspirational production UI.
+
+## Architecture
+- Entry point: `src/main.tsx` mounts `<App />` (`src/App.tsx`) into `#root`
+  (`index.html`).
+- Main view: `src/components/RoomChecker.tsx` composes filters, availability
+  form, result card, AI-explanation panel, timeline, existing bookings.
+- Modules in `src/lib/`:
+  - `booking.ts` — rule engine: `overlaps`, `validateRequest`, `canBook`.
+  - `roomAvailability.ts` — `toBookings`, `evaluateRoomRequest`,
+    `checkRoomAvailability` (domain → UI bridge).
+  - `explainAvailability.ts` — mock LLM adapter + validators.
+  - `filtering.ts` — `filterRooms` (attendees + equipment).
+  - `time.ts` — `currentSystemTime`, `formatTime`, `parseTimeToMinutes`.
+  - `types.ts`, `src/types/room.ts` — shared types.
+- Data: `src/data/rooms.ts` (fictional fixtures), `equipmentLabels.ts`.
+- Alias: `@/` → `src/` (see `vite.config.ts`, `tsconfig.app.json`).
+
+## Setup
+1. Node 18+.
+2. `npm install`.
+3. `npm run dev` for the local dev server.
+
+## Safe commands
+- Install: `npm install`
- Dev: `npm run dev`
+- Test: `npm test` (runs `vitest run`)
+- Lint: `npm run lint` (`eslint .`)
+- Typecheck: `npm run typecheck` (`tsc --noEmit -p tsconfig.app.json`)
+- Build: `npm run build` (`vite build`)
+
+## Coding conventions
+- Pure functions preferred; minimal, surgical diffs (touch only requested
+  files unless explicitly authorized).
+- No Singleton/Factory/class hierarchies without a concrete need.
+- Import project modules via `@/` alias; icons from `lucide-react`.
+- Do not mutate booking fixtures; keep responsive desktop/mobile feedback.
+- Preserve existing UI and function inputs/outputs.
+- Default to no comments; explain the WHY only when non-obvious.
+
+## Test expectations
+- `npm test` must pass; `npm run typecheck` must pass before reporting done.
+- Do not weaken or delete existing test assertions.
+- Add focused regression tests for any rule-engine or validator change.
+- Report changed files, rationale, and test evidence (command + pass/fail count).
+
+## Acceptance criteria (must stay true)
+- AC1: reject `start >= end` and past requests (`start > now`).
+- AC2: reject durations longer than 120 minutes.
+- AC3: reject a blocked room.
+- AC4: reject overlaps; bookings touching only at endpoints are allowed.
+- AC5: never mutate shared `bookings` data; retain clear desktop/mobile feedback.
+
+## Forbidden actions
+- No secrets or real personal data in code, fixtures, or commits.
+- No production deployment or `git push` without explicit approval.
+- No destructive commands (`rm -rf`, `git push --force`, branch deletion).
+- No new or upgraded dependencies without approval.
+- No unrelated refactoring; keep diffs scoped to the request.
+- No backend, database, login, or saved-booking creation (Bolt Database is installed
+  but out of scope; do not add Bolt Database code).
+
+## Review gate
+A human reviews and approves every diff before merge. Do not self-merge.