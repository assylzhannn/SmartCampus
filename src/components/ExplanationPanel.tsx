import { Sparkles, Info } from 'lucide-react';
import type { ExplainOutput } from '@/lib/explainAvailability';
import { Panel } from '@/components/Panel';

interface Props {
  output: ExplainOutput | null;
  loading: boolean;
  error: string | null;
}

export function ExplanationPanel({ output, loading, error }: Props) {
  return (
    <Panel className="p-5 space-y-3">
      <div className="flex items-center gap-2 text-slate-700">
        <Sparkles className="w-4 h-4 text-sky-600" />
        <h3 className="text-sm font-semibold">AI explanation</h3>
        <span className="text-[10px] font-normal text-slate-400">generated · advisory</span>
      </div>

      {loading && (
        <p className="text-sm text-slate-500 animate-pulse">Generating explanation…</p>
      )}

      {!loading && error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {!loading && !error && output && (
        <p className="text-sm text-slate-700 leading-relaxed">{output.explanation}</p>
      )}

      {!loading && !error && !output && (
        <p className="text-sm text-slate-400">Select a room and time, then choose &quot;Explain availability&quot; for a plain-language summary.</p>
      )}

      <div className="flex items-start gap-1.5 text-[11px] text-slate-400 pt-1 border-t border-slate-100">
        <Info className="w-3 h-3 mt-0.5 shrink-0" />
        <span>
          This text is generated from the room data. It does not confirm or create a booking.
          The availability result above is authoritative.
        </span>
      </div>
    </Panel>
  );
}
