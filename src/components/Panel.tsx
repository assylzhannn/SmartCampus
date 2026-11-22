import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function Panel({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function PanelHeading({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-slate-800">
      <Icon className="w-5 h-5 text-sky-600" />
      <h2 className="text-lg font-semibold">{children}</h2>
    </div>
  );
}
