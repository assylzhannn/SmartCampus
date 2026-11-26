// ui.js — display only. Reads from validation.js + availability.js.
// Never uses innerHTML. All output is via textContent.
// No business logic lives here.

(function (global) {
  'use strict';

  var V = global.SC_VALIDATION;
  var A = global.SC_AVAILABILITY;
  if (!V || !A) {
    throw new Error('validation.js and availability.js must be loaded before ui.js');
  }

  // Format a result object into a plain-text summary for display.
  function formatResult(result) {
    var lines = [];
    lines.push('Available: ' + (result.available ? 'yes' : 'no'));
    lines.push('Reason: ' + result.reasonCode);
    lines.push('Message: ' + result.message);
    return lines.join('\n');
  }

  // Render a result into a given element using textContent only.
  function renderResult(el, result) {
    if (!el) return;
    el.textContent = formatResult(result);
    // Toggle a CSS class for styling based on availability.
    el.classList.remove('sc-available', 'sc-unavailable');
    el.classList.add(result.available ? 'sc-available' : 'sc-unavailable');
  }

  // Read the form inputs and return a params object, or null if elements missing.
  function readForm(form) {
    if (!form) return null;
    var startDate = form.elements['start-date'].value;
    var startTime = form.elements['start-time'].value;
    var duration = parseFloat(form.elements['duration'].value);
    var blocked = form.elements['blocked'].checked;

    return {
      startDate: startDate,
      startTime: startTime,
      durationMin: duration,
      blocked: blocked,
      // "now" is the real wall clock for the live UI.
      nowMs: Date.now()
    };
  }

  // Wire up the form submit handler.
  function init(formEl, outputEl) {
    if (!formEl || !outputEl) return;
    formEl.addEventListener('submit', function (e) {
      e.preventDefault();
      var params = readForm(formEl);
      if (!params) {
        outputEl.textContent = 'Could not read form inputs.';
        return;
      }
      var result = A.checkAvailability(
        params.startDate,
        params.startTime,
        params.durationMin,
        params.blocked,
        params.nowMs
      );
      renderResult(outputEl, result);
    });
  }

  global.SC_UI = {
    formatResult: formatResult,
    renderResult: renderResult,
    readForm: readForm,
    init: init
  };
})(typeof window !== 'undefined' ? window : this);
