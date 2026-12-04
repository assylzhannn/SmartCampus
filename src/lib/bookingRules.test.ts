import { describe, expect, it } from 'vitest';
import { rooms } from '@/data/rooms';
import { validateRequest } from '@/lib/booking';
import { evaluateRoomRequest } from '@/lib/roomAvailability';
import type { Booking } from '@/lib/types';

const NOW = 540;

function oneBooking(): Booking[] {
  return [{ id: 'b1', room: 'roomA', start: 600, end: 660, owner: 'Alice' }];
}

describe('AC1: rejects past requests', () => {
  it('AC1: rejects a start time equal to the current time', () => {
    const reasons = validateRequest({ start: 540, end: 600, now: NOW, blocked: false, bookings: [] });
    expect(reasons.some((r) => r.startsWith('Start time must be after the current time'))).toBe(true);
  });

  it('AC1: rejects a start time earlier than the current time', () => {
    const reasons = validateRequest({ start: 480, end: 540, now: NOW, blocked: false, bookings: [] });
    expect(reasons.some((r) => r.startsWith('Start time must be after the current time'))).toBe(true);
  });
});

describe('AC1: rejects reversed intervals', () => {
  it('AC1: rejects a reversed interval (start after end) with the interval reason', () => {
    const reasons = validateRequest({ start: 750, end: 720, now: NOW, blocked: false, bookings: [] });
    expect(reasons.some((r) => r.startsWith('Interval must satisfy'))).toBe(true);
  });

  it('AC1: rejects a zero-length interval with the interval reason', () => {
    const reasons = validateRequest({ start: 720, end: 720, now: NOW, blocked: false, bookings: [] });
    expect(reasons.some((r) => r.startsWith('Interval must satisfy'))).toBe(true);
  });
});

describe('AC2: rejects durations longer than 120 minutes', () => {
  it('AC2: gives only the duration reason for a 121-minute booking in a free room', () => {
    const reasons = validateRequest({
      start: 720,
      end: 841,
      now: NOW,
      blocked: false,
      bookings: oneBooking(),
    });
    expect(reasons).toEqual([
            'Booking duration is 121 minutes \u2014 maximum allowed is 120 minutes. Please choose a duration of 120 minutes or less.',
    ]);
  });
    it('AC6: 121-minute message tells the user the allowed maximum', () => {
    const reasons = validateRequest({
      start: 720,
      end: 841,
      now: NOW,
      blocked: false,
      bookings: oneBooking(),
    });
    expect(reasons.join(' ')).toContain('120 minutes or less');
  });
  it('AC2: accepts a 120-minute booking in a free room', () => {
    const reasons = validateRequest({
      start: 720,
      end: 840,
      now: NOW,
      blocked: false,
      bookings: oneBooking(),
    });
    expect(reasons).toEqual([]);
  });
});

describe('AC3: rejects blocked rooms', () => {
  it('AC3: gives only the blocked reason, naming the room, for a free slot in a blocked room', () => {
    const reasons = validateRequest({
      start: 660,
      end: 720,
      now: NOW,
      blocked: true,
      roomName: 'Curie Room',
      bookings: [],
    });
    expect(reasons).toEqual([
      'Room "Curie Room" is currently blocked and cannot be booked.',
    ]);
  });
});

describe('AC4: rejects overlaps and allows touching endpoints', () => {
  it('AC4: rejects a partial overlap and names the existing booking owner', () => {
    const reasons = validateRequest({
      start: 630,
      end: 690,
      now: NOW,
      blocked: false,
      bookings: oneBooking(),
    });
    expect(reasons).toHaveLength(1);
    expect(reasons[0]).toMatch(/^Overlaps existing booking\(s\):/);
    expect(reasons[0]).toContain('(Alice)');
  });

  it('AC4: allows a booking that ends exactly when an existing one starts', () => {
    const reasons = validateRequest({
      start: 570,
      end: 600,
      now: NOW,
      blocked: false,
      bookings: oneBooking(),
    });
    expect(reasons).toEqual([]);
  });

  it('AC4: allows a booking that starts exactly when an existing one ends', () => {
    const reasons = validateRequest({
      start: 660,
      end: 720,
      now: NOW,
      blocked: false,
      bookings: oneBooking(),
    });
    expect(reasons).toEqual([]);
  });

  it('AC4: rejects a booking that ends one minute after an existing one starts', () => {
    const reasons = validateRequest({
      start: 570,
      end: 601,
      now: NOW,
      blocked: false,
      bookings: oneBooking(),
    });
    expect(reasons).toHaveLength(1);
    expect(reasons[0]).toMatch(/^Overlaps existing booking\(s\):/);
  });
});

describe('AC5: unchanged fixtures', () => {
  it('AC5: evaluating every fixture room and slot leaves the real rooms data unchanged', () => {
    const snapshot = structuredClone(rooms);
    for (const room of rooms) {
      for (const [start, end] of [[630, 690], [660, 720], [570, 600], [720, 841], [480, 540]]) {
        evaluateRoomRequest(room, { start, end, now: NOW });
      }
    }
    expect(rooms).toEqual(snapshot);
  });
});
