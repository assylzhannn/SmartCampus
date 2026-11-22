# Project memory

## Product intent & audience

- Interactive UI prototype for a smart campus room availability checker
- Core domain logic: interval validation, overlap detection for room bookings
- Audience: campus users checking room availability; prototype/demo-oriented, production-aspirational UI

## Brand personality & voice

- Technical, precise communication style with attention to correctness
- Values transparency about code state, test failures, and constraints

## Visual design & UX direction

- Vite + React + Tailwind CSS stack (per `.bolt/prompt`)
- Responsive design required
- Lucide React for icons; `@/` path alias for imports
- Production-quality, non-cookie-cutter aesthetics expected

## Decisions, constraints & rationale

- Overlap detection uses strict inequalities: `start < b.end && b.start < end` (changed from `<=`)
- Booking logic must not mutate shared `bookings` array (AC5 constraint)
- Line 36 `if (!overlaps) bookings.push({ start, end });` violates AC5 by mutating shared state
- Test suite: 23 tests total; T15a catches mutation violation
- User prefers single, surgical diffs — modify only requested files/lines unless explicitly authorized

## Open questions & assumptions

- The `bookings.push` mutation line (line 36 in `src/lib/booking.ts`) remains in place pending user authorization to remove
- Removing that line should bring all 23 tests to passing
- Assume `src/lib/booking.ts` contains core availability/booking logic with overlap checking function
- Assume acceptance criteria (AC5) define non-mutation requirements; tests (T15a) enforce them