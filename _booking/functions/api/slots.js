import { RULES } from '../../lib/rules.js';
import { busyTimes, freeSlots, json, cors } from '../../lib/cal.js';

export const onRequestOptions = ({ request }) => new Response(null, { status: 204, headers: cors(request) });

export async function onRequestGet({ request, env }) {
  try {
    const now = Date.now();
    const slots = freeSlots(now, await busyTimes(env, now));
    return json(request, { ok: true, tz: RULES.tz, minutes: RULES.minutes, slots });
  } catch (e) {
    console.log('slots failed', String(e));
    return json(request, { ok: false, error: 'Times are not available right now.' }, 503);
  }
}
