export interface Booking {
  id: string;
  room: string;
  start: number; // minutes from 00:00, 0-1440
  end: number;
  owner: string;
}

export type Decision = 'available' | 'unavailable';

export interface CheckResult {
  decision: Decision;
  reasons: string[];
}

export interface CandidateInterval {
  room: string;
  start: number;
  end: number;
  now: number; // current time in minutes
}
