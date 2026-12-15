// Visit pings from Site scout concept previews (https://ss-<name>.pages.dev).
// Cookie-free: the preview sends {site, event, seconds, screen, scroll}; we add Cloudflare's country/city/network
// and a salted hash of the IP (never the IP itself), then hand it to a private ntfy topic that the Site scout box
// polls every minute (visits.py). The box decides what is a real person, what is a mail scanner and what is us.
const SITE = /^ss-[a-z0-9-]{1,60}$/;
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

function originOk(origin, site) {
  try {
    const h = new URL(origin).hostname;
    return h === site + '.pages.dev' || h.endsWith('.' + site + '.pages.dev');
  } catch { return false; }
}

function headers(request) {
  const o = request.headers.get('Origin') || '';
  const h = { 'Cache-Control': 'no-store', 'Vary': 'Origin' };
  if (/^https:\/\/([a-z0-9-]+\.)?ss-[a-z0-9-]+\.pages\.dev$/.test(o)) Object.assign(h, { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' });
  return h;
}

async function ipHash(ip, salt) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + '|' + ip));
  return [...new Uint8Array(d)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
}

export const onRequestOptions = ({ request }) => new Response(null, { status: 204, headers: headers(request) });

export async function onRequestPost({ request, env, waitUntil }) {
  // X-Visit-Debug (= the salt) makes each step report back; only the box knows the salt.
  const dbg = !!env.VISIT_SALT && request.headers.get('X-Visit-Debug') === env.VISIT_SALT;
  const done = (why) => dbg ? new Response('STOP ' + why, { status: 200 }) : new Response(null, { status: 204, headers: headers(request) });
  if (!env.VISIT_TOPIC || !env.VISIT_SALT) return done('secrets');
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 2000)); } catch (e) { return done('parse ' + e); }
  const site = clean(b.s, 64);
  const origin = request.headers.get('Origin') || '';
  if (!SITE.test(site) || !originOk(origin, site)) return done('site/origin ' + site + ' ' + origin);
  const cf = request.cf || {};
  const ev = {
    site, e: ['open', 'leave'].includes(b.e) ? b.e : 'open', v: clean(b.v, 24),
    sec: Math.max(0, Math.min(86400, Number(b.t) || 0)), scroll: Math.max(0, Math.min(100, Number(b.d) || 0)),
    how: clean(b.how, 16), w: Number(b.w) || 0, h: Number(b.h) || 0, tz: clean(b.tz, 40), touch: !!b.touch,
    ref: clean(b.r, 120), ua: clean(request.headers.get('User-Agent'), 220),
    country: clean(cf.country, 4), region: clean(cf.region, 40), city: clean(cf.city, 40),
    asn: Number(cf.asn) || 0, org: clean(cf.asOrganization, 80),
    ip: await ipHash(request.headers.get('CF-Connecting-IP') || '', env.VISIT_SALT), at: Date.now(),
  };
  const send = fetch('https://ntfy.sh/' + env.VISIT_TOPIC, { method: 'POST', body: JSON.stringify(ev) });
  if (dbg) {
    try { const r = await send; return new Response('SENT ' + r.status + ' ' + (await r.text()).slice(0, 300), { status: 200 }); }
    catch (e) { return new Response('ERR ' + e, { status: 200 }); }
  }
  waitUntil(send.catch(() => {}));
  return done('ok');
}
