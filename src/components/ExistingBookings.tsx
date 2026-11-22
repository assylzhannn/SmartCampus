import { overlaps } from '@/lib/booking';
import { formatTime } from '@/lib/time';
import type { Interval } from '@/types/room';
import { Panel } from '@/components/Panel';

interface Props {
  roomName: string;
  bookings: Interval[];
  candidate: { start: number; end: number } | null;
}

export function ExistingBookings({ roomName, bookings, candidate }: Props) {
  if (bookings.length === 0) return null;

  return (
    <Panel className="p-5">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">
        Existing bookings — {roomName}
      </h3>
      <ul className="space-y-1.5">
        {bookings.map((b) => {
          const candidateOverlaps = candidate !== null && overlaps(candidate.start, candidate.end, b);
          return (
            <li
              key={`${b.start}-${b.end}`}
              className={[
                'flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm',
                candidateOverlaps ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-600',
              ].join(' ')}
            >
              <span className="font-medium tabular-nums">
                {formatTime(b.start)} – {formatTime(b.end)}
              </span>
              <span className="text-xs text-slate-500 truncate">{b.label}</span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
