// validation.js — pure deterministic validation functions.
// No DOM access. No side effects. No imports of ui.js.

(function (global) {
  'use strict';

  // Reason codes shared across layers.
  var REASON = {
    AVAILABLE: 'AVAILABLE',
    INVALID_DURATION: 'INVALID_DURATION',
    INVALID_START_PAST: 'INVALID_START_PAST',
    ROOM_BLOCKED: 'ROOM_BLOCKED',
    OVERLAP: 'OVERLAP'
  };

  var MAX_DURATION = 120;

  // Human-readable messages for each reason code.
  var MESSAGES = {};
  MESSAGES[REASON.AVAILABLE] = 'The room is available for the requested time.';
  MESSAGES[REASON.INVALID_DURATION] = 'Duration must be a number greater than 0 and at most 120 minutes.';
  MESSAGES[REASON.INVALID_START_PAST] = 'The start date and time must be in the future.';
  MESSAGES[REASON.ROOM_BLOCKED] = 'The room is blocked and cannot be booked.';
  MESSAGES[REASON.OVERLAP] = 'The requested time overlaps an existing booking.';

  // AC: duration must be a number > 0 and <= 120.
  // Returns { ok: boolean, reasonCode: string|null }.
  function validateDuration(durationMinutes) {
    if (typeof durationMinutes !== 'number' || !isFinite(durationMinutes)) {
      return { ok: false, reasonCode: REASON.INVALID_DURATION };
    }
    if (durationMinutes <= 0 || durationMinutes > MAX_DURATION) {
      return { ok: false, reasonCode: REASON.INVALID_DURATION };
    }
    return { ok: true, reasonCode: null };
  }

  // AC: start must be in the future. `now` is injected for deterministic tests.
  // startMs and nowMs are epoch milliseconds.
  function validateStartFuture(startMs, nowMs) {
    if (typeof startMs !== 'number' || !isFinite(startMs)) {
      return { ok: false, reasonCode: REASON.INVALID_START_PAST };
    }
    if (typeof nowMs !== 'number' || !isFinite(nowMs)) {
      return { ok: false, reasonCode: REASON.INVALID_START_PAST };
    }
    // Strict: a start equal to "now" is considered past (must be future).
    if (startMs <= nowMs) {
      return { ok: false, reasonCode: REASON.INVALID_START_PAST };
    }
    return { ok: true, reasonCode: null };
  }

  // Format a reason code into a human-readable message (AC6).
  function messageFor(reasonCode) {
    return MESSAGES[reasonCode] || 'Unknown result.';
  }

  global.SC_VALIDATION = {
    REASON: REASON,
    MAX_DURATION: MAX_DURATION,
    MESSAGES: MESSAGES,
    validateDuration: validateDuration,
    validateStartFuture: validateStartFuture,
    messageFor: messageFor
  };
})(typeof window !== 'undefined' ? window : this);
