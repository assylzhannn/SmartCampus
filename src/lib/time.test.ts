import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { currentSystemTime, formatTime, parseTimeToMinutes } from './time';

describe('parseTimeToMinutes — 24:00 boundary', () => {
  it('parseTimeToMinutes("24:00") equals 1440', () => {
    expect(parseTimeToMinutes('24:00')).toBe(1440);
  });

  it('parseTimeToMinutes("24:01") is NaN', () => {
    expect(parseTimeToMinutes('24:01')).toBeNaN();
  });

  it('parseTimeToMinutes("25:00") is NaN', () => {
    expect(parseTimeToMinutes('25:00')).toBeNaN();
  });

  it('parseTimeToMinutes("23:59") equals 1439', () => {
    expect(parseTimeToMinutes('23:59')).toBe(1439);
  });
});

describe('currentSystemTime — reads the clock once', () => {
  // currentSystemTime() in src/lib/time.ts is:
  //   new Date().getHours() * 60 + new Date().getMinutes()
  // It constructs `new Date()` twice. If the first construction lands at
  // 10:59:59.999 and the second at 11:00:00.000, a single-read implementation
  // yields "10:59" while a double-read implementation yields "11:00".
  //
  // Attempting a deterministic reproduction of the double clock read via a
  // global Date stub is feasible: we make each `new Date()` return a fixed
  // instant in sequence. This isolates the behavior without depending on real
  // wall-clock timing.
  beforeEach(() => {
    let calls = 0;
    const RealDate = globalThis.Date;
    function StubDate(this: unknown, ...args: unknown[]): Date {
      calls += 1;
      if (args.length > 0) {
        // Allow `new Date(existing)` passthrough for safety.
        return new RealDate(args[0] as number);
      }
      const fixed =
        calls === 1
          ? new RealDate(2026, 0, 1, 10, 59, 59, 999).getTime()
          : new RealDate(2026, 0, 1, 11, 0, 0, 0).getTime();
      return new RealDate(fixed);
    }
    StubDate.now = () => RealDate.now();
    StubDate.parse = RealDate.parse;
    StubDate.UTC = RealDate.UTC;
    StubDate.prototype = RealDate.prototype;
    vi.stubGlobal('Date', StubDate);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('reads the system clock a single time', () => {
    const out = currentSystemTime();
    expect(out).toBe('10:59');
  });
});

describe('formatTime — characterization at 1440', () => {
  it('records what formatTime(1440) returns today', () => {
    // Characterization test: records current behavior, not desired behavior.
    // Expected to be "00:00" due to `% 24` in the implementation.
    expect(formatTime(1440)).toBe('00:00');
  });
});
