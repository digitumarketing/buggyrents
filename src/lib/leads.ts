/* LEADS — storage, GoHighLevel and email for every enquiry the site collects.
 *
 * WHERE LEADS LIVE, AND WHERE THEY MUST NEVER LIVE
 * This repository is PUBLIC on GitHub and Keystatic saves into it, so a guest's name and
 * phone number may never be written to src/content. Leads go to a private Cloudflare D1
 * database bound as LEADS_DB and are read back on /leads/, which checks the CMS login.
 *
 * EVERY OUTSIDE SERVICE IS OPTIONAL
 * No database, no GHL secret or no Resend key each switch off one thing and break nothing
 * else. The guest reaches WhatsApp in every case; that is the promise this file keeps.
 *
 * Setup steps and the list of secrets: docs/LEADS-SETUP.md
 */
export type LeadType = 'form' | 'popup' | 'click' | 'contact';

export type Lead = {
  type: LeadType;
  name: string; phone: string; email: string;
  ride_date: string; buggy: string; message: string; button: string;
  ref_code: string; page_url: string; referrer: string;
  gclid: string; gbraid: string; wbraid: string;
  utm_source: string; utm_medium: string; utm_campaign: string; utm_term: string; utm_content: string;
};

export type LeadRow = Lead & {
  id: number; created_at: string; clicks: number;
  ghl_status: string; email_status: string;
};

type Env = Record<string, any>;

export const AD_KEYS = ['gclid', 'gbraid', 'wbraid'] as const;
export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;

const COLUMNS = [
  'type', 'name', 'phone', 'email', 'ride_date', 'buggy', 'message', 'button', 'ref_code',
  'page_url', 'referrer', ...AD_KEYS, ...UTM_KEYS
] as const;

/* One line of text with nothing in it that could forge a header or a second field. */
export const clean = (v: unknown, max: number) =>
  String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);

export const emptyLead = (type: LeadType): Lead => ({
  type, name: '', phone: '', email: '', ride_date: '', buggy: '', message: '', button: '',
  ref_code: '', page_url: '', referrer: '', gclid: '', gbraid: '', wbraid: '',
  utm_source: '', utm_medium: '', utm_campaign: '', utm_term: '', utm_content: ''
});

/* ------------------------------------------------------------------ database */

/* The table is created by the first request that needs it, so there is no migration step
   to forget. IF NOT EXISTS makes it safe to run on every cold start. */
let ready = false;
export async function leadsDb(env: Env) {
  const db = env.LEADS_DB;
  if (!db) return null;
  if (!ready) {
    await db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL,
        ip_hash TEXT NOT NULL DEFAULT '',
        clicks INTEGER NOT NULL DEFAULT 1,
        ghl_status TEXT NOT NULL DEFAULT '',
        email_status TEXT NOT NULL DEFAULT '',
        ${COLUMNS.map(c => `${c} TEXT NOT NULL DEFAULT ''`).join(', ')}
      )`),
      db.prepare('CREATE INDEX IF NOT EXISTS leads_created ON leads (created_at)'),
      db.prepare('CREATE INDEX IF NOT EXISTS leads_ip ON leads (ip_hash, created_at)'),
      /* One row per visitor code. A second click by the same visitor raises the counter
         on this row instead of adding another, which is also what stops GHL getting a
         second contact for the same person. */
      db.prepare("CREATE UNIQUE INDEX IF NOT EXISTS leads_click_code ON leads (ref_code) WHERE type = 'click'")
    ]);
    ready = true;
  }
  return db;
}

export async function hashIp(ip: string, salt: string) {
  if (!ip) return '';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}|${ip}`));
  return [...new Uint8Array(buf)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}

/* More than this many NEW leads an hour from one address is a script, not a guest. Set
   high because hotel and mobile networks put many real guests behind one address. */
const HOURLY_LIMIT = 40;
export async function overLimit(db: any, ipHash: string) {
  if (!ipHash) return false;
  const since = new Date(Date.now() - 3600_000).toISOString();
  const row = await db.prepare('SELECT COUNT(*) AS n FROM leads WHERE ip_hash = ? AND created_at > ?')
    .bind(ipHash, since).first();
  return Number(row?.n ?? 0) >= HOURLY_LIMIT;
}

