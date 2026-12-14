import { RULES } from '../../lib/rules.js';
import { busyTimes, freeSlots, createEvent, json, cors, melbourneLabel } from '../../lib/cal.js';

export const onRequestOptions = ({ request }) => new Response(null, { status: 204, headers: cors(request) });

const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const cleanBlock = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max);
const EMAIL = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[a-z]{2,}$/i;

// Phone alert to the owner's ntfy topic: time and call type only (the visitor's details stay in the calendar).
function alertOwner(env, when, mode) {
  if (!env.NTFY_TOPIC) return Promise.resolve();
  return fetch('https://ntfy.sh/' + env.NTFY_TOPIC, {
    method: 'POST', body: `${when}, ${mode === 'phone' ? 'phone call' : 'Google Meet'}. Details are in the hello@ calendar.`,
    headers: { Title: 'New free chat booked', Tags: 'calendar', Priority: 'high', Click: 'https://calendar.google.com/' },
  }).catch(() => {});
}

export async function onRequestPost({ request, env, waitUntil }) {
  if (!cors(request)['Access-Control-Allow-Origin']) return json(request, { ok: false, error: 'Not allowed.' }, 403);
  let b; try { b = await request.json(); } catch { return json(request, { ok: false, error: 'Something went wrong. Please try again.' }, 400); }
  // spam guards: a hidden field people never fill, and forms sent faster than a person could
  if (clean(b.website, 200) || !(Number(b.elapsed) > 2500)) return json(request, { ok: false, error: 'Please try again.' }, 400);
  const name = clean(b.name, 80), email = clean(b.email, 254), phone = clean(b.phone, 30), business = clean(b.business, 120);
  const what = cleanBlock(b.what, 1200), mode = b.mode === 'phone' ? 'phone' : 'meet', slot = clean(b.slot, 40);
  const errs = {};
  if (name.length < 2) errs.name = 'Please add your name.';
  if (!EMAIL.test(email)) errs.email = 'Please check your email address.';
  if (mode === 'phone' && phone.replace(/\D/g, '').length < 8) errs.phone = 'Please add a phone number we can call.';
  if (!slot) errs.slot = 'Please pick a time.';
  if (Object.keys(errs).length) return json(request, { ok: false, errors: errs }, 422);
  try {
    const now = Date.now();
    const free = freeSlots(now, await busyTimes(env, now)).flatMap(d => d.times);
    if (!free.includes(slot)) return json(request, { ok: false, taken: true, error: 'That time was just taken. Please pick another.' }, 409);
    const end = new Date(Date.parse(slot) + RULES.minutes * 60000).toISOString();
    const lines = [
      'Free chat booked on automait.au', '',
      `Name: ${name}`, `Email: ${email}`, `Phone: ${phone || 'not given'}`, `Business: ${business || 'not given'}`,
      `Call: ${mode === 'phone' ? 'phone call to ' + phone : 'Google Meet'}`, '',
      'What manual work takes up their week:', what || '(not given)',
    ];
    const ev = {
      summary: `Free chat: ${name}${business ? ' (' + business + ')' : ''}`,
      description: lines.join('\n'),
      start: { dateTime: slot, timeZone: RULES.tz }, end: { dateTime: end, timeZone: RULES.tz },
      attendees: [{ email, displayName: name }],
      reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 30 }, { method: 'email', minutes: 120 }] },
      guestsCanInviteOthers: false, guestsCanSeeOtherGuests: false,
    };
    if (mode === 'phone') ev.location = 'Phone: ' + phone;
    else ev.conferenceData = { createRequest: { requestId: crypto.randomUUID(), conferenceSolutionKey: { type: 'hangoutsMeet' } } };
    const made = await createEvent(env, ev);
    waitUntil(alertOwner(env, melbourneLabel(slot), mode));
    return json(request, { ok: true, when: melbourneLabel(slot), mode, meet: made.hangoutLink || '' });
  } catch (e) {
    console.log('book failed', String(e));
    return json(request, { ok: false, error: "We couldn't book that just now. Please email hello@automait.au and we'll sort a time." }, 503);
  }
}
