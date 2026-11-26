# Smart Campus Availability Contract — Vanilla JS

A standalone single-page implementation of the Smart Campus room availability
contract in plain HTML, CSS, and JavaScript. No backend, no build step, no
framework, no dependencies. Open the HTML files directly in a browser.

## Files

| File              | Layer        | Role                                                      |
| ----------------- | ------------ | --------------------------------------------------------- |
| `validation.js`   | Pure logic   | Reason codes, duration + start-future validators, messages |
| `availability.js` | Pure logic   | Fixed bookings (frozen), overlap check, `checkAvailability` |
| `ui.js`           | Display only | Form reading, result rendering via `textContent`         |
| `index.html`      | UI page      | The room checker form                                    |
| `tests.html`      | Test page    | 8 cases (T1–T8), manual run button                       |

The three layers are separated: `validation.js` and `availability.js` contain
only pure deterministic functions with no DOM access; `ui.js` contains only
display logic and calls into the other two. There is no circular dependency.

## The contract

- **Inputs:** start date (`YYYY-MM-DD`), start time (`HH:MM`), duration in
  minutes, "room blocked" checkbox.
- **Fixed bookings (fictional, never modified):**
  - B1: 2026-12-10 10:00–11:00
  - B2: 2026-12-10 14:00–15:30
- **Output:** `{ available: boolean, reasonCode: string, message: string }`.
- **Reason codes:** `AVAILABLE`, `INVALID_DURATION`, `INVALID_START_PAST`,
  `ROOM_BLOCKED`, `OVERLAP`.
- **Check order:** duration → start-in-future → blocked → overlap.
- **Overlap rule:** `bookingStart < newEnd AND bookingEnd > newStart` (touching
  endpoints are not overlaps).

## Acceptance criteria (all six preserved)

1. **AC1** — Duration must be a number > 0 and ≤ 120.
2. **AC2** — Start must be in the future (strictly greater than "now").
3. **AC3** — Blocked room returns `ROOM_BLOCKED`.
4. **AC4** — Overlap uses strict inequalities on both ends; adjacent intervals
   are available.
5. **AC5** — Checking does not mutate the bookings array. The array and each
   booking are `Object.freeze`-d; `getBookings()` returns a fresh copy.
6. **AC6** — Invalid input produces an understandable message via `messageFor`.

## Running the app

Open `index.html` in any modern browser. Pick a date, time, duration, and
optionally check "Room is blocked", then click "Check availability".

## Running the tests

Open `tests.html` in any modern browser and click "Run tests". The tests do
**not** auto-run; you trigger them so you can inspect results. The page shows a
table (ID, description, inputs, expected, actual, status) plus a raw log.

### Test cases

| ID  | Description                                              | Expected            |
| --- | ------------------------------------------------------- | ------------------- |
| T1  | Valid free slot 11:00–12:00, 60 min, not blocked        | AVAILABLE           |
| T2  | Overlap with B1 (10:30–11:30 vs 10:00–11:00)            | OVERLAP             |
| T3  | Room blocked (valid time, blocked=true)                 | ROOM_BLOCKED        |
| T4  | Duration 0                                               | INVALID_DURATION    |
| T5  | Duration 121 (> 120)                                     | INVALID_DURATION    |
| T6  | Past start (2026-12-08 10:00, before fixed "now")       | INVALID_START_PAST  |
| T7  | Adjacent interval 11:00–12:00 is Available (touches B1) | AVAILABLE           |
| T8  | Bookings array unchanged after checks (AC5)             | UNCHANGED           |

The tests use a fixed "now" of 2026-12-09 12:00 UTC so that any 2026-12-10
start is deterministically in the future.

## Limitations

- **No timezone handling.** All times are interpreted as UTC via `Date.UTC`.
  The live UI uses `Date.now()` (local + UTC mix), which can cause edge cases
  near midnight in non-UTC timezones. The tests avoid this by using fixed UTC
  values throughout.
- **No persistence.** Bookings are hard-coded and frozen in `availability.js`.
  There is no database, no localStorage, and no session state. A page reload
  resets everything.
- **Date input is free-form.** The `<input type="date">` and `<input type="time">`
  controls in modern browsers constrain input format, but `checkAvailability`
  does not deeply validate calendar correctness (e.g. February 30). Malformed
  dates fall through to `INVALID_START_PAST`.
- **No accessibility deep-audit.** Basic `aria-live` is set on the result
  region, but full keyboard navigation and screen-reader labeling have not been
  formally audited.
- **Test page is manual.** `tests.html` does not run automatically on load and
  does not integrate with any CI runner. It is a human-triggered checklist page.
- **`Object.freeze` is shallow.** Each booking object is frozen, which is
  sufficient here because booking fields are primitives. If bookings were
  nested objects, a deep freeze would be needed.
- **No CSRF / XSS surface by construction.** The page never uses `innerHTML`;
  all output is `textContent`. There is no server, no form POST, and no
  user-generated content stored or reflected back.
