import type { Equipment } from '@/types/room';

export const EQUIPMENT_ORDER: Equipment[] = [
  'projector',
  'whiteboard',
  'computers',
  'microphone',
  'video-conference',
];

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  projector: 'Projector',
  whiteboard: 'Whiteboard',
  computers: 'Computers',
  microphone: 'Microphone',
  'video-conference': 'Video conference',
};
