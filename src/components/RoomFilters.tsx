import { SlidersHorizontal } from 'lucide-react';
import { EQUIPMENT_LABELS, EQUIPMENT_ORDER } from '@/data/equipmentLabels';
import type { Equipment } from '@/types/room';
import { Panel, PanelHeading } from '@/components/Panel';

interface Props {
  attendees: string;
  onAttendeesChange: (value: string) => void;
  requiredEquipment: Equipment[];
  onToggleEquipment: (item: Equipment) => void;
}

export function RoomFilters({
  attendees,
  onAttendeesChange,
  requiredEquipment,
  onToggleEquipment,
}: Props) {
  return (
    <Panel className="p-6 space-y-5">
      <PanelHeading icon={SlidersHorizontal}>Requirements</PanelHeading>

      <div>
        <label htmlFor="attendees" className="block text-sm font-medium text-slate-700 mb-1.5">
          Attendees
        </label>
        <input
          id="attendees"
          type="number"
          min={1}
          inputMode="numeric"
          placeholder="Any"
          value={attendees}
          onChange={(e) => onAttendeesChange(e.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
        />
      </div>

      <fieldset>
        <legend className="block text-sm font-medium text-slate-700 mb-1.5">Equipment</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {EQUIPMENT_ORDER.map((item) => {
            const checked = requiredEquipment.includes(item);
            return (
              <label
                key={item}
                className={[
                  'flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors',
                  checked
                    ? 'border-sky-500 bg-sky-50 text-sky-900'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50',
                ].join(' ')}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleEquipment(item)}
                  className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                {EQUIPMENT_LABELS[item]}
              </label>
            );
          })}
        </div>
      </fieldset>
    </Panel>
  );
}