/* Returns the row id, and whether this is the first time the lead has been seen. */
export async function saveLead(db: any, lead: Lead, ipHash: string): Promise<{ id: number; isNew: boolean }> {
  const row = await db.prepare(
    `INSERT INTO leads (created_at, ip_hash, ${COLUMNS.join(', ')})
     VALUES (?, ?, ${COLUMNS.map(() => '?').join(', ')})
     ${lead.type === 'click' ? "ON CONFLICT (ref_code) WHERE type = 'click' DO UPDATE SET clicks = clicks + 1" : ''}
     RETURNING id, clicks`
  ).bind(new Date().toISOString(), ipHash, ...COLUMNS.map(c => lead[c])).first();
  return { id: Number(row.id), isNew: Number(row.clicks) === 1 };
}

export const setStatus = (db: any, id: number, col: 'ghl_status' | 'email_status', value: string) =>
  db.prepare(`UPDATE leads SET ${col} = ? WHERE id = ?`).bind(value.slice(0, 200), id).run();

/* -------------------------------------------------------------- GoHighLevel */

const GHL = 'https://services.leadconnectorhq.com';

/* The token is in Cloudflare's Secrets Store, which hands back an object to ask rather than
   the text. A plain secret or a .dev.vars line of the same name works as well. A store that
   cannot be read counts as "not set up" and is logged. */
async function ghlToken(env: Env): Promise<string> {
  const t = env.GHL_TOKEN;
  if (!t || typeof t === 'string') return (t || '').trim();
  try { return String(await t.get()).trim(); } catch (err) { console.error('GHL_TOKEN unreadable', err); return ''; }
}

async function ghl(env: Env, method: string, path: string, body?: unknown) {
  const res = await fetch(GHL + path, {
    method,
    headers: {
      Authorization: `Bearer ${await ghlToken(env)}`,
      Version: 'v3',
      Accept: 'application/json',
      'Content-Type': 'application/json'
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(12_000)
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    const why = Array.isArray(data?.message) ? data.message.join('; ') : data?.message;
    throw new Error(`HTTP ${res.status}${why ? ' ' + why : ''}`);
  }
  return data;
}

/* The four contact fields are found by key or by name, so nobody has to copy field ids
   out of GHL. Remembered for the life of the Worker instance, and only once all four are
   there: a field added later is picked up by the next click rather than after a deploy. */
const FIELDS = {
  gclid: ['contact.gclid', 'gclid'],
  gbraid: ['contact.gbraid', 'gbraid'],
  wbraid: ['contact.wbraid', 'wbraid'],
  ref_code: ['contact.whatsapp_reference_code', 'whatsapp reference code']
} as const;
type FieldKey = keyof typeof FIELDS;
let fieldIds: Record<FieldKey, string> | null = null;

async function ghlFieldIds(env: Env): Promise<Partial<Record<FieldKey, string>>> {
  if (fieldIds) return fieldIds;
  const data = await ghl(env, 'GET', `/locations/${encodeURIComponent(env.GHL_LOCATION_ID)}/customFields?model=contact`);
  const found: Partial<Record<FieldKey, string>> = {};
  for (const f of (data.customFields ?? []) as any[]) {
    const key = String(f.fieldKey ?? '').toLowerCase();
    const name = String(f.name ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
    for (const k of Object.keys(FIELDS) as FieldKey[]) {
      if (!found[k] && f.id && (key === FIELDS[k][0] || name === FIELDS[k][1])) found[k] = String(f.id);
    }
  }
  if (Object.keys(found).length === 4) fieldIds = found as Record<FieldKey, string>;
  return found;
}

/* A WhatsApp button click from an ad becomes a contact named after its code. WhatsApp is
   not connected to this GHL account, so nothing can tell us the message was sent: the team
   reads the code in the guest's message, finds this contact, fills in the name and number
   and changes the contact type, and the GHL workflow then sends the offline conversion. */
async function ghlClickContact(env: Env, lead: Lead): Promise<string> {
  if (!env.GHL_LOCATION_ID || !(await ghlToken(env))) return 'not set up';
  const ids = await ghlFieldIds(env);
  if (!ids.ref_code) return 'failed: field "WhatsApp Reference Code" not found';
  const customFields = [{ id: ids.ref_code, fieldValue: lead.ref_code }];
  const missing: string[] = [];
  for (const k of AD_KEYS) {
    if (!lead[k]) continue;
    if (ids[k]) customFields.push({ id: ids[k]!, fieldValue: lead[k] });
    else missing.push(k);
  }
  /* A contact without its click id can never become an offline conversion, so say so
     instead of creating one that looks fine. */
  if (missing.length) return `failed: field ${missing.join(', ')} not found`;
  const res = await ghl(env, 'POST', '/contacts', {
    locationId: env.GHL_LOCATION_ID,
    firstName: lead.ref_code,
    name: lead.ref_code,
    source: 'WhatsApp Click',
    tags: ['whatsapp click'],
    customFields
  });
  return res?.contact?.id ? 'sent' : 'failed: GHL returned no contact';
}

/* The form and the chat go to an Inbound Webhook workflow, where the client's own
   automation decides what happens to them. */
async function ghlWebhook(env: Env, lead: Lead): Promise<string> {
  if (!env.GHL_WEBHOOK_URL) return 'not set up';
  const [first, ...rest] = lead.name.split(' ');
  const res = await fetch(env.GHL_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      lead_type: { form: 'Booking form', popup: 'WhatsApp chat', contact: 'Contact page', click: '' }[lead.type],
      source: 'buggyrents.com',
      full_name: lead.name, first_name: first, last_name: rest.join(' '),
      phone: lead.phone, email: lead.email, message: lead.message, ride_date: lead.ride_date, buggy: lead.buggy,
      whatsapp_reference_code: lead.ref_code,
      page_url: lead.page_url, referrer: lead.referrer,
      ...Object.fromEntries([...AD_KEYS, ...UTM_KEYS].map(k => [k, lead[k]])),
      submitted_at: new Date().toISOString()
    }),
    signal: AbortSignal.timeout(12_000)
  });
  return res.ok ? 'sent' : `failed: HTTP ${res.status}`;
}

