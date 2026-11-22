import { beforeEach, describe, expect, it } from 'vitest';
import { rooms } from '@/data/rooms';
import { filterRooms } from '@/lib/filtering';
import { checkRoomAvailability, evaluateRoomRequest } from '@/lib/roomAvailability';
import type { Room } from '@/types/room';

const NOW = 540;

let catalog: Room[];

beforeEach(() => {
  catalog = structuredClone(rooms);
});

const find = (id: string): Room => {
  const room = catalog.find((r) => r.id === id);
  if (!room) throw new Error(`missing room ${id}`);
  return room;
};

describe('checkRoomAvailability', () => {
  it('F3b: blocked room is unavailable even when free', () => {
    expect(checkRoomAvailability(find('R-CUR'), { start: 660, end: 720, now: NOW })).toBe(false);
  });

  it('F5a: 630-690 is unavailable in R-ATH and available in R-NEW', () => {
    expect(checkRoomAvailability(find('R-ATH'), { start: 630, end: 690, now: NOW })).toBe(false);
    expect(checkRoomAvailability(find('R-NEW'), { start: 630, end: 690, now: NOW })).toBe(true);
  });

  it('F5b: 550-590 is available in R-ATH and unavailable in R-NEW', () => {
    expect(checkRoomAvailability(find('R-ATH'), { start: 550, end: 590, now: NOW })).toBe(true);
    expect(checkRoomAvailability(find('R-NEW'), { start: 550, end: 590, now: NOW })).toBe(false);
  });

  it('TOUCH: R-ATH 660-720 is available (back-to-back with existing bookings)', () => {
    expect(checkRoomAvailability(find('R-ATH'), { start: 660, end: 720, now: NOW })).toBe(true);
  });

  it('TOUCH: R-ATH 659-720 is unavailable (one minute of overlap)', () => {
    expect(checkRoomAvailability(find('R-ATH'), { start: 659, end: 720, now: NOW })).toBe(false);
  });

  it('AC5: all checks leave the cloned catalog unchanged', () => {
    const snapshot = structuredClone(catalog);
    filterRooms(catalog, { attendees: 30, requiredEquipment: ['projector'] });
    checkRoomAvailability(find('R-CUR'), { start: 660, end: 720, now: NOW });
    checkRoomAvailability(find('R-ATH'), { start: 630, end: 690, now: NOW });
    checkRoomAvailability(find('R-ATH'), { start: 660, end: 720, now: NOW });
    checkRoomAvailability(find('R-ATH'), { start: 659, end: 720, now: NOW });
    checkRoomAvailability(find('R-NEW'), { start: 630, end: 690, now: NOW });
    expect(catalog).toEqual(snapshot);
  });

  it('I1: filter then check 630-690 gives [false, true, true]', () => {
    const filtered = filterRooms(catalog, { attendees: 30, requiredEquipment: ['projector'] });
    const results = filtered.map((room) =>
      checkRoomAvailability(room, { start: 630, end: 690, now: NOW }),
    );
    expect(results).toEqual([false, true, true]);
  });
});

describe('evaluateRoomRequest', () => {
  it('returns available with no reasons for a clear slot', () => {
    expect(evaluateRoomRequest(find('R-TUR'), { start: 600, end: 660, now: NOW })).toEqual({
      decision: 'available',
      reasons: [],
    });
  });

  it('reports the blocked-room reason for a blocked room', () => {
    const result = evaluateRoomRequest(find('R-CUR'), { start: 660, end: 720, now: NOW });
    expect(result.decision).toBe('unavailable');
    expect(result.reasons).toEqual(['Room "Curie Room" is currently blocked and cannot be booked.']);
  });

  it('reports the overlap reason naming the existing booking owner', () => {
    const result = evaluateRoomRequest(find('R-ATH'), { start: 630, end: 690, now: NOW });
    expect(result.decision).toBe('unavailable');
    expect(result.reasons).toHaveLength(1);
    expect(result.reasons[0]).toContain('Prof. Abbott');
  });

  it('reports the duration reason for a booking longer than 120 minutes', () => {
    const result = evaluateRoomRequest(find('R-TUR'), { start: 600, end: 721, now: NOW });
    expect(result.decision).toBe('unavailable');
    expect(result.reasons).toEqual([
      'Booking duration is 121 minutes \u2014 maximum allowed is 120 minutes.',
    ]);
  });

  it('agrees with checkRoomAvailability on every fixture room and slot', () => {
    for (const room of catalog) {
      for (const [start, end] of [[630, 690], [660, 720], [659, 720], [550, 590]]) {
        const request = { start, end, now: NOW };
        expect(evaluateRoomRequest(room, request).decision === 'available').toBe(
          checkRoomAvailability(room, request),
        );
      }
    }
  });
});
