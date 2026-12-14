// Google Calendar access and the slot maths for the booking page. Runs in Cloudflare Pages Functions.
// Secrets (set with wrangler, never in the repo): GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, CAL_ID.
import { RULES } from './rules.js';

const ORIGINS = ['https://automait.au', 'https://www.automait.au'];

export function cors(request) {
  const o = request.headers.get('Origin') || '';
  const h = { 'Vary': 'Origin', 'Cache-Control': 'no-store' };
  if (ORIGINS.includes(o)) Object.assign(h, { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' });
  return h;
}

export function json(request, body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors(request) } });
}

// ── time zone helpers (Workers have Intl, no tz database lookups needed) ──
const fmtCache = {};
function parts(ms, tz) {
  const f = fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat('en-AU', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  const o = {}; for (const p of f.formatToParts(new Date(ms))) o[p.type] = p.value;
  return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second };
}
function offsetMin(ms, tz) { const p = parts(ms, tz); return (Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - ms) / 60000; }
export function zoned(y, m, d, h, mi, tz) {
  const guess = Date.UTC(y, m - 1, d, h, mi);
  let t = guess - offsetMin(guess, tz) * 60000;
  const o2 = offsetMin(t, tz); t = guess - o2 * 60000;
  return t;
}
const ymd = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
function addDays(y, m, d, n) { const t = new Date(Date.UTC(y, m - 1, d + n)); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; }
const weekday = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();
const isWorkDay = (y, m, d, R) => R.days.includes(weekday(y, m, d)) && !R.blocked.includes(ymd(y, m, d));

// Every free start time from the next business day to the horizon, grouped by Melbourne date.
export function freeSlots(nowMs, busy, R = RULES) {
  const tz = R.tz, today = parts(nowMs, tz);
  let [y, m, d] = [today.y, today.m, today.d], n = 0, k = 0;
  while (n < R.noticeBusinessDays) { [y, m, d] = addDays(y, m, d, 1); k++; if (isWorkDay(y, m, d, R)) n++; }
  const [sh, sm] = R.start.split(':').map(Number), [eh, em] = R.end.split(':').map(Number);
  const B = busy.map(b => [Date.parse(b.start), Date.parse(b.end)]);
  const out = [];
  for (; k <= R.horizonDays; k++, [y, m, d] = addDays(y, m, d, 1)) {
    if (!isWorkDay(y, m, d, R)) continue;
    const dayEnd = zoned(y, m, d, eh, em, tz), times = [];
    for (let t = zoned(y, m, d, sh, sm, tz); t + R.minutes * 60000 <= dayEnd; t += R.step * 60000) {
      const a = t - R.buffer * 60000, b = t + (R.minutes + R.buffer) * 60000;
      if (t > nowMs && !B.some(([s, e]) => s < b && e > a)) times.push(new Date(t).toISOString());
    }
    if (times.length) out.push({ date: ymd(y, m, d), times });
  }
  return out;
}

export function horizon(nowMs, R = RULES) {
  return { timeMin: new Date(nowMs).toISOString(), timeMax: new Date(nowMs + (R.horizonDays + 2) * 86400000).toISOString() };
}

// ── Google ──
let cached = { token: '', exp: 0 };
async function accessToken(env) {
  if (cached.token && Date.now() < cached.exp - 60000) return cached.token;
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, refresh_token: env.GOOGLE_REFRESH_TOKEN, grant_type: 'refresh_token' }),
  });
  if (!r.ok) throw new Error('google token ' + r.status);
  const j = await r.json(); cached = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return cached.token;
}

export async function busyTimes(env, nowMs) {
  const { timeMin, timeMax } = horizon(nowMs);
  const r = await fetch('https://www.googleapis.com/calendar/v3/freeBusy', {
    method: 'POST', headers: { Authorization: 'Bearer ' + await accessToken(env), 'Content-Type': 'application/json' },
    body: JSON.stringify({ timeMin, timeMax, timeZone: RULES.tz, items: [{ id: env.CAL_ID }] }),
  });
  if (!r.ok) throw new Error('freebusy ' + r.status);
  const j = await r.json(), cal = j.calendars && j.calendars[env.CAL_ID];
  if (!cal || (cal.errors && cal.errors.length)) throw new Error('freebusy calendar error');
  return cal.busy || [];
}

export async function createEvent(env, ev) {
  const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(env.CAL_ID)}/events?sendUpdates=all&conferenceDataVersion=1`;
  const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + await accessToken(env), 'Content-Type': 'application/json' }, body: JSON.stringify(ev) });
  if (!r.ok) throw new Error('insert ' + r.status);
  return r.json();
}

export function melbourneLabel(iso) {
  return new Intl.DateTimeFormat('en-AU', { timeZone: RULES.tz, weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
}
