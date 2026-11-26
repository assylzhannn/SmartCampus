// availability.js — pure deterministic availability check.
// Depends only on validation.js (for reason codes and validators).
// No DOM access. No mutation of the bookings array (AC5).

(function (global) {
  'use strict';

  var V = global.SC_VALIDATION;
  if (!V) {
    throw new Error('validation.js must be loaded before availability.js');
  }

  var REASON = V.REASON;

  // Fixed fictional bookings for 2026-12-10. Never modified.
  // Times are stored as ISO strings + epoch ms for clarity.
  var RAW_BOOKINGS = [
    {
      id: 'B1',
      date: '2026-12-10',
      start: '10:00',
      end: '11:00',
      startMs: Date.UTC(2026, 11, 10, 10, 0, 0),
      endMs: Date.UTC(2026, 11, 10, 11, 0, 0)
    },
    {
      id: 'B2',
      date: '2026-12-10',
      start: '14:00',
      end: '15:30',
      startMs: Date.UTC(2026, 11, 10, 14, 0, 0),
      endMs: Date.UTC(2026, 11, 10, 15, 30, 0)
    }
  ];

  // AC5: freeze the bookings array and each booking object so checks cannot
  // mutate them. Object.freeze is shallow; we freeze elements too.
  var BOOKINGS = Object.freeze(RAW_BOOKINGS.map(function (b) {
    return Object.freeze({
      id: b.id,
      date: b.date,
      start: b.start,
      end: b.end,
      startMs: b.startMs,
      endMs: b.endMs
    });
  }));

  // Returns a fresh shallow copy of the bookings array (AC5 defensive copy).
  function getBookings() {
    return BOOKINGS.slice();
  }

  // Overlap check: bookingStart < newEnd AND bookingEnd > newStart.
  // Touching endpoints (e.g. newEnd === bookingStart) are NOT overlaps.
  function overlaps(booking, newStartMs, newEndMs) {
    return booking.startMs < newEndMs && booking.endMs > newStartMs;
  }

  // Core availability check.
  //
  // Inputs:
  //   startDate   — 'YYYY-MM-DD' string
  //   startTime   — 'HH:MM' string (24h)
  //   durationMin — number of minutes
  //   blocked     — boolean (room blocked checkbox)
  //   nowMs       — epoch ms representing "now" (injected for deterministic tests)
  //
  // Returns { available: boolean, reasonCode: string, message: string }.
  //
  // Check order (strict, per contract):
  //   1. duration valid (number > 0 and <= 120)
  //   2. start must be in the future
  //   3. blocked room
  //   4. overlap with fixed bookings
  function checkAvailability(startDate, startTime, durationMin, blocked, nowMs) {
    // Step 1: duration
    var d = V.validateDuration(durationMin);
    if (!d.ok) {
      return { available: false, reasonCode: d.reasonCode, message: V.messageFor(d.reasonCode) };
    }

    // Parse start into epoch ms. Combine date + time.
    var startMs = parseStart(startDate, startTime);
    if (startMs === null || !isFinite(startMs)) {
      // Treat unparseable start as past (cannot be in the future).
      return { available: false, reasonCode: REASON.INVALID_START_PAST, message: V.messageFor(REASON.INVALID_START_PAST) };
    }

    // Step 2: start in the future
    var s = V.validateStartFuture(startMs, nowMs);
    if (!s.ok) {
      return { available: false, reasonCode: s.reasonCode, message: V.messageFor(s.reasonCode) };
    }

    // Step 3: blocked
    if (blocked) {
      return { available: false, reasonCode: REASON.ROOM_BLOCKED, message: V.messageFor(REASON.ROOM_BLOCKED) };
    }

    // Step 4: overlap. Only bookings on the same date can overlap.
    var newEndMs = startMs + durationMin * 60 * 1000;
    for (var i = 0; i < BOOKINGS.length; i++) {
      var b = BOOKINGS[i];
      if (b.date !== startDate) continue;
      if (overlaps(b, startMs, newEndMs)) {
        return { available: false, reasonCode: REASON.OVERLAP, message: V.messageFor(REASON.OVERLAP) };
      }
    }

    return { available: true, reasonCode: REASON.AVAILABLE, message: V.messageFor(REASON.AVAILABLE) };
  }

  // Parse 'YYYY-MM-DD' + 'HH:MM' into epoch ms (UTC).
  // Returns null if either part is malformed.
  function parseStart(dateStr, timeStr) {
    var dateParts = String(dateStr || '').split('-');
    if (dateParts.length !== 3) return null;
    var y = parseInt(dateParts[0], 10);
    var mo = parseInt(dateParts[1], 10);
    var d = parseInt(dateParts[2], 10);
    if (!isFinite(y) || !isFinite(mo) || !isFinite(d)) return null;

    var timeParts = String(timeStr || '').split(':');
    if (timeParts.length !== 2) return null;
    var h = parseInt(timeParts[0], 10);
    var mi = parseInt(timeParts[1], 10);
    if (!isFinite(h) || !isFinite(mi)) return null;

    // JS months are 0-indexed.
    return Date.UTC(y, mo - 1, d, h, mi, 0);
  }

  global.SC_AVAILABILITY = {
    BOOKINGS: BOOKINGS,
    getBookings: getBookings,
    overlaps: overlaps,
    checkAvailability: checkAvailability,
    parseStart: parseStart
  };
})(typeof window !== 'undefined' ? window : this);
