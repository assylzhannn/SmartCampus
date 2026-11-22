import { useEffect, useMemo, useState } from 'react';
import { Building2, Sparkles } from 'lucide-react';
import type { Equipment, Room } from '@/types/room';
import { filterRooms } from '@/lib/filtering';
import { evaluateRoomRequest, toBookings } from '@/lib/roomAvailability';
import { currentSystemTime, parseTimeToMinutes } from '@/lib/time';
import { classifyReasons, explainAvailability } from '@/lib/explainAvailability';
import type { ExplainOutput } from '@/lib/explainAvailability';
import { Panel, PanelHeading } from '@/components/Panel';
import { AvailabilityForm } from '@/components/AvailabilityForm';
import { ExistingBookings } from '@/components/ExistingBookings';
import { ExplanationPanel } from '@/components/ExplanationPanel';
import { ResultCard } from '@/components/ResultCard';
import { RoomFilters } from '@/components/RoomFilters';
import { NoMatchingRooms, RoomList } from '@/components/RoomList';
import { RoomTimeline } from '@/components/RoomTimeline';

interface Props {
  rooms: Room[];
}

export function RoomChecker({ rooms }: Props) {
  const [attendees, setAttendees] = useState<string>('');
  const [requiredEquipment, setRequiredEquipment] = useState<Equipment[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>(undefined);
  const [startStr, setStartStr] = useState<string>('14:00');
  const [endStr, setEndStr] = useState<string>('15:00');
  const [nowStr, setNowStr] = useState<string>(() => currentSystemTime());
  const [explanation, setExplanation] = useState<ExplainOutput | null>(null);
  const [explainLoading, setExplainLoading] = useState(false);
  const [explainError, setExplainError] = useState<string | null>(null);

  const nowMin = useMemo(() => parseTimeToMinutes(nowStr), [nowStr]);
  const startMin = useMemo(() => parseTimeToMinutes(startStr), [startStr]);
  const endMin = useMemo(() => parseTimeToMinutes(endStr), [endStr]);

  const filteredRooms = useMemo(
    () =>
      filterRooms(rooms, {
        attendees: Number.parseInt(attendees, 10),
        requiredEquipment,
      }),
    [rooms, attendees, requiredEquipment],
  );

  const selectedRoom: Room | undefined =
    filteredRooms.find((r) => r.id === selectedRoomId) ?? filteredRooms[0];

  const timesValid =
    !Number.isNaN(nowMin) && !Number.isNaN(startMin) && !Number.isNaN(endMin);

  const interval = !Number.isNaN(startMin) && !Number.isNaN(endMin) ? { start: startMin, end: endMin } : null;
  const candidate = timesValid ? interval : null;

  const result = useMemo(() => {
    if (!selectedRoom || !timesValid) return null;
    return evaluateRoomRequest(selectedRoom, { start: startMin, end: endMin, now: nowMin });
  }, [selectedRoom, timesValid, startMin, endMin, nowMin]);

  const toggleEquipment = (item: Equipment) => {
    setRequiredEquipment((prev) =>
      prev.includes(item) ? prev.filter((e) => e !== item) : [...prev, item],
    );
  };

  const parseError = timesValid ? null : 'One or more time values are not in HH:MM format.';

  useEffect(() => {
    setExplanation(null);
    setExplainError(null);
  }, [selectedRoomId, startStr, endStr, nowStr]);

  const duration = interval ? interval.end - interval.start : null;

  const handleExplain = () => {
    if (!selectedRoom || !result || !interval) {
      setExplainError('Select a room and valid time range first.');
      setExplanation(null);
      return;
    }
    setExplainLoading(true);
    setExplainError(null);
    const bookings = toBookings(selectedRoom).map((b) => ({
      start: b.start,
      end: b.end,
      owner: b.owner,
    }));
    const reasonCode = classifyReasons(result.reasons);
    const out = explainAvailability({
      roomName: selectedRoom.name,
      start: interval.start,
      end: interval.end,
      isAvailable: result.decision === 'available',
      reasonCode,
      reasons: result.reasons,
      bookings,
    });
    setExplanation(out);
    setExplainLoading(false);
  };

  return (
    <div className="grid lg:grid-cols-[1fr_1.2fr] gap-6 items-start">
      <div className="space-y-6">
        <RoomFilters
          attendees={attendees}
          onAttendeesChange={setAttendees}
          requiredEquipment={requiredEquipment}
          onToggleEquipment={toggleEquipment}
        />

        {selectedRoom ? (
          <Panel className="p-6 space-y-5">
            <PanelHeading icon={Building2}>Booking Request</PanelHeading>

            <div>
              <span className="block text-sm font-medium text-slate-700 mb-1.5">Room</span>
              <RoomList
                rooms={filteredRooms}
                selectedRoomId={selectedRoom.id}
                onSelect={setSelectedRoomId}
              />
            </div>

            <AvailabilityForm
              nowStr={nowStr}
              startStr={startStr}
              endStr={endStr}
              onNowChange={setNowStr}
              onStartChange={setStartStr}
              onEndChange={setEndStr}
              duration={duration}
              parseError={parseError}
            />
          </Panel>
        ) : (
          <NoMatchingRooms />
        )}
      </div>

      {selectedRoom && (
        <div className="space-y-4">
          <ResultCard result={result} parseError={parseError} roomName={selectedRoom.name} />

          {result && (
            <button
              type="button"
              onClick={handleExplain}
              disabled={explainLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2 text-sm font-medium text-sky-700 transition-colors hover:bg-sky-100 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {explainLoading ? 'Explaining…' : 'Explain availability'}
            </button>
          )}

          {(explanation || explainLoading || explainError) && (
            <ExplanationPanel
              output={explanation}
              loading={explainLoading}
              error={explainError}
            />
          )}

          <Panel className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700">{selectedRoom.name}</h3>
              <span className="text-xs text-slate-400">08:00 – 22:00</span>
            </div>
            <RoomTimeline
              room={selectedRoom}
              candidateStart={interval?.start ?? null}
              candidateEnd={interval?.end ?? null}
              decision={result?.decision ?? null}
            />
          </Panel>

          <ExistingBookings
            roomName={selectedRoom.name}
            bookings={selectedRoom.bookings}
            candidate={candidate}
          />
        </div>
      )}
    </div>
  );
}
