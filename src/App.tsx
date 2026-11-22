import { CalendarCheck } from 'lucide-react';
import { RoomChecker } from '@/components/RoomChecker';
import { rooms } from '@/data/rooms';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-600 flex items-center justify-center text-white shadow-sm">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">
              Smart Campus Room Availability
            </h1>
            <p className="text-xs text-slate-500">
              Check if a room is free before booking — prototype
            </p>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <RoomChecker rooms={rooms} />
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-4 sm:px-6 pb-8">
        <p className="text-xs text-slate-400 text-center">
          Fictional sample data · Times in 24-hour format (00:00–24:00) · No bookings are saved
        </p>
      </footer>
    </div>
  );
}

export default App;
