import { formatTime } from './time';
import type { Booking } from './types';

export const DAY_MINUTES = 1440;
export const MAX_DURATION_MINUTES = 120;

export interface CanBookInput {
  start: number;
  end: number;
  now: number;
  blocked: boolean;
  bookings: Booking[];
}

export interface ValidateRequestInput extends CanBookInput {
  roomName?: string;
}

/** Touching endpoints do not overlap. */
export function overlaps(start: number, end: number, booking: { start: number; end: number }): boolean {
  return start < booking.end && booking.start < end;
}

/**
 * Single source of truth for booking rules. Returns rejection reasons; an empty list means bookable.
 * Does NOT mutate the bookings array.
 *
 * AC1: 0 <= start < end <= 1440 and start > now
 * AC2: end - start <= 120
 * AC3: room must not be blocked
 * AC4: no overlap with existing bookings (touching endpoints allowed)
 */
export function validateRequest({
  start,
  end,
  now,
  blocked,
  roomName,
  bookings,
}: ValidateRequestInput): string[] {
  const reasons: string[] = [];

  if (start < 0 || end > DAY_MINUTES || start >= end) {
    reasons.push(`Interval must satisfy 0 ≤ start < end ≤ ${DAY_MINUTES}.`);
  }
  if (start <= now) {
    reasons.push(`Start time must be after the current time (${formatTime(now)}).`);
  }
  if (blocked) {
    reasons.push(
      roomName
        ? `Room "${roomName}" is currently blocked and cannot be booked.`
        : 'This room is currently blocked and cannot be booked.',
    );
  }
  if (end - start > MAX_DURATION_MINUTES) {
    reasons.push(
      `Booking duration is ${end - start} minutes — maximum allowed is ${MAX_DURATION_MINUTES} minutes. Please choose a duration of ${MAX_DURATION_MINUTES} minutes or less.`,
    );
  }

  const overlapping = bookings.filter((b) => overlaps(start, end, b));
  if (overlapping.length > 0) {
    const desc = overlapping
      .map((b) => `${formatTime(b.start)}–${formatTime(b.end)} (${b.owner})`)
      .join(', ');
    reasons.push(`Overlaps existing booking(s): ${desc}.`);
  }

  return reasons;
}

/** Pure boolean check for room availability. Delegates every rule to validateRequest. */
export function canBook(input: CanBookInput): boolean {
  return validateRequest(input).length === 0;
}
