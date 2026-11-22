import { describe, expect, it } from 'vitest';
import {
  classifyReasons,
  explainAvailability,
  isValidExplainInput,
  isValidExplainOutput,
} from './explainAvailability';

const BASE = {
  roomName: 'Athena Hall',
  start: 840,
  end: 900,
  isAvailable: true,
  reasonCode: null,
  reasons: [],
  bookings: [] as { start: number; end: number; owner: string }[],
};

describe('classifyReasons', () => {
  it('returns null for no reasons (available)', () => {
    expect(classifyReasons([])).toBeNull();
  });

  it('classifies a blocked reason', () => {
    expect(classifyReasons(['Room "Curie Room" is currently blocked and cannot be booked.'])).toBe('blocked');
  });

  it('classifies a past-time reason', () => {
    expect(classifyReasons(['Start time must be after the current time (09:00).'])).toBe('past');
  });

  it('classifies an invalid-interval reason', () => {
    expect(classifyReasons(['Interval must satisfy 0 \u2264 start < end \u2264 1440.'])).toBe('invalid_interval');
  });

  it('classifies a too-long reason', () => {
    expect(classifyReasons(['Booking duration is 121 minutes \u2014 maximum allowed is 120 minutes.'])).toBe('too_long');
  });

  it('classifies an overlap reason', () => {
    expect(classifyReasons(['Overlaps existing booking(s): 10:00\u201311:00 (Alice).'])).toBe('overlap');
  });
});

describe('explainAvailability — AC2: agrees with deterministic decision', () => {
  it('available room produces an available explanation', () => {
    const out = explainAvailability(BASE);
    expect(isValidExplainOutput(out)).toBe(true);
    expect(out.generated).toBe(false);
    expect(out.explanation.toLowerCase()).toContain('available');
    expect(out.explanation).toContain('Athena Hall');
  });

  it('unavailable room produces an unavailable explanation matching the reason', () => {
    const out = explainAvailability({
      ...BASE,
      isAvailable: false,
      reasonCode: 'overlap',
      reasons: ['Overlaps existing booking(s): 10:00\u201311:00 (Alice).'],
      bookings: [{ start: 600, end: 660, owner: 'Alice' }],
    });
    expect(isValidExplainOutput(out)).toBe(true);
    expect(out.explanation.toLowerCase()).toContain('unavailable');
    expect(out.explanation).toContain('10:00\u201311:00 (Alice)');
  });

  it('does not invent owner names absent from input', () => {
    const out = explainAvailability({
      ...BASE,
      isAvailable: false,
      reasonCode: 'blocked',
      reasons: ['Room "Athena Hall" is currently blocked and cannot be booked.'],
      bookings: [],
    });
    expect(out.explanation).not.toContain('Alice');
  });
});

describe('explainAvailability — AC3: invalid input rejected with fallback', () => {
  it('rejects empty room name', () => {
    expect(isValidExplainInput({ ...BASE, roomName: '' })).toBe(false);
    expect(explainAvailability({ ...BASE, roomName: '' }).generated).toBe(false);
  });

  it('rejects non-finite start', () => {
    expect(isValidExplainInput({ ...BASE, start: NaN })).toBe(false);
  });

  it('rejects start >= end', () => {
    expect(isValidExplainInput({ ...BASE, start: 900, end: 900 })).toBe(false);
  });

  it('rejects end > 1440', () => {
    expect(isValidExplainInput({ ...BASE, start: 1380, end: 1441 })).toBe(false);
  });

  it('rejects non-array bookings', () => {
    expect(isValidExplainInput({ ...BASE, bookings: 'nope' as unknown as [] })).toBe(false);
  });

  it('rejects non-array reasons', () => {
    expect(isValidExplainInput({ ...BASE, reasons: 'nope' as unknown as [] })).toBe(false);
  });

  it('rejects a reasonCode that is not a member of the ReasonCode union', () => {
    expect(isValidExplainInput({ ...BASE, isAvailable: false, reasonCode: 'OVERLAP' })).toBe(false);
    expect(explainAvailability({ ...BASE, isAvailable: false, reasonCode: 'OVERLAP' }).generated).toBe(false);
  });

  it('returns a safe fallback string for invalid input', () => {
    const out = explainAvailability({ ...BASE, roomName: '' });
    expect(out.explanation.length).toBeGreaterThan(0);
    expect(out.generated).toBe(false);
  });
});

describe('explainAvailability — AC4: decision mismatch yields fallback', () => {
  it('falls back when isAvailable=true but reasons present', () => {
    const out = explainAvailability({
      ...BASE,
      isAvailable: true,
      reasons: ['Overlaps existing booking(s): 10:00\u201311:00 (Alice).'],
      reasonCode: 'overlap',
      bookings: [{ start: 600, end: 660, owner: 'Alice' }],
    });
    expect(isValidExplainOutput(out)).toBe(true);
    expect(out.generated).toBe(false);
  });

  it('falls back when isAvailable=false but no reasons', () => {
    const out = explainAvailability({ ...BASE, isAvailable: false, reasons: [], reasonCode: null });
    expect(isValidExplainOutput(out)).toBe(true);
    expect(out.explanation.toLowerCase()).toContain('unavailable');
  });
});

describe('explainAvailability — output validation', () => {
  it('rejects empty explanation string', () => {
    expect(isValidExplainOutput({ explanation: '', generated: false })).toBe(false);
  });

  it('rejects non-string explanation', () => {
    expect(isValidExplainOutput({ explanation: 123, generated: false })).toBe(false);
  });

  it('rejects missing generated flag', () => {
    expect(isValidExplainOutput({ explanation: 'ok' })).toBe(false);
  });
});
