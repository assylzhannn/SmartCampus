import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
  result: { decision: 'available' | 'unavailable'; reasons: string[] } | null;
  parseError: string | null;
  roomName: string;
}

export function ResultCard({ result, parseError, roomName }: Props) {
  if (parseError) {
    return (
      <Card tone="error">
        <AlertCircle className="w-5 h-5" />
        <div>
          <p className="font-semibold">Invalid input</p>
          <p className="text-sm opacity-90">{parseError}</p>
        </div>
      </Card>
    );
  }

  if (!result) return null;

  if (result.decision === 'available') {
    return (
      <Card tone="success">
        <CheckCircle2 className="w-6 h-6" />
        <div>
          <p className="font-semibold text-lg">Available</p>
          <p className="text-sm opacity-90">
            {roomName} is free for the requested time slot.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card tone="error">
      <AlertCircle className="w-6 h-6" />
      <div className="space-y-1">
        <p className="font-semibold text-lg">Unavailable</p>
        <ul className="text-sm opacity-90 space-y-0.5">
          {result.reasons.map((r, i) => (
            <li key={i} className="flex items-start gap-1.5">
              <span className="mt-0.5">•</span>
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

function Card({ tone, children }: { tone: 'success' | 'error'; children: ReactNode }) {
  const styles =
    tone === 'success'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : 'bg-red-50 border-red-200 text-red-800';
  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border px-5 py-4 shadow-sm ${styles}`}
    >
      {children}
    </div>
  );
}
