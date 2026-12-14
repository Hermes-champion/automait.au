/* AUTOMAIT booking page: free times from the hello@automait.au calendar (via automait-book.pages.dev), then book. */
(function () {
  'use strict';
  var root = document.getElementById('bk'); if (!root) return;
  var API = root.getAttribute('data-api'), TZ = 'Australia/Melbourne', t0 = Date.now();
  var daysEl = document.getElementById('bkDays'), timesEl = document.getElementById('bkTimes'), form = document.getElementById('bkForm');
  var chosenEl = document.getElementById('bkChosen'), go = form.querySelector('.bk-go'), done = document.getElementById('bkDone');
  var slots = [], day = null, slot = null;
  var fDay = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
  var fTime = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, hour: 'numeric', minute: '2-digit' });
  var fLong = new Intl.DateTimeFormat('en-AU', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function noon(d) { return new Date(d + 'T02:00:00Z'); }   // midday-ish in Melbourne, for the day label
  function fail(msg) { timesEl.innerHTML = '<p class="bk-msg">' + esc(msg) + ' <a href="mailto:hello@automait.au?subject=Free%20chat">Email hello@automait.au</a> and we\'ll sort a time.</p>'; }

  function load(keep) {
    fetch(API + '/api/slots', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) return fail(j.error || 'Times are not available right now.');
      slots = j.slots || [];
      if (!slots.length) { daysEl.innerHTML = ''; return fail('There are no free times in the next three weeks.'); }
      if (!keep || !slots.some(function (d) { return d.date === day; })) day = slots[0].date;
      drawDays(); drawTimes();
    }).catch(function () { fail('Times are not available right now.'); });
  }
  function drawDays() {
    daysEl.innerHTML = slots.map(function (d) {
      var p = fDay.formatToParts(noon(d.date)), wd = '', dd = '', mm = '';
      p.forEach(function (x) { if (x.type === 'weekday') wd = x.value; if (x.type === 'day') dd = x.value; if (x.type === 'month') mm = x.value; });
      return '<button type="button" role="tab" class="bk-day" aria-selected="' + (d.date === day) + '" data-day="' + d.date + '"><small>' + esc(wd) + '</small><b>' + esc(dd) + '</b><small>' + esc(mm) + '</small></button>';
    }).join('');
  }
  function drawTimes() {
    var d = slots.filter(function (x) { return x.date === day; })[0]; if (!d) return;
    timesEl.innerHTML = '<div class="bk-grid">' + d.times.map(function (t) {
      return '<button type="button" class="bk-time" aria-pressed="' + (t === slot) + '" data-t="' + t + '">' + esc(fTime.format(new Date(t))) + '</button>';
    }).join('') + '</div>';
  }
  function pick(t) {
    slot = t; drawTimes();
    chosenEl.textContent = fLong.format(new Date(t)) + ' (Melbourne time)'; chosenEl.classList.add('on');
    go.disabled = false; err('slot', '');
  }
  function err(k, m) { var e = form.querySelector('[data-err="' + k + '"]'); if (e) e.textContent = m || ''; }

  daysEl.addEventListener('click', function (e) { var b = e.target.closest('[data-day]'); if (!b) return; day = b.getAttribute('data-day'); drawDays(); drawTimes(); });
  timesEl.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) pick(b.getAttribute('data-t')); });
  form.addEventListener('change', function (e) { if (e.target.name === 'mode') document.getElementById('bkPhoneOpt').textContent = e.target.value === 'phone' ? '(needed for a phone call)' : '(optional)'; });

  form.addEventListener('submit', function (e) {
    e.preventDefault(); ['name', 'email', 'phone', 'slot'].forEach(function (k) { err(k, ''); });
    if (!slot) { err('slot', 'Please pick a time first.'); return; }
    var f = new FormData(form), body = { slot: slot, elapsed: Date.now() - t0 };
    ['name', 'email', 'phone', 'business', 'what', 'mode', 'website'].forEach(function (k) { body[k] = f.get(k) || ''; });
    go.disabled = true; go.textContent = 'Booking…';
    fetch(API + '/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).then(function (j) {
        if (j.ok) {
          form.hidden = true; root.querySelector('.bk-pick').hidden = true; done.hidden = false;
          document.getElementById('bkWhen').textContent = j.when;
          document.getElementById('bkDoneP').textContent = (j.mode === 'phone' ? 'We\'ll call you on ' + body.phone + '. ' : 'The Google Meet link is in your invite. ') +
            'A calendar invite is on its way to ' + body.email + '. Need to change it? Reply to the invite or email hello@automait.au.';
          done.focus(); return;
        }
        if (j.errors) Object.keys(j.errors).forEach(function (k) { err(k, j.errors[k]); });
        else err('slot', j.error || 'Something went wrong. Please try again.');
        if (j.taken) { slot = null; chosenEl.textContent = 'No time picked yet'; chosenEl.classList.remove('on'); load(true); }
        go.disabled = !slot; go.textContent = 'Book the chat';
      }).catch(function () { err('slot', 'We couldn\'t reach the booking system. Please email hello@automait.au.'); go.disabled = false; go.textContent = 'Book the chat'; });
  });
  load(false);
})();