export async function sendToGhl(env: Env, lead: Lead): Promise<string> {
  try {
    return lead.type === 'click' ? await ghlClickContact(env, lead) : await ghlWebhook(env, lead);
  } catch (err) {
    console.error('GHL failed', lead.type, err);
    return `failed: ${err instanceof Error ? err.message : 'network'}`;
  }
}

/* -------------------------------------------------------------------- email */

export async function emailLead(env: Env, lead: Lead): Promise<string> {
  if (!env.RESEND_API_KEY) return 'not set up';
  const inbox = env.CONTACT_INBOX || 'Buggyrents@gmail.com';
  const kind = lead.type === 'form' ? 'Booking request' : 'WhatsApp chat lead';
  const rows: [string, string][] = [
    ['Name', lead.name], ['WhatsApp', lead.phone], ['Ride date', lead.ride_date],
    ['Buggy', lead.buggy], ['Page', lead.page_url], ['Campaign', lead.utm_campaign],
    ['From Google Ads', AD_KEYS.some(k => lead[k]) ? 'yes' : 'no'], ['Ref', lead.ref_code]
  ];
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM || 'Buggy Rents Website <bookings@buggyrents.com>',
        to: [inbox], reply_to: inbox,
        subject: `${kind} from ${lead.name} (${lead.phone})`,
        text: [`${kind} from buggyrents.com`, '',
          ...rows.filter(r => r[1]).map(([k, v]) => `${k}: ${v}`), '',
          'All leads: https://buggyrents.com/leads/'].join('\n')
      }),
      signal: AbortSignal.timeout(12_000)
    });
    if (!res.ok) { console.error('Resend rejected a lead', res.status, await res.text()); return `failed: HTTP ${res.status}`; }
    return 'sent';
  } catch (err) {
    console.error('Lead email failed', err);
    return 'failed: network';
  }
}

/* -------------------------------------------------------------------- login */

/* /leads/ is opened with the CMS login. Keystatic keeps the GitHub token in a cookie, and
   the question asked of GitHub is "can this person WRITE to our repository", not "is this
   a valid login": the repository is public, so every GitHub user on earth can read it. */
export async function cmsUser(request: Request): Promise<'ok' | 'signed-out' | 'no-access'> {
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)keystatic-gh-access-token=([^;]+)/);
  if (!m) return 'signed-out';
  let token = '';
  try { token = decodeURIComponent(m[1]); } catch { return 'signed-out'; }
  if (!/^[\w.-]{10,400}$/.test(token)) return 'signed-out';
  try {
    const res = await fetch('https://api.github.com/repos/digitumarketing/buggyrents', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'buggyrents-leads'
      },
      signal: AbortSignal.timeout(10_000)
    });
    if (res.status === 401) return 'signed-out';
    if (!res.ok) return 'no-access';
    const repo: any = await res.json();
    return repo?.permissions?.push === true ? 'ok' : 'no-access';
  } catch {
    return 'no-access';
  }
}
