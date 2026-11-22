import { beforeEach, describe, expect, it } from 'vitest';
import { rooms } from '@/data/rooms';
import { filterRooms } from '@/lib/filtering';
import type { Room } from '@/types/room';

let catalog: Room[];

beforeEach(() => {
  catalog = structuredClone(rooms);
});

const ids = (result: Room[]) => result.map((r) => r.id);

describe('filterRooms', () => {
  it('F1a: attendees 30 keeps rooms with capacity >= 30', () => {
    const result = filterRooms(catalog, { attendees: 30, requiredEquipment: [] });
    expect(ids(result)).toEqual(['R-ATH', 'R-NEW', 'R-TUR']);
  });

  it('F1b: attendees 31 drops rooms below 31', () => {
    const result = filterRooms(catalog, { attendees: 31, requiredEquipment: [] });
    expect(ids(result)).toEqual(['R-ATH', 'R-NEW']);
  });

  it('F1c: attendees 121 matches no room', () => {
    const result = filterRooms(catalog, { attendees: 121, requiredEquipment: [] });
    expect(ids(result)).toEqual([]);
  });

  it('F2a: projector requirement keeps rooms with a projector', () => {
    const result = filterRooms(catalog, { attendees: NaN, requiredEquipment: ['projector'] });
    expect(ids(result)).toEqual(['R-ATH', 'R-NEW', 'R-TUR']);
  });

  it('F2b: projector and whiteboard requires both', () => {
    const result = filterRooms(catalog, {
      attendees: NaN,
      requiredEquipment: ['projector', 'whiteboard'],
    });
    expect(ids(result)).toEqual(['R-ATH', 'R-TUR']);
  });

  it('F2c: projector and video-conference matches no room', () => {
    const result = filterRooms(catalog, {
      attendees: NaN,
      requiredEquipment: ['projector', 'video-conference'],
    });
    expect(ids(result)).toEqual([]);
  });

  it('F1+F2: attendees 30 with whiteboard', () => {
    const result = filterRooms(catalog, { attendees: 30, requiredEquipment: ['whiteboard'] });
    expect(ids(result)).toEqual(['R-ATH', 'R-TUR']);
  });

  it('F3a: attendees 25 with whiteboard keeps blocked rooms', () => {
    const result = filterRooms(catalog, { attendees: 25, requiredEquipment: ['whiteboard'] });
    expect(ids(result)).toEqual(['R-ATH', 'R-CUR', 'R-TUR']);
  });

  it('F4: attendees 121 yields the empty-state condition', () => {
    const result = filterRooms(catalog, { attendees: 121, requiredEquipment: [] });
    expect(result).toEqual([]);
  });
});
