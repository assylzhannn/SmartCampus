import type { Room } from '@/types/room';
import { formatTime } from '@/lib/time';

interface Props {
  room: Room;
  candidateStart: number | null;
  candidateEnd: number | null;
  decision: 'available' | 'unavailable' | null;
}

const DAY_START = 8 * 60; // 08:00
const DAY_END = 22 * 60; // 22:00
const VIEW_SPAN = DAY_END - DAY_START;
const LABEL_STEP = 120;

const HOURS: number[] = [];
for (let h = DAY_START; h <= DAY_END; h += 60) HOURS.push(h);

const pct = (min: number) => ((min - DAY_START) / VIEW_SPAN) * 100;

export function RoomTimeline({ room, candidateStart, candidateEnd, decision }: Props) {
  const candidateLeft =
    candidateStart !== null ? Math.max(0, pct(candidateStart)) : null;
  const candidateWidth =
    candidateStart !== null && candidateEnd !== null
      ? Math.min(100, pct(candidateEnd)) - Math.max(0, pct(candidateStart))
      : null;

  return (
    <div className="space-y-2">
      {/* Hour labels */}
      <div className="relative h-5 text-[10px] text-slate-400 select-none">
        {HOURS.filter((h) => (h - DAY_START) % LABEL_STEP === 0).map((h) => (
          <span
            key={h}
            className="absolute -translate-x-1/2"
            style={{ left: `${pct(h)}%` }}
          >
            {formatTime(h)}
          </span>
        ))}
      </div>

      {/* Time labels for bookings and candidate */}
      <div className="relative h-4">
        {room.bookings.map((b) => (
          <span
            key={`label-${b.start}-${b.end}`}
            className="absolute top-0 text-[9px] font-medium text-sky-700 whitespace-nowrap leading-4"
            style={{ left: `${Math.max(0, pct(b.start))}%` }}
          >
            {formatTime(b.start)}–{formatTime(b.end)}
          </span>
        ))}
        {candidateLeft !== null && candidateWidth !== null && candidateWidth > 0 && decision &&
          candidateStart !== null && candidateEnd !== null && (
            <span
              className={[
                'absolute top-0 text-[9px] font-semibold whitespace-nowrap leading-4',
                decision === 'available' ? 'text-emerald-700' : 'text-red-600',
              ].join(' ')}
              style={{ left: `${candidateLeft}%` }}
            >
              {formatTime(candidateStart)}–{formatTime(candidateEnd)}
            </span>
          )}
      </div>

      {/* Track */}
      <div className="relative h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden">
        {/* Hour gridlines */}
        {HOURS.map((h) => (
          <div
            key={h}
            className="absolute top-0 bottom-0 w-px bg-slate-200"
            style={{ left: `${pct(h)}%` }}
          />
        ))}

        {/* Existing bookings */}
        {room.bookings.map((b) => {
          const left = Math.max(0, pct(b.start));
          const width = Math.min(100, pct(b.end)) - left;
          return (
            <div
              key={`block-${b.start}-${b.end}`}
              className="absolute top-1 bottom-1 rounded bg-sky-500/90 shadow-sm"
              style={{ left: `${left}%`, width: `${width}%` }}
              title={`${b.label ?? 'Booked'} • ${formatTime(b.start)}–${formatTime(b.end)}`}
            />
          );
        })}

        {/* Candidate interval */}
        {candidateLeft !== null && candidateWidth !== null && candidateWidth > 0 && decision && (
          <div
            className={[
              'absolute top-0 bottom-0 border-2 border-dashed',
              decision === 'available'
                ? 'border-emerald-500 bg-emerald-400/20'
                : 'border-red-400 bg-red-400/15',
            ].join(' ')}
            style={{ left: `${candidateLeft}%`, width: `${candidateWidth}%` }}
            title={
              candidateStart !== null && candidateEnd !== null
                ? `${formatTime(candidateStart)}–${formatTime(candidateEnd)}`
                : ''
            }
          />
        )}

        {/* Blocked overlay */}
        {room.blocked && (
          <div className="absolute inset-0 bg-red-500/10 flex items-center justify-center text-xs font-semibold text-red-600">
            Room Blocked
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-sky-500/90" /> Existing booking
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded border-2 border-dashed border-emerald-500 bg-emerald-400/20" /> Available request
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded border-2 border-dashed border-red-400 bg-red-400/15" /> Unavailable request
        </span>
      </div>
    </div>
  );
}
