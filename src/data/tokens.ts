/* Tokens for CMS copy.
 *
 * THE PROBLEM THIS SOLVES
 * Moving page copy into the CMS collides with the one rule that keeps this site
 * honest: a price is written once and derived everywhere. A sentence like "Self-drive
 * dune buggy tours from AED 300" is prose the client should be able to rewrite, but
 * the 300 in it is not prose. Frozen into a CMS field it goes stale the first time a
 * price changes, and then the page contradicts the price table directly below it.
 *
 * So the client writes "from AED {buggyFrom}" and the build fills in the number. The
 * sentence stays editable, the number stays derived, and neither can drift.
 *
 * A MISSPELLED TOKEN IS A BUILD FAILURE, not a silent literal. "{buggyfrom}" printed
 * onto a live booking page would be worse than any error, so the audit in
 * scripts/audit-contrast.mjs fails on any {word} that is not on this list.
 */
import { buggies, quads, dirtbikes, fromPrice } from '@/data/vehicles';
import { bbqCombos } from '@/data/extras';
import { safariFromPrice } from '@/data/safari';
import { policy, payment, transfers } from '@/data/extras';
import { site } from '@/data/site';
import { googleMeta } from '@/data/reviews';

/* The Can-Am page, added 28 Dec 2026. Its price table is a token so that all eighteen
   figures come from the buggy entries: a price edited there changes the table too. */
