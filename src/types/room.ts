export type Interval = { start: number; end: number; label?: string };
export type Equipment = 'projector' | 'whiteboard' | 'computers' | 'microphone' | 'video-conference';
export type Room = { id: string; name: string; capacity: number; equipment: Equipment[]; blocked: boolean; bookings: Interval[] };
