import { formatTime } from '@/lib/time';

export type ReasonCode =
  | 'blocked'
  | 'past'
  | 'invalid_interval'
  | 'too_long'
  | 'overlap';

const REASON_CODES: ReadonlyArray<ReasonCode> = [
  'blocked',
  'past',
  'invalid_interval',
  'too_long',
  'overlap',
];

export interface ExplainInput {
  roomName: string;
  start: number;
  end: number;
  isAvailable: boolean;
  reasonCode: ReasonCode | null;
  reasons: string[];
  bookings: { start: number; end: number; owner: string }[];
}

export interface ExplainOutput {
  explanation: string;
  generated: boolean;
}

const MAX_EXPLANATION_LENGTH = 320;

export function classifyReasons(reasons: string[]): ReasonCode | null {
  if (reasons.length === 0) return null;
  if (reasons.some((r) => r.startsWith('Room "'))) return 'blocked';
  if (reasons.some((r) => r.startsWith('This room is currently blocked'))) return 'blocked';
  if (reasons.some((r) => r.startsWith('Start time must be after'))) return 'past';
  if (reasons.some((r) => r.startsWith('Interval must satisfy'))) return 'invalid_interval';
  if (reasons.some((r) => r.startsWith('Booking duration'))) return 'too_long';
  if (reasons.some((r) => r.startsWith('Overlaps existing booking'))) return 'overlap';
  return null;
}

function isFiniteMinutes(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n);
}

export function isValidExplainInput(input: unknown): input is ExplainInput {
  if (typeof input !== 'object' || input === null) return false;
  const v = input as Record<string, unknown>;
  if (typeof v.roomName !== 'string' || v.roomName.trim() === '') return false;
  if (!isFiniteMinutes(v.start) || !isFiniteMinutes(v.end)) return false;
  if (v.start < 0 || v.end > 1440 || v.start >= v.end) return false;
  if (typeof v.isAvailable !== 'boolean') return false;
  if (v.reasonCode !== null && !REASON_CODES.includes(v.reasonCode as ReasonCode)) return false;
  if (!Array.isArray(v.reasons) || v.reasons.some((r) => typeof r !== 'string')) return false;
  if (!Array.isArray(v.bookings)) return false;
  for (const b of v.bookings) {
    if (typeof b !== 'object' || b === null) return false;
    const bb = b as Record<string, unknown>;
    if (!isFiniteMinutes(bb.start) || !isFiniteMinutes(bb.end)) return false;
    if (bb.start < 0 || bb.end > 1440 || bb.start >= bb.end) return false;
    if (typeof bb.owner !== 'string') return false;
  }
  return true;
}

function fallback(input: ExplainInput): string {
  const range = `${formatTime(input.start)}\u2013${formatTime(input.end)}`;
  if (input.isAvailable) {
    return `Room "${input.roomName}" is available for ${range}. No existing bookings conflict with this time.`;
  }
  const code = input.reasonCode ?? classifyReasons(input.reasons);
  const tail = describeReason(code, input);
  return `Room "${input.roomName}" is unavailable for ${range}.${tail}`;
}

function describeReason(code: ReasonCode | null, input: ExplainInput): string {
  switch (code) {
    case 'blocked':
      return ' The room is currently blocked and cannot be booked.';
    case 'past':
      return ' The requested start time is not after the current time.';
    case 'invalid_interval':
      return ' The requested interval is not valid.';
    case 'too_long':
      return ' The requested duration exceeds the 120-minute limit.';
    case 'overlap': {
      const overlaps = input.bookings
        .map((b) => `${formatTime(b.start)}\u2013${formatTime(b.end)} (${b.owner})`)
        .join(', ');
      return overlaps ? ` It overlaps existing booking(s): ${overlaps}.` : ' It overlaps existing booking(s).';
    }
    default:
      return '';
  }
}

export function isValidExplainOutput(out: unknown): out is ExplainOutput {
  if (typeof out !== 'object' || out === null) return false;
  const v = out as Record<string, unknown>;
  if (typeof v.explanation !== 'string') return false;
  if (v.explanation.length === 0 || v.explanation.length > MAX_EXPLANATION_LENGTH) return false;
  if (typeof v.generated !== 'boolean') return false;
  return true;
}

/**
 * Mock LLM adapter. Produces an explanation deterministically from structured input.
 * Never calls a network. On any validation failure or disagreement with the
 * authoritative decision, returns a safe fallback derived from the input.
 */
export function explainAvailability(rawInput: unknown): ExplainOutput {
  if (!isValidExplainInput(rawInput)) {
    return {
      explanation: 'An explanation could not be generated for this request.',
      generated: false,
    };
  }
  const input: ExplainInput = rawInput;

  const code = input.reasonCode ?? classifyReasons(input.reasons);
  const matchesDecision = input.isAvailable ? code === null : code !== null;
  if (!matchesDecision) {
    return { explanation: fallback(input), generated: false };
  }

  const text = fallback(input);
  if (!isValidExplainOutput({ explanation: text, generated: false })) {
    return {
      explanation: 'An explanation could not be generated for this request.',
      generated: false,
    };
  }
  return { explanation: text, generated: false };
}
