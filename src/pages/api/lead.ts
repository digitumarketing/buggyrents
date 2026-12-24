/* POST /api/lead — the booking form, the WhatsApp chat and ad clicks on WhatsApp buttons.
 *
 * Answers as soon as the lead is safe, then talks to GHL and email in the background, so a
 * guest never waits on somebody else's server before WhatsApp opens. `saved` in the reply
 * is what lets the page count a conversion: it is true only when the lead really is kept.
 */
import type { APIRoute } from 'astro';
import {
  AD_KEYS, UTM_KEYS, clean, emptyLead, leadsDb, hashIp, overLimit, saveLead, setStatus,
  sendToGhl, emailLead, type LeadType
} from '@/lib/leads';

export const prerender = false;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(new Date());

export const POST: APIRoute = async ({ request, locals, url }) => {
  const runtime = (locals as any)?.runtime;
  const env = runtime?.env ?? {};

  /* Browsers send Origin on every POST. Another site posting here is not our visitor. */
  const origin = request.headers.get('origin');
  if (origin !== url.origin) return json({ ok: false, reason: 'origin' }, 403);

  let d: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > 12_000) return json({ ok: false, reason: 'too-big' }, 413);
    d = JSON.parse(text);
    if (!d || typeof d !== 'object') throw new Error();
  } catch { return json({ ok: false, reason: 'bad-body' }, 400); }

  /* NO HONEYPOT HERE, and do not add one back. The hidden website_url field was filled in by
     guests' own browsers (autofill), and on 24 Dec 2026 two real submissions were thrown away
     with an answer that looked like success. An open page may still send the field: ignore it.
     Bots are held off by the Origin check, the strict phone format and the hourly limit. */

  const type = d.type as LeadType;
  if (!['form', 'popup', 'click'].includes(type)) return json({ ok: false, reason: 'type' }, 400);

  const lead = emptyLead(type);
  lead.name = clean(d.name, 80);
  lead.phone = clean(d.phone, 20);
  lead.ride_date = clean(d.ride_date, 10);
  lead.buggy = clean(d.buggy, 80);
  lead.button = clean(d.button, 120);
  lead.page_url = clean(d.page_url, 500);
  lead.referrer = clean(d.referrer, 500);
  const code = clean(d.ref_code, 12);
  lead.ref_code = /^BR-[A-Z0-9]{5}$/.test(code) ? code : '';
  for (const k of [...AD_KEYS, ...UTM_KEYS]) lead[k] = clean(d[k], 300);

  if (type === 'click') {
    if (!lead.ref_code || !AD_KEYS.some(k => lead[k])) return json({ ok: false, reason: 'missing-fields' }, 400);
  } else {
    if (!lead.name || !/^\+[1-9]\d{7,14}$/.test(lead.phone)) return json({ ok: false, reason: 'missing-fields' }, 400);
    if (type === 'form' && (!/^\d{4}-\d{2}-\d{2}$/.test(lead.ride_date) || lead.ride_date < today())) {
      return json({ ok: false, reason: 'date' }, 400);
    }
  }

  let db: any = null, id = 0, isNew = true;
  try {
    db = await leadsDb(env);
    if (db) {
      const ip = await hashIp(request.headers.get('cf-connecting-ip') || '', 'buggyrents');
      if (await overLimit(db, ip)) return json({ ok: false, reason: 'limit' }, 429);
      ({ id, isNew } = await saveLead(db, lead, ip));
    }
  } catch (err) {
    console.error('Lead not stored', err);
    db = null;
  }
  const stored = id > 0;

  const work = (async () => {
    if (!isNew) return false;
    const [g, e] = await Promise.all([
      sendToGhl(env, lead),
      type === 'click' ? Promise.resolve('') : emailLead(env, lead)
    ]);
    if (stored) {
      await setStatus(db, id, 'ghl_status', g).catch(() => {});
      if (e) await setStatus(db, id, 'email_status', e).catch(() => {});
    }
    return g === 'sent' || e === 'sent';
  })();

  if (stored) {
    if (runtime?.ctx?.waitUntil) runtime.ctx.waitUntil(work); else await work;
    return json({ ok: true, saved: true });
  }
  /* No database, so the email or GHL is the only copy: wait and report honestly. */
  const kept = await work;
  return json({ ok: kept, saved: kept });
};
