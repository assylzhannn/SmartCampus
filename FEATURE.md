# Feature: Explain availability

## User story

As a campus user checking a room, I want a short plain-language explanation of *why* a room is
available or unavailable, so I can understand the decision without reading the raw rule list.
The explanation is generated text only; it never overrides or alters the deterministic booking
result produced by the rule engine.

## Input / output contract

**Input** — the same values the rule engine already consumes, plus an optional
`explanation` request field:

```ts
interface ExplainInput {
  roomName: string;
  start: number;      // minutes from 00:00 (0–1440)
  end: number;        // minutes from 00:00 (0–1440)
  now: number;        // current time in minutes
  blocked: boolean;
  bookings: { start: number; end: number; owner: string }[];
}
```

**Output** — a single string, max 2 sentences:

```ts
interface ExplainOutput {
  explanation: string;
}
```

The output is advisory only. It is never used as input to the rule engine, never persisted,
and never shown in place of the confirmed booking status.

## Acceptance criteria

### AC1 — Rules unchanged

The deterministic rule engine (`validateRequest` in `src/lib/booking.ts`) remains the single
source of truth for availability decisions. The explanation feature must not add, remove, or
alter any of the existing rules:

- AC1 (rule engine): `0 ≤ start < end ≤ 1440`, `start > now`.
- AC2 (rule engine): `end - start ≤ 120`.
- AC3 (rule engine): room must not be blocked.
- AC4 (rule engine): no overlap with existing bookings (touching endpoints allowed).

The explanation layer reads the rule engine's output; it never re-implements or bypasses it.

### AC2 — Explanation agrees with the deterministic result and invents no details

The generated `explanation` must:

- State "available" or "unavailable" exactly matching the `decision` field from
  `evaluateRoomRequest`.
- Reference only facts present in the rule engine's `reasons` array or the original input
  (room name, time range, overlapping booking times/owners, blocked flag, duration).
- Not invent room numbers, owner names, capacities, equipment, or booking times that are not
  in the input.
- Not promise a booking, suggest a reservation can be completed, or imply the room is "held."

### AC3 — Empty, malformed, or too-long input rejected

The adapter must reject and return a safe fallback (see AC4) without calling the LLM when:

- `roomName` is empty or whitespace-only.
- `start` / `end` / `now` are not finite numbers.
- `start` or `end` fall outside `0–1440`, or `start >= end`.
- `bookings` is not an array (individual entries with `start >= end` are ignored, not fatal).
- The serialized prompt exceeds a maximum length of 1000 characters.

Rejection must not raise an exception visible to the caller; it returns the fallback
`ExplainOutput`.

### AC4 — Timeout, error, or missing key gives a safe fallback

If the LLM adapter encounters any of the following, it returns a deterministic fallback
explanation derived directly from `evaluateRoomRequest` — no LLM call result:

- No API key configured (the adapter is a no-op stub in this project; see "Failure behavior").
- Network timeout (the adapter must enforce a timeout; recommended 5 seconds).
- Non-2xx HTTP response or malformed response body.
- Response missing the expected `explanation` key or containing a non-string value.

The fallback must still satisfy AC2 (agree with the decision, invent nothing). Example
fallback for an unavailable room:

> "Room 'Athens' is unavailable for 14:00–15:30. It overlaps an existing booking at
> 14:30–16:00 (Prof. Abbott)."

Example fallback for an available room:

> "Room 'Athens' is available for 14:00–15:00. No existing bookings conflict with this time."

### AC5 — UI clearly separates generated explanation from confirmed booking status

The interface must visually and semantically distinguish:

- **Confirmed booking status** — the deterministic result card (`ResultCard`), labeled
  "Available" or "Unavailable" with the rule-based reasons list. This is the authoritative
  output.
- **Generated explanation** — rendered in a separate, visually distinct panel with an explicit
  label such as "AI explanation" and a note that it is generated and advisory.

The explanation panel must never replace, overlap, or be styled identically to the confirmed
status card. If the explanation is a fallback (AC4), the panel must indicate that the
generated explanation is unavailable and show the fallback text instead.

## Failure behavior

| Condition | Behavior |
|---|---|
| Invalid input (AC3) | Return fallback; no LLM call |
| Missing API key | Return fallback; no LLM call |
| Timeout / network error | Return fallback |
| Malformed LLM response | Return fallback |
| LLM response disagrees with rule engine decision | Discard LLM output; return fallback |
| LLM response invents details not in input | Discard LLM output; return fallback |

The fallback is always constructed from `evaluateRoomRequest` output, so it is deterministic
and never depends on the LLM. The rule engine's decision is never overridden by the
explanation layer under any condition.

## Flow diagram

```
+----------+      +-------------+      +---------------+      +----------+
| request  | ---> | rule engine | ---> | LLM adapter   | ---> | response |
+----------+      | (validate-  |      | (prompt +     |      | {expla-  |
                  |  Request)   |      |  fallback)    |      |  nation} |
                  +-------------+      +---------------+      +----------+
                       |                      |
                       |                      +-- on any failure --> safe fallback
                       |                          (derived from rule engine output)
                       v
                 decision + reasons
                 (authoritative; never overridden)
```

The rule engine runs first and its output is final. The LLM adapter consumes that output to
produce the explanation string; on any failure it falls back to a template built from the
same rule-engine output. The `decision` and `reasons` returned to the UI are always the
rule engine's, never the LLM's.
