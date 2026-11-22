import { DoorClosed, Users } from 'lucide-react';
import { EQUIPMENT_LABELS } from '@/data/equipmentLabels';
import type { Room } from '@/types/room';

interface Props {
  rooms: Room[];
  selectedRoomId: string | undefined;
  onSelect: (roomId: string) => void;
}

export function RoomList({ rooms, selectedRoomId, onSelect }: Props) {
  return (
    <div className="grid sm:grid-cols-2 gap-2">
      {rooms.map((r) => {
        const active = r.id === selectedRoomId;
        return (
          <button
            key={r.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(r.id)}
            className={[
              'flex flex-col gap-2 rounded-xl border px-3 py-2.5 text-left transition-all',
              active
                ? 'border-sky-500 bg-sky-50 ring-1 ring-sky-500'
                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50',
            ].join(' ')}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-800 truncate">{r.name}</div>
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                  <Users className="w-3 h-3" /> {r.capacity}
                </div>
              </div>
              {r.blocked && (
                <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-semibold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                  <DoorClosed className="w-3 h-3" /> Blocked
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              {r.equipment.map((item) => (
                <span
                  key={item}
                  className="text-[10px] font-medium text-slate-600 bg-slate-100 rounded px-1.5 py-0.5"
                >
                  {EQUIPMENT_LABELS[item]}
                </span>
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function NoMatchingRooms() {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-6 text-center">
      <DoorClosed className="w-6 h-6 mx-auto text-slate-400" />
      <p className="mt-3 text-sm text-slate-600">
        No rooms match these requirements. Try fewer attendees or fewer equipment items.
      </p>
    </div>
  );
}
