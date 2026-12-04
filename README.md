# Smart Campus Room Checker

An interactive prototype that checks whether a campus room is available for a
requested time slot. One room is evaluated at a time against a set of booking
rules; no bookings are persisted and no account is required.

## What it does

- Browse a list of fictional campus rooms filtered by attendee count and equipment.
- Pick a room and enter a candidate start/end time (and an adjustable "current time").
- See an authoritative **Available / Unavailable** result with the specific rule
  reasons (past start, invalid interval, too long, blocked, overlap).
- Request a short, advisory **AI explanation** of the result. The explanation is
  generated deterministically from the rule engine output; it never overrides the
  booking decision and never calls a network service.
- View a timeline of the room's existing bookings alongside the candidate slot.

## Stack

- Vite + React + TypeScript
- Tailwind CSS
- Vitest (unit tests, co-located with source)
- lucide-react (icons)

## Setup

Requirements: Node.js 18 or newer.

```bash
npm install      # install dependencies (use npm ci for a reproducible install)
npm run dev      # start the local dev server
```

## Scripts

| Command              | Purpose                                  |
| -------------------- | ---------------------------------------- |
| `npm install`        | Install dependencies                     |
| `npm ci`             | Install from the lockfile (reproducible) |
| `npm run dev`        | Start the Vite dev server                |
| `npm test`           | Run the Vitest test suite once           |
| `npm run lint`       | Run ESLint over the project              |
| `npm run typecheck`  | Type-check with `tsc --noEmit`           |
| `npm run build`      | Produce a production build in `dist/`    |
| `npm run preview`    | Preview the production build locally     |

## Running the test suite

```bash
npm test
```

This runs `vitest run`, which executes every `*.test.ts` file co-located under
`src/lib/`. The suite covers the booking rule engine (acceptance criteria
AC1-AC5), the explanation adapter, room availability, and filtering.

For a full pre-submit check, run:

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

## Project layout

```
src/
  components/    UI components (RoomChecker, ResultCard, ExplanationPanel, ...)
  data/          Fictional room fixtures and equipment labels
  lib/           Domain logic: booking rules, availability, filtering, time, tests
  types/         Shared type definitions
  App.tsx        Root component
  main.tsx       Entry point
```

Imports use the `@/` path alias, which maps to `src/` (configured in
`vite.config.ts` and `tsconfig.app.json`).

## Constraints

This prototype has no backend, no database, and no login. Room data is fictional
and lives in `src/data/rooms.ts`. Bookings are never saved. See `AGENTS.md` for
the full set of engineering rules and prohibited actions, and `FEATURE.md` for
the explain-availability feature specification.

## Baseline commit :
git add .
git commit -m "chore: add README and baseline for practice 13"
git push origin main
git rev-parse -- 33a7daaae796846f8768c020df6b630956c391ff
