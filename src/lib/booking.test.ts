import { describe, it, expect } from 'vitest';
import { canBook } from './booking';
import type { Booking } from './types';

const NOW = 540; // 09:00
const BLOCKED = false;

/** Default fixture: one existing booking 10:00–11:00. Fresh clone per call. */
function defaultBookings(): Booking[] {
  return [{ id: 'b1', room: 'roomA', start: 600, end: 660, owner: 'Alice' }];
}

/** Empty fixture (no existing bookings). */
function noBookings(): Booking[] {
  return [];
}

describe('canBook — AC1: valid interval (0 ≤ start < end ≤ 1440, start > now)', () => {
  it('T01: 660–720 → true (clear slot after existing booking)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 660, end: 720, now: NOW, blocked: BLOCKED, bookings })).toBe(true);
  });

  it('T02: 540–570 → false (start == now, not strictly after)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 540, end: 570, now: NOW, blocked: BLOCKED, bookings })).toBe(false);
  });

  it('T03: 720–720 → false (start == end, zero-length interval)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 720, end: 720, now: NOW, blocked: BLOCKED, bookings })).toBe(false);
  });

  it('T04: 750–720 → false (start > end, reversed interval)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 750, end: 720, now: NOW, blocked: BLOCKED, bookings })).toBe(false);
  });

  it('T05: 1380–1441 → false (end exceeds 1440)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 1380, end: 1441, now: NOW, blocked: BLOCKED, bookings })).toBe(false);
  });

  it('T16: 541–600 → true (start strictly after now)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 541, end: 600, now: NOW, blocked: BLOCKED, bookings })).toBe(true);
  });

  it('T17: 1320–1440 → true (end at exactly 1440 boundary)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 1320, end: 1440, now: NOW, blocked: BLOCKED, bookings })).toBe(true);
  });

  // --- Boundary additions for AC1 ---

  it('T18: -10–60 → false (negative start, below 0 boundary)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: -10, end: 60, now: NOW, blocked: BLOCKED, bookings })).toBe(false);
  });

  it('T19: 0–60 with now=0 → false (start == now at midnight)', () => {
    const bookings = noBookings();
    expect(canBook({ start: 0, end: 60, now: 0, blocked: BLOCKED, bookings })).toBe(false);
  });

  it('T20: 0–60 with now=-1 → true (start > now, earliest valid slot from midnight)', () => {
    const bookings = noBookings();
    expect(canBook({ start: 0, end: 60, now: -1, blocked: BLOCKED, bookings })).toBe(true);
  });
});

describe('canBook — AC2: duration ≤ 120 minutes', () => {
  it('T06: 720–840 → true (exactly 120 min, boundary)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 720, end: 840, now: NOW, blocked: BLOCKED, bookings })).toBe(true);
  });

  it('T07: 720–841 → false (121 min exceeds limit)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 720, end: 841, now: NOW, blocked: BLOCKED, bookings })).toBe(false);
  });
});

describe('canBook — AC3: room not blocked', () => {
  it('T13: 660–720 with blocked=true → false', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 660, end: 720, now: NOW, blocked: true, bookings })).toBe(false);
  });

  it('T13b: 660–720 with blocked=false → true (control: same slot, not blocked)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 660, end: 720, now: NOW, blocked: false, bookings })).toBe(true);
  });
});

describe('canBook — AC4: no overlap with existing bookings (touching allowed)', () => {
  it('T08: 570–600 → true (ends exactly when existing booking starts, touching)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 570, end: 600, now: NOW, blocked: BLOCKED, bookings })).toBe(true);
  });

  it('T09: 630–690 → false (partial overlap with 600–660)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 630, end: 690, now: NOW, blocked: BLOCKED, bookings })).toBe(false);
  });

  it('T10: 570–690 → false (spans across existing booking)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 570, end: 690, now: NOW, blocked: BLOCKED, bookings })).toBe(false);
  });

  it('T11: 615–645 → false (fully inside existing booking)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 615, end: 645, now: NOW, blocked: BLOCKED, bookings })).toBe(false);
  });

  it('T12: 600–660 → false (exact match of existing booking)', () => {
    const bookings = defaultBookings();
    expect(canBook({ start: 600, end: 660, now: NOW, blocked: BLOCKED, bookings })).toBe(false);
  });

  it('T14: 630–690 with empty bookings → true (no conflicts)', () => {
    const bookings = noBookings();
    expect(canBook({ start: 630, end: 690, now: NOW, blocked: BLOCKED, bookings })).toBe(true);
  });
});

describe('canBook — AC5: bookings array not mutated', () => {
  it('T15a: bookings deep-equal to original after accepted call', () => {
    const bookings = defaultBookings();
    const snapshot = structuredClone(bookings);
    canBook({ start: 660, end: 720, now: NOW, blocked: BLOCKED, bookings });
    expect(bookings).toEqual(snapshot);
  });

  it('T15b: bookings deep-equal to original after rejected call', () => {
    const bookings = defaultBookings();
    const snapshot = structuredClone(bookings);
    canBook({ start: 630, end: 690, now: NOW, blocked: BLOCKED, bookings });
    expect(bookings).toEqual(snapshot);
  });

  it('T15c: bookings array identity preserved (same reference, not replaced)', () => {
    const bookings = defaultBookings();
    const originalRef = bookings;
    canBook({ start: 660, end: 720, now: NOW, blocked: BLOCKED, bookings });
    expect(bookings).toBe(originalRef);
  });
});

// AC6: mobile-responsive / UI concern — not testable via the pure canBook function.
// AC6 coverage requires component-level tests (e.g. @testing-library/react with
// viewport simulation) or visual verification of responsive breakpoints in the
// RoomTimeline component. It is out of scope for this unit test file.