const canam = buggies.filter(v => v.slug.startsWith('can-am-'));
const canamPrice = (slug: string, label: string) => {
  const p = canam.find(v => v.slug === slug)?.durations.find(d => d.label === label)?.price;
  if (p == null) throw new Error(`tokens.ts: no ${label} price for ${slug}`);
  return String(p);
};
const canamTable = `<table><thead><tr><th>Can-Am</th><th>30 min</th><th>1 hour</th><th>2 hours</th></tr></thead><tbody>${canam.map(v =>
  `<tr><td>${v.shortName.replace("Can-Am ", "")}</td>${['30 minutes', '1 hour', '2 hours'].map(l => `<td>AED ${canamPrice(v.slug, l)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const canamCombo = String(Math.min(...bbqCombos.filter(c => /can-am/i.test(c.name)).map(c => c.price)));

/* Quad price table for the quad pillar, and the entry price of each riding area. */
const DURS = ['30 minutes', '1 hour', '2 hours', '3 hours', '4 hours'];
const quadPrice = (slug: string, label: string) => {
  const p = quads.find(v => v.slug === slug)?.durations.find(d => d.label === label)?.price;
  if (p == null) throw new Error(`tokens.ts: no ${label} price for quad ${slug}`);
  return p;
};
const quadTable = `<table><thead><tr><th>Quad</th>${DURS.map(l => `<th>${l.replace(' minutes', ' min').replace(' hours', ' hr').replace(' hour', ' hr')}</th>`).join('')}</tr></thead><tbody>${quads.map(v =>
  `<tr><td>${v.shortName}</td>${DURS.map(l => `<td>AED ${quadPrice(v.slug, l)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

/* Cost per person for one hour with every seat filled, rounded to the nearest dirham. */
const canamShare = `<table><thead><tr><th>Can-Am, 1 hour</th><th>Buggy</th><th>Per person, full</th></tr></thead><tbody>${canam.map(v => {
  const p = Number(canamPrice(v.slug, '1 hour'));
  return `<tr><td>${v.shortName.replace('Can-Am ', '')}</td><td>AED ${p}</td><td>AED ${Math.round(p / v.seats)}</td></tr>`;
}).join('')}</tbody></table>`;
const canamCombos = `<table><thead><tr><th>Package</th><th>For</th><th>Price</th></tr></thead><tbody>${bbqCombos.filter(c => /can-am/i.test(c.name)).map(c =>
  `<tr><td>${c.name.replace('Can-Am ', '').replace(' + Bedouin BBQ Dinner', '')} and BBQ</td><td>${c.capacity.replace(' pax', ' people')}</td><td>AED ${c.price}</td></tr>`).join('')}</tbody></table>`;

export const tokens: Record<string, string> = {
  /* Entry prices. These are the numbers that appear in headlines, stats and cards,
     and the ones a visitor compares against a competitor. */
  buggyFrom:    String(fromPrice(buggies[0])),
  quadFrom:     String(fromPrice(quads[0])),
  dirtbikeFrom: String(fromPrice(dirtbikes[0])),
  quadAdult:    String(quadPrice('single-seat-boundary', '30 minutes')),
  quadDouble:   String(quadPrice('double-seat-boundary', '30 minutes')),
  quadDoubleEach: String(quadPrice('double-seat-boundary', '30 minutes') / 2),
  quadOpen:     String(quadPrice('single-seat-open-desert', '30 minutes')),
  quadOpenHour: String(quadPrice('single-seat-open-desert', '1 hour')),
  quadOpenTwo:  String(quadPrice('double-seat-open-desert', '1 hour')),
  quadOpenTwoEach: String(quadPrice('double-seat-open-desert', '1 hour') / 2),
  quadRaptor:   String(quadPrice('yamaha-raptor-700cc', '30 minutes')),
  quadTable,
  safariFrom:   String(safariFromPrice),

  canamFrom:     String(Math.min(...canam.map(fromPrice))),
  canamX4Hour:   canamPrice('can-am-maverick-x3-4-seater', '1 hour'),
  canamRFrom:    canamPrice('can-am-maverick-r-turbo', '30 minutes'),
  canamRRFrom:   canamPrice('can-am-x3-turbo-rr-2-seater', '30 minutes'),
  canamCombo,
  canamTable,
  canamShare,
  canamCombos,
  polarisHour:   String(buggies.find(v => v.slug === 'polaris-rzr-1000-2-seater')!.durations.find(d => d.label === '1 hour')!.price),

  /* Counts, so "eleven buggies" cannot survive a twelfth being added. */
  buggyCount:    String(buggies.length),
  quadCount:     String(quads.length),
  dirtbikeCount: String(dirtbikes.length),

  /* Google numbers, shown beside the logo on every page. */
  rating:      googleMeta.averageRating.toFixed(1),
  reviewCount: String(googleMeta.totalReviews),

  /* Business details. */
  phone:   site.phone,
  email:   site.email,
  address: site.address.full,
  guests:  site.guestsServed,
  fleet:   site.fleetSize,
  guides:  site.guides,
  founded: String(site.founded),

  /* Shared policy sentences. Written once in Combos, add-ons and policies, and
     dropped into support pages, location pages, tour pages and FAQ answers. */
  cancellation: policy.cancellation,
  weather:      policy.weather,
  deposit:      policy.deposit,
  payment:      payment.summary,
  paymentFull:  payment.detail,
  /* {pickup} is the SAFARI line. Vehicle pages must use {pickupVehicle}, which
     is the optional AED 300 transfer. Split 19 Sep 2026: before that there was
     one pickup token and every buggy and quad page inherited the safari
     promise of a free transfer. See src/data/extras.ts. */
  pickup:        transfers.summary,
  pickupVehicle: transfers.vehicle,
  pickupPrice:   `AED ${transfers.vehiclePrice}`,
  pickupOuter:   transfers.outsideDubai
};

const TOKEN = /\{([a-zA-Z][a-zA-Z0-9]*)\}/g;

/* Throwing rather than leaving the token in place is deliberate. A build that fails
   is a five-minute fix; "from AED {buggyfrom}" on a live page is a lost booking and
   nobody notices for a week. */
export function fill(text: string): string {
  return text.replace(TOKEN, (whole, name) => {
    const value = tokens[name];
    if (value === undefined) {
      throw new Error(
        `Unknown token ${whole} in CMS copy. Known tokens: ${Object.keys(tokens).sort().join(', ')}`
      );
    }
    return value;
  });
}

/* Convenience for the common case of an object whose string values all need filling.
   Arrays and nested objects are walked; anything that is not a string is untouched. */
export function fillDeep<T>(value: T): T {
  if (typeof value === 'string') return fill(value) as unknown as T;
  if (Array.isArray(value)) return value.map(fillDeep) as unknown as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, fillDeep(v)])
    ) as T;
  }
  return value;
}
