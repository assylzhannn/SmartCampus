import { AlertCircle, Clock } from 'lucide-react';
import { MAX_DURATION_MINUTES } from '@/lib/booking';

interface Props {
  nowStr: string;
  startStr: string;
  endStr: string;
  onNowChange: (value: string) => void;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  duration: number | null;
  parseError: string | null;
}

export function AvailabilityForm({
  nowStr,
  startStr,
  endStr,
  onNowChange,
  onStartChange,
  onEndChange,
  duration,
  parseError,
}: Props) {
  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        <TimeField label="Current time" value={nowStr} onChange={onNowChange} icon />
        <TimeField label="Start" value={startStr} onChange={onStartChange} />
        <TimeField label="End" value={endStr} onChange={onEndChange} />
      </div>

      <div className="flex items-center gap-2 text-sm">
        <Clock className="w-4 h-4 text-slate-400" />
        <span className="text-slate-500">Duration:</span>
        {duration !== null ? (
          <span
            className={[
              'font-semibold px-2 py-0.5 rounded text-xs',
              duration > MAX_DURATION_MINUTES
                ? 'bg-amber-50 text-amber-700'
                : duration <= 0
                  ? 'bg-red-50 text-red-600'
                  : 'bg-slate-100 text-slate-700',
            ].join(' ')}
          >
            {duration} min{duration > MAX_DURATION_MINUTES && ` (exceeds ${MAX_DURATION_MINUTES} min limit)`}
          </span>
        ) : (
          <span className="text-slate-400 text-xs">—</span>
        )}
      </div>

      {parseError && (
        <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{parseError}</span>
        </div>
      )}
    </>
  );
}

function TimeField({
  label,
  value,
  onChange,
  icon,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  icon?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
      <div className="relative">
        {icon && <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />}
        <input
          type="time"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={[
            'w-full rounded-lg border border-slate-200 text-sm tabular-nums',
            'focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500',
            'py-2 text-slate-800',
            icon ? 'pl-8 pr-2' : 'px-2.5',
          ].join(' ')}
        />
      </div>
    </div>
  );
}
