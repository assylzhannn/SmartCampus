import type { Equipment, Room } from '@/types/room';

export type RoomFilter = { attendees: number; requiredEquipment: Equipment[] };

export function filterRooms(rooms: Room[], filter: RoomFilter): Room[] {
  const minCapacity =
    Number.isNaN(filter.attendees) || filter.attendees < 1 ? 0 : filter.attendees;

  return rooms.filter(
    (room) =>
      room.capacity >= minCapacity &&
      filter.requiredEquipment.every((item) => room.equipment.includes(item)),
  );
}
