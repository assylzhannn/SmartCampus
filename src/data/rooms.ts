import type { Room } from '@/types/room';

export const rooms: Room[] = [
  {
    id: 'R-ATH',
    name: 'Athena Hall',
    capacity: 120,
    equipment: ['projector', 'microphone', 'whiteboard'],
    blocked: false,
    bookings: [
      { start: 600, end: 660, label: 'Prof. Abbott' },
      { start: 720, end: 780, label: 'Prof. Bell' },
    ],
  },
  {
    id: 'R-NEW',
    name: 'Newton Lab',
    capacity: 40,
    equipment: ['computers', 'projector'],
    blocked: false,
    bookings: [{ start: 540, end: 600, label: 'Prof. Curie' }],
  },
  {
    id: 'R-CUR',
    name: 'Curie Room',
    capacity: 25,
    equipment: ['whiteboard'],
    blocked: true,
    bookings: [],
  },
  {
    id: 'R-DAV',
    name: 'Da Vinci Studio',
    capacity: 16,
    equipment: ['whiteboard', 'video-conference'],
    blocked: false,
    bookings: [{ start: 840, end: 900, label: 'Dr. Franklin' }],
  },
  {
    id: 'R-TUR',
    name: 'Turing Lab',
    capacity: 30,
    equipment: ['computers', 'projector', 'whiteboard'],
    blocked: false,
    bookings: [],
  },
];
