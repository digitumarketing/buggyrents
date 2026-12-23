/* Browser half of the lead system. Runs on every page, imported by Base.astro, and stays
 * silent unless the visitor came from a Google ad.
 *
 * 1. Remembers which ad brought this visitor for 30 days, which is how long Google Ads
 *    itself credits a click by default. They can leave the landing page through the menu,
 *    or come back tomorrow, and still be known as an ad visitor.
 * 2. Gives an ad visitor ONE reference code, e.g. BR-KM3P7, and adds it to the message of
 *    every WhatsApp button they press. A visitor with no ad click id gets no code.
 * 3. Sends leads to /api/lead.
 */
const KEY = 'br_ad';
const KEEP = 30 * 86_400_000;
const AD = ['gclid', 'gbraid', 'wbraid'];
const ALL = [...AD, 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

type Attr = Record<string, string>;
type Saved = { t: number; a: Attr; ref: string };

declare global {
  interface Window {
    brLead?: (name: string, extra?: Record<string, string>, done?: () => void) => void;
    brAttr?: () => Attr;
  }
}

/* No 0/O, 1/I/L, 5/S or 8/B: staff read this off a phone and type it into GHL search. */
const LETTERS = 'ACDEFGHJKMNPQRTUVWXYZ234679';
const newCode = () => {
  const n = crypto.getRandomValues(new Uint32Array(5));
  return 'BR-' + Array.from(n, v => LETTERS[v % LETTERS.length]).join('');
};

function load(): Saved {
  let s: Saved = { t: 0, a: {}, ref: '' };
  try {
    const old = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (old && Date.now() - old.t < KEEP) s = old;
  } catch { /* storage blocked: this page view still works from the URL */ }

  const q = new URLSearchParams(location.search);
  const now: Attr = {};
  for (const k of ALL) { const v = (q.get(k) || '').trim().slice(0, 300); if (v) now[k] = v; }
  const isAd = AD.some(k => now[k]);

  /* A fresh ad click replaces everything. Bare UTMs never overwrite an ad click. */
  if (isAd && AD.some(k => (now[k] || '') !== (s.a[k] || ''))) s = { t: Date.now(), a: now, ref: newCode() };
  else if (!isAd && Object.keys(now).length && !s.ref) s = { t: Date.now(), a: now, ref: '' };

  if (s.t) try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* as above */ }
  return s;
}
const saved = load();

const attribution = (): Attr => ({
  ...saved.a, ref_code: saved.ref,
  page_url: location.href.split('#')[0], referrer: document.referrer
});
window.brAttr = attribution;

/* True once the lead is really stored. Gives up waiting after 3 seconds so a slow network
   cannot hold a guest back from WhatsApp; keepalive lets the request itself finish. */
export async function sendLead(data: Record<string, string>): Promise<boolean> {
  const req = fetch('/api/lead', {
    method: 'POST', keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...attribution(), ...data })
  }).then(r => r.json()).then(r => r.saved === true).catch(() => false);
  return Promise.race([req, new Promise<boolean>(ok => setTimeout(() => ok(false), 3000))]);
}

/* Reports an event and resolves when the tags have had their chance to fire, so leaving
   for WhatsApp in the same tab does not cut the conversion off. */
export const report = (name: string, method: string) =>
  new Promise<void>(done => { if (window.brLead) window.brLead(name, { method }, done); else done(); });

export const waUrl = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

/* National number + dial code -> E.164 for the database, and a spaced version for the
   WhatsApp message. Both empty when it cannot be a real number. */
export function phoneOf(code: string, typed: string): { full: string; shown: string } {
  const none = { full: '', shown: '' };
  if (/[a-z]/i.test(typed)) return none;
  let local = typed.replace(/\D/g, '');
  /* Typed in full, with + or 00. It wins over the dropdown: a guest who writes +44 with
     UAE still selected means +44. */
  if (/^\s*(\+|00)/.test(typed)) {
    local = local.replace(/^00/, '');
    if (!local.startsWith(code)) return local.length >= 8 && local.length <= 15 ? { full: `+${local}`, shown: `+${local}` } : none;
    local = local.slice(code.length);
  }
  local = local.replace(/^0+/, '');
  if (local.length < 6 || (code + local).length > 15) return none;
  if (code === '971') {
    if (!/^5\d{8}$/.test(local)) return none;
    return { full: `+971${local}`, shown: `+971 ${local.replace(/^(..)(...)(....)$/, '$1 $2 $3')}` };
  }
  return { full: `+${code}${local}`, shown: `+${code} ${local}` };
}

/* Preselect the country the visitor is browsing from. Asked of Cloudflare only when a form
   is first opened, and dropped if the visitor has already chosen for themselves. */
let country: Promise<string> | null = null;
export function presetCountry(select: HTMLSelectElement | null) {
  if (!select || select.dataset.set) return;
  select.dataset.set = '1';
  let touched = false;
  select.addEventListener('change', () => { touched = true; }, { once: true });
  country ??= fetch('/cdn-cgi/trace').then(r => (r.ok ? r.text() : ''))
    .then(t => t.match(/^loc=([A-Z]{2})$/m)?.[1] ?? '').catch(() => '');
  country.then(iso => {
    const opt = iso && select.querySelector<HTMLOptionElement>(`option[data-iso="${iso}"]`);
    if (opt && !touched) opt.selected = true;
  });
}

/* ---- WhatsApp buttons. One listener for the whole page, so links typed into the CMS are
   covered too. Links marked data-lead-own report themselves and are left alone. */
function onClick(e: MouseEvent) {
  if (!saved.ref || (e.type === 'auxclick' && e.button !== 1)) return;
  const a = (e.target as Element | null)?.closest?.('a[href*="wa.me/"]') as HTMLAnchorElement | null;
  if (!a || a.hasAttribute('data-lead-own')) return;

  const original = a.dataset.waHref || a.getAttribute('href')!;
  const u = new URL(original);
  const text = u.searchParams.get('text') || 'Hi Buggy Rents!';
  a.dataset.waHref = original;
  a.setAttribute('href', waUrl(u.pathname.replace(/\D/g, ''), `${text}\nRef: ${saved.ref}`));
  setTimeout(() => {
    /* The price switcher may have rewritten the link meanwhile; only undo our own edit. */
    if (a.getAttribute('href')?.includes(saved.ref)) a.setAttribute('href', original);
    delete a.dataset.waHref;
  }, 1500);

  const label = (a.getAttribute('aria-label') || a.textContent || '').replace(/\s+/g, ' ').trim();
  const body = JSON.stringify({ ...attribution(), type: 'click', button: label.slice(0, 120) });
  let sent = false;
  try { sent = navigator.sendBeacon('/api/lead', body); } catch { /* fall through */ }
  if (!sent) fetch('/api/lead', { method: 'POST', body, keepalive: true }).catch(() => {});
}
document.addEventListener('click', onClick, true);
document.addEventListener('auxclick', onClick, true);
