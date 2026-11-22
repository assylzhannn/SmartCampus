import { validateRequest } from '@/lib/booking';
import type { Booking, CheckResult } from '@/lib/types';
import type { Room } from '@/types/room';

export function toBookings(room: Room): Booking[] {
  return room.bookings.map((b, i) => ({
    id: `${room.id}-${i}`,
    room: room.id,
    start: b.start,
    end: b.end,
    owner: b.label ?? '',
  }));
}

export function evaluateRoomRequest(
  room: Room,
  request: { start: number; end: number; now: number },
): CheckResult {
  const reasons = validateRequest({
    ...request,
    blocked: room.blocked,
    roomName: room.name,
    bookings: toBookings(room),
  });
  return { decision: reasons.length === 0 ? 'available' : 'unavailable', reasons };
}

export function checkRoomAvailability(
  room: Room,
  request: { start: number; end: number; now: number },
): boolean {
  return evaluateRoomRequest(room, request).decision === 'available';
}
