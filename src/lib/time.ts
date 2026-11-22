/** Returns the user's current system time formatted as HH:MM. */
export function currentSystemTime(): string {
  const now = new Date();
  return formatTime(now.getHours() * 60 + now.getMinutes());
}

export function formatTime(minutes: number): string {
  const clamped = Math.max(0, Math.min(1440, Math.round(minutes)));
  const h = Math.floor(clamped / 60) % 24;
  const m = clamped % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

/** Convert "HH:MM" to minutes. Returns NaN if invalid. */
export function parseTimeToMinutes(value: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return NaN;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (m < 0 || m > 59) return NaN;
  if (h === 24 && m === 0) return 1440;
  if (h < 0 || h > 23) return NaN;
  return h * 60 + m;
}
