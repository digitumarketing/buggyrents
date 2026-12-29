import type { PriceGuideData, PriceTable } from '@/components/templates/PriceGuide.astro';
import { buggies, quads, dirtbikes, fromPrice, type Vehicle } from '@/data/vehicles';
import { bbqCombos, quadSafariCombos, addOns, transfers, policy, payment } from '@/data/extras';
import { sharedSafaris, privateSafaris, safariFromPrice } from '@/data/safari';
import { bySubject } from '@/data/images';
import { pageTitle } from '@/data/seo';

const DUR = ['30 minutes', '1 hour', '2 hours', '3 hours', '4 hours'];
/* Counts what the CMS actually holds. The buggy eyebrow said "4 durations" as a
   literal while no buggy has carried a 4-hour slot, and ChatGPT sends readers to
   this page, so a hand-typed count is a wrong answer an assistant can repeat. */
const durCount = (list: Vehicle[]) => DUR.filter(d => list.some(v => v.durations.some(x => x.label === d))).length;
const shortDur = (l: string) => l.replace(' minutes', ' min').replace(' hours', ' hr').replace(' hour', ' hr');

/* Where each quad rides, printed under its name so nobody books the wrong place. */
const AREA: Record<string, string> = {
  'Kids special area': 'Fenced kids area',
  '2 km boundary area': 'Marked 2 km area',
  'Open desert, red dunes': 'Open red dunes'
};
const areaOf = (v: Vehicle) => AREA[v.area] ?? v.area;

function vehicleTable(list: Vehicle[], base: string, title: string, note: string, showArea = false): PriceTable {
  const used = DUR.filter(d => list.some(v => v.durations.some(x => x.label === d)));
  return {
    title, note,
    columns: used.map(shortDur),
    rows: list.map(v => ({
      name: v.shortName, href: `${base}${v.slug}/`,
      where: showArea ? areaOf(v) : undefined,
      spec: `${v.engine} · ${v.seats} ${v.seats === 1 ? 'seat' : 'seats'} · age ${v.minAge}+`,
      cells: used.map(d => v.durations.find(x => x.label === d)?.price ?? null)
    }))
  };
}

function pickupTable(list: Vehicle[], base: string, title: string, note: string): PriceTable {
  const used = ['30 minutes', '1 hour'];
  return {
    title, note,
    columns: used.map(d => `${shortDur(d)} + pickup`),
    rows: list.map(v => ({
      name: v.shortName, href: `${base}${v.slug}/`,
      spec: `${v.seats} ${v.seats === 1 ? 'seat' : 'seats'}`,
      cells: used.map(d => { const p = v.durations.find(x => x.label === d)?.price; return p == null ? null : p + transfers.vehiclePrice; })
    }))
  };
}

/* A quad and a dirt bike have no harness. Only the buggy pages may say it. */
const gearCheck = { buggy: 'harness check', quad: 'controls check', dirtbike: 'controls check' } as const;
const includedFor = (k: keyof typeof gearCheck) => [
  'The vehicle for your chosen duration, checked and fuelled before departure.',
  `Helmet, safety briefing and ${gearCheck[k]}.`,
  'A lead guide on the route and a sweep rider at the back.',
  'Chilled water and a photo stop at the best light.',
  'Optional hotel pickup and drop-off for AED 300, or drive yourself to the Al Awir base at no cost.'
];
const checkBase = [
  'Minimum age varies by vehicle. Bring photo ID for the booking record.',
  'Transfers from Ajman, Abu Dhabi and Ras Al Khaimah are quoted separately.',
  'Pregnant guests and anyone with back, neck, heart or recent-surgery concerns should not ride.',
  `Free cancellation up to ${policy.cancellationHours} hours before your slot.`
];
/* Pickup differs by service since 19 Sep 2026, so these two are built per page
   rather than shared as constants. Safari keeps free Dubai pickup; buggy, quad
   and dirt bike charge AED 300 for an optional transfer. See extras.ts. */
const flowFor = (safari: boolean) => [
  { h: 'Send your details', p: 'Date, group size, ages and which option you want, on WhatsApp.' },
  { h: 'Get the total', p: 'We reply with availability and the full price in AED. Nothing hidden, nothing added later.' },
  { h: 'Confirm the slot', p: 'No deposit on standard bookings. Your slot is held once you confirm.' },
  safari
    ? { h: 'Get collected', p: 'Free hotel pickup within Dubai and Sharjah, arranged when you book.' }
    : { h: 'Get to the base', p: `Drive yourself to Al Awir with the directions we send, or add pickup and drop-off for AED ${transfers.vehiclePrice}.` },
  { h: 'Pay at the base', p: payment.summary }
];
const safetyFor = (safari: boolean, k: keyof typeof gearCheck = 'buggy') => [
  { label: 'Every price', h: 'Gear is included', p: safari ? 'Safety gear and the briefing are never charged separately.' : `Helmet, briefing and ${gearCheck[k]} are never charged separately.` },
  { label: 'Every price', h: 'A guide rides with you', p: 'We do not send unaccompanied vehicles into the dunes at any price point.' },
  safari
    ? { label: 'Every price', h: 'Free Dubai pickup', p: transfers.summary }
    : { label: 'Optional', h: `Pickup for AED ${transfers.vehiclePrice}`, p: transfers.vehicle },
  { label: 'Every price', h: 'Nothing due upfront', p: policy.deposit }
];
const gal = (subject: 'buggy'|'quad'|'dirtbike'|'safari', taken: string[] = []) => {
  const pool = bySubject(subject).filter(n => !taken.includes(n));
  return [
    { image: pool[0], kicker: 'The fleet', title: 'Checked and fuelled before every departure.',
      body: 'Every machine is prepared before the slot rather than between bookings, which is part of what the price covers.' },
    { image: pool[1], kicker: 'On the route', title: 'Guide-led lines through the dune bowls.' },
    { image: pool[2], kicker: 'At the base', title: subject === 'safari' ? 'Briefing before anyone moves.' : `Briefing and ${gearCheck[subject]} before anyone moves.` }
  ];
};

/* Looks a price up in the CMS data so guide copy never carries a typed figure. */
const lookup = (list: Vehicle[], slug: string, label: string) => {
  const p = list.find(v => v.slug === slug)?.durations.find(d => d.label === label)?.price;
  if (p == null) throw new Error(`prices.ts: no ${label} price for ${slug}`);
  return p;
};
const priceOf = (slug: string, label: string) => lookup(quads, slug, label);
const buggyOf = (slug: string, label: string) => lookup(buggies, slug, label);

/* ─────────────── DUNE BUGGY PRICES ─────────────── */
const aed = (n: number) => Number.isInteger(n) ? String(n) : n.toFixed(2);
const rzr2Half = buggyOf('polaris-rzr-1000-2-seater', '30 minutes');
const rzr2Hour = buggyOf('polaris-rzr-1000-2-seater', '1 hour');
const rzr2Two = buggyOf('polaris-rzr-1000-2-seater', '2 hours');
const rzr4Half = buggyOf('polaris-rzr-1000-4-seater', '30 minutes');
const rzr4Hour = buggyOf('polaris-rzr-1000-4-seater', '1 hour');
/* Per person with every seat taken, from the same prices as the table above. */
const perPersonRows = ['polaris-rzr-1000-2-seater', 'polaris-rzr-1000-4-seater', 'polaris-rzr-turbo-2-seater', 'polaris-rzr-turbo-4-seater', 'can-am-maverick-x3-2-seater', 'can-am-maverick-x3-4-seater', 'can-am-maverick-r-turbo', 'can-am-maverick-r-4-seater'].map(slug => {
  const v = buggies.find(b => b.slug === slug)!;
  const each = (d: string) => aed(buggyOf(slug, d) / v.seats);
  return `<tr><td><a href="/dune-buggy-dubai/${slug}/">${v.shortName}</a></td><td>AED ${each('30 minutes')}</td><td>AED ${each('1 hour')}</td></tr>`;
}).join('');
/* What the camp dinner adds on top of the same buggy's 30-minute price. */
const COMBO_BUGGY: Record<string, string> = {
  '2-seater-polaris-bbq': 'polaris-rzr-1000-2-seater', '4-seater-polaris-bbq': 'polaris-rzr-1000-4-seater',
  '2-seater-can-am-bbq': 'can-am-maverick-x3-2-seater', '4-seater-can-am-bbq': 'can-am-maverick-x3-4-seater',
  'maverick-r-bbq': 'can-am-maverick-r-turbo'
};
const dinnerExtra = bbqCombos.filter(c => COMBO_BUGGY[c.slug] && c.price != null).map(c => c.price! - buggyOf(COMBO_BUGGY[c.slug], '30 minutes'));

export const buggyPrices: PriceGuideData = {
  slug: '/dune-buggy-dubai/price/',
  crumbParent: { label: 'Dune Buggy Dubai', href: '/dune-buggy-dubai/' },
  title: pageTitle(`Dune Buggy Dubai Price | From AED ${fromPrice(buggies[0])} per Buggy`),
  description: `Dune buggy Dubai price list for ${buggies.length} buggies: from AED ${rzr2Half} for 30 minutes and AED ${rzr2Hour} for 1 hour. Per buggy, so four people can share. Guide included.`,
  heroImage: 'dune-buggy-dubai-hero-red-dunes',
  eyebrow: `${buggies.length} buggies · ${durCount(buggies)} durations · price per vehicle`,
  h1Lead: 'Dune Buggy Dubai', h1Em: 'Prices,', h1Tail: 'per Buggy and per Person',
  listH2: 'Dune buggy prices for every buggy and duration.', includedH2: 'What the buggy price includes.',
  /* Answer first, added 3 Dec 2026. ChatGPT quoted competitors at AED 399 to 600 for a
     30-minute Polaris RZR 2-seater and never cited this page, whose number is lower.
     An assistant lifts one plain sentence; the old lede opened on a description. */
  lede: `A dune buggy ride in Dubai with Buggy Rents starts at AED ${rzr2Half} for 30 minutes and AED ${rzr2Hour} for 1 hour. That is per buggy, so two people in a ${buggies[0].shortName} pay AED ${rzr2Half / 2} each for 30 minutes. Helmet, briefing, fuel and a guide are included, and every ride goes into the open red dunes. Pickup and drop-off is optional at AED ${transfers.vehiclePrice}.`,
  chips: [`From AED ${fromPrice(buggies[0])}`, '11 buggies', 'Optional pickup AED 300', 'No deposit'],
  panel: { kicker: 'Starts from', title: `AED ${fromPrice(buggies[0])}`,
    sub: 'Polaris RZR 1000 2-seater / 30 minutes',
    points: ['Eleven buggies from Polaris RZR to Can-Am Maverick R.', 'Five BBQ combos pairing a buggy session with a camp dinner.', 'Prices are per buggy, not per person.'] },
  specs: [
    { label: 'Buggies', value: '11 options' },
    { label: 'From', value: `AED ${fromPrice(buggies[0])}` },
    { label: 'Durations', value: '30 min to 2 hr' },
    { label: 'Priced', value: 'Per buggy' },
    { label: 'Pickup', value: 'AED 300, optional' }
  ],
  tables: [
    vehicleTable(buggies, '/dune-buggy-dubai/', 'Dune buggy prices', 'Price is per buggy. A 2-seater at AED 300 covers two people, not one each.'),
    /* Added 3 Dec 2026. "Where can I rent a buggy in Dubai with hotel pickup" went to
       operators that print a with-pickup price. Derived from the same prices, never typed. */
    pickupTable(buggies, '/dune-buggy-dubai/', 'Dune buggy prices with hotel pickup', `The same buggies with pickup and drop-off from your hotel in Dubai or Sharjah added (AED ${transfers.vehiclePrice}). Driving yourself to the Al Awir base costs nothing.`),
    { title: 'Dune buggy + Bedouin BBQ combos', note: 'The buggy session is 30 minutes on every combo, followed by a camp BBQ dinner.',
      columns: ['Package price'],
      rows: bbqCombos.map(c => ({ name: c.name, spec: `${c.capacity} · ${c.includes}`, cells: [c.price] })) }
  ],
  included: includedFor('buggy'), checkBefore: checkBase, flow: flowFor(false),
  whyH2: 'What your buggy price buys: the open red dunes.',
  whyLede: 'Machine, fuel, gear and a guide. All eleven buggies ride in the open red dunes at Lahbab, not on a fenced track. A higher price buys more power or more time, not better service.',
  gallery: gal('buggy', buggies.map(v => v.image)), gallerySubject: 'buggy',
  safety: safetyFor(false),
  faqs: [
    { q: 'How much does a dune buggy ride cost in Dubai?', a: `With us, from AED ${rzr2Half} for 30 minutes and AED ${rzr2Hour} for 1 hour in a Polaris RZR 1000. The Can-Am Maverick X3 starts at AED ${buggyOf('can-am-maverick-x3-2-seater', '30 minutes')} and the Maverick R at AED ${buggyOf('can-am-maverick-r-turbo', '30 minutes')}, both for 30 minutes. Every price is for the whole buggy, with a guide, helmet and fuel included.` },
    { q: 'What is the cheapest dune buggy price in Dubai?', a: `Our lowest price is AED ${rzr2Half} for 30 minutes in a Polaris RZR 1000 2-seater. That is the price for the buggy, so two people ride for AED ${rzr2Half} total.` },
    /* Added 12 Dec 2026: a third of this page's impressions are "dune buggy for sale" searches.
       Answering it plainly is honest and keeps a renter who arrived on the wrong word. */
    { q: 'Do you sell dune buggies?', a: 'No. We rent them by the session, from 30 minutes to 2 hours, with a guide on every ride. Every price on this page is a rental price for the whole buggy, not a sale price.' },
    { q: 'Is the price per person or per buggy?', a: `Per buggy, always. A Polaris 4-seater at AED ${rzr4Half} for 30 minutes carries four people for AED ${rzr4Half}, which is AED ${aed(rzr4Half / 4)} each.` },
    { q: 'Why do Can-Am buggies cost more than Polaris?', a: 'More power, more suspension travel and a stiffer setup. The Polaris RZR is the balanced choice for first-time drivers; the Can-Am X3 and Maverick R are for drivers who already know what they are doing.' },
    { q: 'Is hotel pickup included in the price?', a: transfers.vehicle + ' ' + transfers.outsideDubai },
    { q: 'How do I pay?', a: payment.detail },
    { q: 'Do I pay a deposit to book?', a: policy.deposit },
    { q: 'Can I cancel and get a refund?', a: policy.cancellation },
    { q: 'What if the weather is bad?', a: policy.weather },
    { q: 'What does the BBQ combo include?', a: 'A 30-minute buggy session followed by a Bedouin camp dinner with entertainment. Combos run from AED 450 for a 2-seater Polaris to AED 1,000 for the Can-Am Maverick R.' },
    { q: 'Are there any hidden charges?', a: `No fuel surcharge, no gear rental fee and no per-head add-on at the base. The only extra is transport, if you want it: pickup and drop-off in Dubai or Sharjah is AED ${transfers.vehiclePrice}, and transfers from Ajman, Abu Dhabi or Ras Al Khaimah are quoted before you book.` }
  ],
  related: [
    { tag: 'Quad prices', title: 'Quad Biking Dubai Price', desc: 'Six quads from a fenced kids area to the Raptor 700.', from: `From AED ${fromPrice(quads[0])}`, href: '/quad-bike-dubai/price/', img: quads[0].image },
    { tag: 'Dirt bike prices', title: 'KTM Dirt Bike Dubai Price', desc: 'The 450cc enduro and every duration on one page.', from: `From AED ${fromPrice(dirtbikes[0])}`, href: '/ktm-dirt-bike-dubai/price/', img: dirtbikes[0].image },
    { tag: 'Safari prices', title: 'Desert Safari Dubai Price', desc: '12 shared and private safari packages with camp dinner.', from: `From AED ${safariFromPrice}`, href: '/desert-safari-dubai/price/', img: 'desert-safari-dubai-dune-bashing-land-cruiser' },
    { tag: 'All buggies', title: 'Dune Buggy Dubai', desc: 'The full fleet with specs, routes and booking detail.', from: `From AED ${fromPrice(buggies[0])}`, href: '/dune-buggy-dubai/', img: 'dune-buggy-convoy-crossing-dubai-red-dunes' }
  ],
  guideKicker: 'Buggy price guide',
  guideH2: 'How dune buggy Dubai prices work, and what your group will pay',
  guideIntro: 'The full <strong>dune buggy Dubai price</strong> list explained: what each person pays, whether to book 1 hour or 2, what separates a Polaris from a Can-Am, and what is included.',
  guideBlocks: [
    { h: 'Dune buggy price per person, for two or four people', html: `<p class="lf-lead">Our prices are per buggy. Fill the seats and each person pays less.</p><table><thead><tr><th>Buggy, full</th><th>30 min each</th><th>1 hour each</th></tr></thead><tbody>${perPersonRows}</tbody></table><p>For 1 hour, the Polaris RZR 4-seater costs ${rzr4Hour === rzr2Hour ? 'the same as the 2-seater' : `AED ${rzr4Hour} against AED ${rzr2Hour} for the 2-seater`}. Three or four people should take the 4-seater, because everyone rides together for one price.</p><p>These sums need every seat taken. One person alone pays the full buggy price.</p>` },
    { h: 'Polaris or Can-Am?', html: `<p class="lf-lead">The price ladder tracks power and suspension, not service quality.</p><p>The <a href="/dune-buggy-dubai/polaris-rzr-1000-2-seater/">Polaris RZR 1000</a> starts at AED 300 and is the balanced first-time choice: stable, forgiving, easy to place on a dune face. The <a href="/dune-buggy-dubai/can-am-maverick-x3-2-seater/">Can-Am Maverick X3</a> at AED 550 is a serious step up in acceleration and travel.</p><p>Above that, the Turbo RR and <a href="/dune-buggy-dubai/can-am-maverick-r-turbo/">Maverick R</a> are for drivers with real off-road experience. Paying more does not make the ride easier; it makes it faster and less forgiving. The <a href="/blogs/can-am-x3-vs-maverick-r-dubai/">Can-Am X3 vs Maverick R comparison</a> goes through who each Can-Am suits.</p>` },
    { h: '30 minutes, 1 hour or 2 hours: which price is worth it', html: `<p class="lf-lead">Thirty minutes is a taster. One hour is where most people should land.</p><p>The briefing and warm-up take part of a short slot, so on a 30-minute booking you are properly riding for about 20 minutes. In a Polaris RZR 2-seater, going from 30 minutes to 1 hour costs AED ${rzr2Hour - rzr2Half} more, and most of that extra time is spent in the dunes.</p><p>Two hours in the same buggy is AED ${rzr2Two}, which is AED ${rzr2Hour * 2 - rzr2Two} less than two separate hours. Book it if you have driven a buggy before and know you want more.</p><p>If you are travelling in from outside Dubai, book at least an hour.</p>` },
    /* Moved here from /blogs/dune-buggy-dubai-price/ when it was merged into this page, 28 Dec 2026. */
    { h: 'Which buggy to book', html: `<p class="lf-lead">Start with who is riding, then look at the price.</p><p><strong>First ride, two people:</strong> the <a href="/dune-buggy-dubai/polaris-rzr-1000-2-seater/">Polaris RZR 1000 2-seater</a>, AED ${buggyOf('polaris-rzr-1000-2-seater', '30 minutes')} for 30 minutes or AED ${buggyOf('polaris-rzr-1000-2-seater', '1 hour')} for the hour.</p><p><strong>Family or group of four:</strong> the <a href="/dune-buggy-dubai/polaris-rzr-1000-4-seater/">Polaris RZR 1000 4-seater</a>, AED ${buggyOf('polaris-rzr-1000-4-seater', '30 minutes')} for 30 minutes. Everyone rides together.</p><p><strong>You have driven one before:</strong> the <a href="/dune-buggy-dubai/polaris-rzr-turbo-2-seater/">Polaris Turbo 2-seater</a> from AED ${buggyOf('polaris-rzr-turbo-2-seater', '30 minutes')}, or a <a href="/dune-buggy-dubai/can-am-buggy-dubai/">Can-Am buggy</a> from AED ${buggyOf('can-am-maverick-x3-2-seater', '30 minutes')}. Both are quicker, and you will feel it.</p><p><strong>You want the fastest one:</strong> the Can-Am Maverick R, from AED ${buggyOf('can-am-maverick-r-turbo', '30 minutes')}. On a first ride, the extra speed is worth less than the extra time.</p>` },
    { h: 'Cheap dune buggy rides in Dubai: what to ask first', html: `<p class="lf-lead">Our lowest price is AED ${rzr2Half} for 30 minutes, and it is a taster ride.</p><p>Before you pay anyone for a cheap buggy ride, ask three things:</p><ul><li><strong>Is that per buggy or per person?</strong> Ours is always per buggy.</li><li><strong>How many minutes will I drive, and where?</strong> Our 30-minute slot gives about 20 minutes of proper riding, in the open red dunes and not on a fenced track.</li><li><strong>What will I be asked to pay at the desert?</strong> With us, the price you booked. Pickup is optional at AED ${transfers.vehiclePrice} and agreed before the day.</li></ul>` },
    { h: 'What is genuinely free', html: `<p class="lf-lead">Three things people expect to pay for, and do not.</p><ul><li><strong>Driving yourself to the base</strong>, with directions sent after confirmation. Pickup and drop-off is optional at AED 300.</li><li><strong>All safety gear</strong>: helmet, briefing, harness check, fuel and water.</li><li><strong>Sandboarding</strong> is included on safari packages at no charge.</li></ul><p>The genuine extras are the optional AED 300 pickup, transfers from outside Dubai, and the camel ride add-on at AED 100.</p>` },
    { h: 'When you actually pay', html: `<p class="lf-lead">Nothing is taken when you book.</p><p>${payment.detail} There is no deposit on a standard slot and no online payment step, which also means no card details are stored anywhere.</p><p>${policy.cancellation}</p>` },
    { h: 'Buggy and BBQ dinner prices', html: `<p class="lf-lead">Five packages pair a 30-minute buggy ride with a Bedouin camp dinner, from AED ${Math.min(...bbqCombos.map(c => c.price ?? Infinity))} to AED ${Math.max(...bbqCombos.map(c => c.price ?? 0)).toLocaleString('en-US')}.</p><p>The dinner adds AED ${Math.min(...dinnerExtra)} to AED ${Math.max(...dinnerExtra)} to the price of the buggy alone, for everyone in it. The ride is 30 minutes on all five, so you are paying for the camp evening and not for a longer drive.</p><p>If the buggy is the main event, book a longer ride on its own instead.</p>` }
  ]
};

/* ─────────────── QUAD PRICES ─────────────── */
const adultHour = priceOf('single-seat-boundary', '1 hour');
const adultHalf = priceOf('single-seat-boundary', '30 minutes');
const openHour = priceOf('single-seat-open-desert', '1 hour');

const shareRows = [
  ['Marked area, 30 min', 'boundary', '30 minutes'], ['Marked area, 1 hour', 'boundary', '1 hour'],
  ['Open dunes, 30 min', 'open-desert', '30 minutes'], ['Open dunes, 1 hour', 'open-desert', '1 hour']
].map(([name, area, d]) => {
  const two = priceOf(`single-seat-${area}`, d) * 2, one = priceOf(`double-seat-${area}`, d);
  return `<tr><td>${name}</td><td>AED ${two}</td><td>AED ${one}</td><td>AED ${one / 2}</td></tr>`;
}).join('');

export const quadPrices: PriceGuideData = {
  slug: '/quad-bike-dubai/price/',
  crumbParent: { label: 'Quad Bike Dubai', href: '/quad-bike-dubai/' },
  /* 1-hour price in the title since 3 Dec 2026. "From AED 75" is the kids quad, so it
     did not answer "quad biking Dubai price 1 hour", where ChatGPT cited us third. */
  title: pageTitle(`Quad Biking Dubai Price | AED ${adultHour} for 1 Hour, per Quad`),
  description: `Quad biking Dubai price list: AED ${adultHour} for 1 hour in the marked area, AED ${openHour} in the open dunes, kids from AED ${fromPrice(quads[0])}. Per quad, helmet and guide included.`,
  heroImage: 'quad-biking-dubai-hero-red-dunes',
  eyebrow: `${quads.length} quads · ${durCount(quads)} durations · price per quad`,
  h1Lead: 'Quad Biking Dubai', h1Em: 'Prices', h1Tail: 'for 30 Minutes, 1 Hour and Longer',
  listH2: 'Quad bike prices for every quad and duration.', includedH2: 'What the quad bike price includes.',
  lede: `Quad biking in Dubai at Buggy Rents costs AED ${adultHour} for 1 hour on an adult single-seat quad in the marked area (AED ${adultHalf} for 30 minutes), AED ${openHour} for 1 hour in the open red dunes, and AED ${fromPrice(quads[0])} for 30 minutes on the kids quad in a fenced area. Prices are per quad, not per person.`,
  chips: [`From AED ${fromPrice(quads[0])}`, '6 quads', 'Age 6 and up', 'Optional pickup AED 300'],
  panel: { kicker: 'Starts from', title: `AED ${fromPrice(quads[0])}`,
    sub: 'Kids quad, fenced area / 30 minutes',
    points: ['Six quads split by riding area, from age 6 to the Raptor 700.', 'Five durations on every machine, 30 minutes to 4 hours.', 'Prices are per quad. Double seats carry a passenger free.'] },
  specs: [
    { label: 'Quads', value: '6 options' },
    { label: 'From', value: `AED ${fromPrice(quads[0])}` },
    { label: 'Durations', value: '30 min to 4 hr' },
    { label: 'Youngest rider', value: 'Age 6' },
    { label: 'Pickup', value: 'AED 300, optional' }
  ],
  tables: [
    vehicleTable(quads, '/quad-bike-dubai/', 'Quad bike prices', 'Price is per quad. Double-seat machines carry a passenger at no extra cost. Under each name you can see where that quad rides.', true),
    { title: 'Quad + desert safari combos', note: 'An evening safari with dune bashing and camp dinner, plus a quad session.',
      columns: ['Price per person'],
      rows: quadSafariCombos.map(c => ({ name: c.name, spec: c.includes, cells: [c.price] })) }
  ],
  included: includedFor('quad'), checkBefore: checkBase, flow: flowFor(false),
  whyH2: 'Where each quad rides: fenced, marked or open dunes.',
  whyLede: 'The kids quad stays in a flat, fenced area. The two boundary quads ride a marked 2 km area of gentle sand. The two open desert quads and the Raptor follow a guide into the open red dunes.',
  gallery: gal('quad', quads.map(v => v.image)), gallerySubject: 'quad',
  safety: safetyFor(false, 'quad'),
  faqs: [
    { q: 'How much is quad biking in Dubai?', a: `With us, an adult pays AED ${adultHour} for 1 hour in the marked area or AED ${openHour} for 1 hour in the open red dunes. The kids quad is AED ${fromPrice(quads[0])} for 30 minutes. Every price is per quad, with helmet, fuel and a guide included.` },
    { q: 'What is the cheapest quad biking price in Dubai?', a: `Our lowest price is AED ${fromPrice(quads[0])} for 30 minutes on the 70–90cc kids quad in the fenced area. For adults, the boundary-area quad starts at AED ${adultHalf} for 30 minutes.` },
    { q: 'Is the price per person or per quad?', a: `Per quad. A double-seat quad carries a rider and a passenger for one price, so 1 hour in the open dunes at AED ${priceOf('double-seat-open-desert', '1 hour')} is AED ${priceOf('double-seat-open-desert', '1 hour') / 2} each for two people.` },
    { q: 'Why does the open desert cost more than the boundary area?', a: 'Open-desert routes need a guide with recovery gear, a bigger machine and a longer route. The boundary area is a marked 2 km square on smaller engines, which is why it starts at AED 89.' },
    { q: 'What can a child ride, and from what age?', a: 'From age 6 on a 70–90cc quad in a fenced area away from the main dunes, at AED 75 for 30 minutes. From 12 in the boundary area, from 14 in open desert, and from 16 on the Raptor 700cc.' },
    { q: 'Is hotel pickup included?', a: transfers.vehicle + ' ' + transfers.outsideDubai },
    { q: 'How do I pay?', a: payment.detail },
    { q: 'Can I cancel and get a refund?', a: policy.cancellation },
    { q: 'What does the safari combo include?', a: 'An evening desert safari with dune bashing and a camp dinner, plus a quad session. AED 199 with a 30-minute quad, AED 300 with a full hour. Both quad rides are in the camp area in the Lahbab desert, not out in the open dunes.' },
    { q: 'Are there hidden charges?', a: 'No. Helmet, briefing, fuel and a guide are in the price. Pickup and drop-off is the one genuine option: it costs AED 300 if you want it, and nothing if you drive to the base yourself. Outer-emirate transfers are quoted separately.' }
  ],
  related: [
    { tag: 'Buggy prices', title: 'Dune Buggy Dubai Price', desc: '11 buggies from Polaris RZR to Can-Am Maverick R.', from: `From AED ${fromPrice(buggies[0])}`, href: '/dune-buggy-dubai/price/', img: buggies[0].image },
    { tag: 'Dirt bike prices', title: 'KTM Dirt Bike Dubai Price', desc: 'The 450cc enduro and every duration on one page.', from: `From AED ${fromPrice(dirtbikes[0])}`, href: '/ktm-dirt-bike-dubai/price/', img: dirtbikes[0].image },
    { tag: 'Safari prices', title: 'Desert Safari Dubai Price', desc: '12 shared and private safari packages.', from: `From AED ${safariFromPrice}`, href: '/desert-safari-dubai/price/', img: 'desert-safari-dubai-dune-bashing-land-cruiser' },
    { tag: 'All quads', title: 'Quad Biking Dubai', desc: 'The full quad fleet with routes and age limits.', from: `From AED ${fromPrice(quads[0])}`, href: '/quad-bike-dubai/', img: 'quad-biking-dubai-open-desert-three-riders' }
  ],
  guideKicker: 'Quad price guide',
  guideH2: 'How quad biking Dubai prices work, and which one to book',
  guideIntro: 'The full <strong>quad biking Dubai price</strong> list explained: why the riding area sets the price, what a child can ride and from what age, and which duration is worth paying for.',
  guideBlocks: [
    { h: 'The riding area sets the price', html: `<p class="lf-lead">Engine size follows the area, not the other way round.</p><p>The <span class="pill">fenced kids area</span> is flat, enclosed and away from the main dunes: 70–90cc machines, from age 6, AED 75 for 30 minutes. The <span class="pill">2 km boundary</span> is gentle marked sand on 150–250cc single seats from age 12, starting at AED 89, and 250–350cc double seats with a driver of 14 or over.</p><p>The <span class="pill">open desert</span> is the real red-dune route with a guide, on 250–450cc machines from age 14, starting at AED 200. That jump in price is the guide, the recovery gear and the terrain, not just a bigger engine.</p>` },
    { h: '1 hour quad biking in Dubai: what it costs', html: `<p class="lf-lead">One hour costs AED ${adultHour} in the marked area and AED ${openHour} in the open red dunes, per quad.</p><table><thead><tr><th>Quad</th><th>Where it rides</th><th>1 hour</th></tr></thead><tbody>${quads.map(v => `<tr><td><a href="/quad-bike-dubai/${v.slug}/">${v.shortName}</a></td><td>${areaOf(v)}</td><td>AED ${priceOf(v.slug, '1 hour')}</td></tr>`).join('')}</tbody></table><p>On the single-seat boundary quad, the full hour is AED ${adultHour - adultHalf} more than 30 minutes. On the single-seat open desert quad it is AED ${openHour - priceOf('single-seat-open-desert', '30 minutes')} more. Every ride starts with a warm-up on flat sand, so the longer slot leaves you more time on the route.</p>` },
    { h: 'Quad biking price per person for two', html: `<p class="lf-lead">Our prices are per quad, so two people on a double seat split one price. The last column is what each of you pays.</p><table><thead><tr><th>Ride</th><th>2 singles</th><th>1 double</th><th>Each</th></tr></thead><tbody>${shareRows}</tbody></table><p>Sharing costs less, but only one of you drives. If you both want the handlebars, book two single quads.</p>` },
    { h: 'Cheap quad biking in Dubai: what to ask first', html: `<p class="lf-lead">Our lowest adult price is AED ${adultHalf} for 30 minutes, and that ride stays in the marked area, not the open dunes.</p><p>Before you pay anyone for a cheap quad ride, ask three things:</p><ul><li><strong>Is the ride inside a fence, or in the open dunes?</strong> With us, only the <a href="/quad-bike-dubai/kids-quad-biking/">kids quad</a> is in a fenced area.</li><li><strong>How many minutes is the ride?</strong> Our slots run from 30 minutes to 4 hours.</li><li><strong>Are the guide, helmet and fuel in the price?</strong> With us they are. Pickup is the one extra, and it is optional.</li></ul>` },
    { h: 'Yamaha Raptor 700 price', html: `<p class="lf-lead">The <a href="/quad-bike-dubai/yamaha-raptor-700cc/">Yamaha Raptor 700cc</a> is AED ${priceOf('yamaha-raptor-700cc', '30 minutes')} for 30 minutes and AED ${priceOf('yamaha-raptor-700cc', '1 hour')} for 1 hour, our highest quad prices.</p><p>It is a sport quad: light, fast and demanding, with manual gears and a clutch, restricted to riders 16 and over with real experience. If you have never ridden a quad in sand, this is not where to start, whatever your budget.</p>` },
    { h: 'Which duration to pay for', html: `<p class="lf-lead">Quads run on five durations, more than the buggies.</p><p>Thirty minutes suits children and anyone testing whether they enjoy it. An hour is the sweet spot for most adults. Two hours and beyond are genuinely tiring on a quad, because you steer with your body far more than in a buggy, and they suit riders who already know that.</p>` },
    /* Moved here from /blogs/quad-biking-dubai-price/ when it was merged into this page, 28 Dec 2026. */
    { h: 'Which quad to book', html: `<p class="lf-lead">Pick the quad for the least confident rider in the group. The guide rides at that person's pace.</p><p><strong>Never ridden before:</strong> the <a href="/quad-bike-dubai/single-seat-boundary/">single-seat boundary quad</a>, AED ${adultHalf} for 30 minutes. It is enough to find out whether you want the open desert next.</p><p><strong>Two of you, one driving:</strong> the <a href="/quad-bike-dubai/double-seat-boundary/">double-seat boundary quad</a>, AED ${priceOf('double-seat-boundary', '30 minutes')} for 30 minutes, which is AED ${priceOf('double-seat-boundary', '30 minutes') / 2} each.</p><p><strong>Ridden before and want the dunes:</strong> the <a href="/quad-bike-dubai/single-seat-open-desert/">single-seat open desert quad</a>, AED ${priceOf('single-seat-open-desert', '30 minutes')} for 30 minutes or AED ${openHour} for the hour.</p>` },
    { h: 'What is included at every price', html: `<p class="lf-lead">Helmet, safety briefing, fuel, water and a lead guide, on the AED 75 kids slot and the AED 2,200 Raptor slot alike.</p><p>${transfers.vehicle} Sandboarding is free on safari packages, and the camel ride add-on is AED 100.</p><p>${payment.detail}</p>` },
    { h: 'Combining a quad with a safari', html: `<p class="lf-lead">Two combo tiers pair an evening <a href="/desert-safari-dubai/quad-bike-desert-safari/">desert safari with a quad bike</a> session.</p><p>AED 199 per person includes a 30-minute quad, AED 300 includes a full hour. Both include dune bashing in a 4x4, a sunset stop, camp dinner and entertainment, so the difference is purely quad time. Both quad rides are in the camp area in the Lahbab desert. For the open red dunes, book an open desert quad on its own.</p><p>${policy.cancellation}</p>` }
  ]
};

/* ─────────────── SAFARI PRICES ─────────────── */
export const safariPrices: PriceGuideData = {
  slug: '/desert-safari-dubai/price/',
  crumbParent: { label: 'Desert Safari Dubai', href: '/desert-safari-dubai/' },
  title: pageTitle(`Desert Safari Dubai Price | From AED ${safariFromPrice} per Person`),
  description: `Desert safari Dubai prices: 12 shared and private packages from AED ${safariFromPrice} per person. Evening, VIP, overnight and private Land Cruiser with BBQ camp.`,
  heroImage: 'desert-safari-dubai-hero-dune-bashing',
  eyebrow: '12 packages · shared and private · from AED 99',
  h1Lead: 'Desert Safari Dubai', h1Em: 'Price', h1Tail: 'Guide',
  lede: `Every desert safari Dubai package and price in one place, from AED ${safariFromPrice} per person for the classic evening safari to a private mini bus for twelve. Dune bashing, sunset stop, camel ride, sandboarding and a Bedouin BBQ camp dinner.`,
  chips: [`From AED ${safariFromPrice} per person`, '12 packages', 'Free Dubai pickup', 'Shared or private'],
  panel: { kicker: 'Starts from', title: `AED ${safariFromPrice}`,
    sub: 'Evening Desert Safari / per person',
    points: ['Six shared packages priced per person.', 'Six private packages priced per vehicle.', 'Dune bashing, camel ride, sandboarding and BBQ dinner in every one.'] },
  specs: [
    { label: 'Packages', value: '12 options' },
    { label: 'From', value: `AED ${safariFromPrice}` },
    { label: 'Shared', value: '6 packages' },
    { label: 'Private', value: '6 packages' },
    { label: 'Dubai pickup', value: 'Free' }
  ],
  tables: [
    { title: 'Shared desert safari packages', note: 'Priced per person unless the row says otherwise. Shared 4x4 with other guests.',
      columns: ['Price', 'Basis', 'Duration'],
      rows: sharedSafaris.map(s => ({ name: s.name, spec: `${s.vehicle} · ${s.capacity}`, cells: [s.price, null, null] }))
        .map((r, i) => ({ ...r, cells: [sharedSafaris[i].price] })) },
    { title: 'Private desert safari packages', note: 'Your own vehicle and guide, on your timing rather than a shared schedule.',
      columns: ['Price'],
      rows: privateSafaris.map(s => ({ name: s.name, spec: `${s.vehicle} · ${s.capacity} · ${s.duration} · ${s.priceLabel}`, cells: [s.price] })) },
    { title: 'Add-ons', note: 'Extras available on any safari package.',
      columns: ['Price'],
      rows: addOns.filter(a => a.price !== null).map(a => ({ name: a.name, spec: a.note, cells: [a.price as number] })) }
  ],
  included: [
    'Free hotel pickup and drop-off within Dubai and Sharjah in an air-conditioned 4x4.',
    'Dune bashing across the Lahbab red dunes with an experienced driver.',
    'Sunset photo stop at the best light of the day.',
    'Camel ride, sandboarding and Arabic coffee at the camp.',
    'Halal BBQ dinner with vegetarian options, plus live entertainment.'
  ],
  checkBefore: [
    'Shared packages are priced per person. Private packages are priced per vehicle.',
    'Transfers from Ajman, Abu Dhabi and Ras Al Khaimah are quoted separately.',
    'Dune bashing is not suitable for pregnant guests or anyone with back or neck concerns. Ask about the no-dune-bashing option.',
    `Free cancellation up to ${policy.cancellationHours} hours before your slot.`
  ],
  flow: flowFor(true),
  whyH2: 'What the safari price actually buys.',
  whyLede: 'Transfer, driver, camp entry, dinner and entertainment. The difference between packages is vehicle, timing and how private it is.',
  gallery: gal('safari'), gallerySubject: 'safari',
  safety: safetyFor(true),
  faqs: [
    { q: 'What is the cheapest desert safari price in Dubai?', a: `AED ${safariFromPrice} per person for the classic Evening Desert Safari, including free Dubai hotel pickup, dune bashing, camel ride, sandboarding and a BBQ camp dinner.` },
    { q: 'Is the safari price per person or per vehicle?', a: 'Shared safaris are per person. Private safaris are per vehicle, so a private Land Cruiser at AED 650 covers your whole group up to its capacity.' },
    { q: 'What is the difference between standard and VIP?', a: 'VIP gets a quieter section of the camp, better seating and an upgraded dinner spread. The drive and the route are the same.' },
    { q: 'Is hotel pickup included?', a: transfers.summary + ' ' + transfers.outsideDubai },
    { q: 'How do I pay?', a: payment.detail },
    { q: 'Can I do a safari without dune bashing?', a: 'Yes. Tell us when you book and the driver takes a flatter route to the camp. Everything else in the package stays the same.' },
    { q: 'Is the food halal, and are there vegetarian options?', a: 'Yes to both. The BBQ is halal and vegetarian dishes are available at every camp dinner.' },
    { q: 'Can I cancel and get a refund?', a: policy.cancellation },
    { q: 'How long does a desert safari take?', a: 'Evening safaris run 7 to 8 hours door to door. Morning safaris are 4 to 5 hours. The overnight package is 16 hours including a camp stay and sunrise.' }
  ],
  related: [
    { tag: 'Buggy prices', title: 'Dune Buggy Dubai Price', desc: '11 buggies from Polaris RZR to Can-Am Maverick R.', from: `From AED ${fromPrice(buggies[0])}`, href: '/dune-buggy-dubai/price/', img: buggies[0].image },
    { tag: 'Quad prices', title: 'Quad Biking Dubai Price', desc: 'Six quads from a fenced kids area to the Raptor 700.', from: `From AED ${fromPrice(quads[0])}`, href: '/quad-bike-dubai/price/', img: quads[0].image },
    { tag: 'Dirt bike prices', title: 'KTM Dirt Bike Dubai Price', desc: 'The 450cc enduro and every duration on one page.', from: `From AED ${fromPrice(dirtbikes[0])}`, href: '/ktm-dirt-bike-dubai/price/', img: dirtbikes[0].image },
    { tag: 'All safaris', title: 'Desert Safari Dubai', desc: 'Every shared and private safari package explained.', from: `From AED ${safariFromPrice}`, href: '/desert-safari-dubai/', img: 'private-desert-safari-4x4-dubai-red-dunes' }
  ],
  guideKicker: 'Safari price guide',
  guideH2: 'Desert safari Dubai prices explained, shared against private',
  guideIntro: 'The full <strong>desert safari Dubai price</strong> list: what separates AED 99 from AED 1,300, when private is genuinely worth it, and what every package includes before you compare.',
  guideBlocks: [
    { h: 'Shared is per person, private is per vehicle', html: `<p class="lf-lead">This single difference explains most of the price gap, and it flips the maths for groups.</p><p>The classic Evening Desert Safari is <span class="pill">AED 99 per person</span>. For two people that is AED 198; for six it is AED 594. A Private Evening Desert Safari is AED 650 for the whole vehicle, so at six people the private option is barely more expensive and you get your own driver and schedule.</p><p>Below four people, shared is clearly cheaper. Above five, run both numbers before booking.</p>` },
    { h: 'What every package includes', html: `<p class="lf-lead">Free Dubai hotel pickup, dune bashing, a sunset stop, camel ride, sandboarding, a halal BBQ dinner and camp entertainment.</p><p>That baseline is the same on the AED 99 evening safari and the AED 1,300 private buggy safari. What changes is the vehicle, how private it is, and whether a quad or buggy session is bundled in.</p>` },
    { h: 'Standard against VIP', html: `<p class="lf-lead">VIP costs AED 150 against AED 99, and the drive is identical.</p><p>The upgrade is at the camp: a quieter seating section away from the main crowd, better seating, and an upgraded dinner spread. If the camp evening is the part you care about, it is worth the AED 51. If you are mainly there for the dune bashing, it is not.</p>` },
    { h: 'Adding a quad or a buggy', html: `<p class="lf-lead">Three packages bundle a ride into the safari.</p><p>Evening Safari + ATVs is AED 199 per person. Evening Safari + Dune Buggy is AED 750 for two people, which is the better deal for a couple since it is priced per pair rather than per head. Private Safari With 4-Seater Buggy is AED 1,300 for a group of four.</p><p>Compare these against booking a <a href="/dune-buggy-dubai/price/">standalone buggy slot</a> plus a safari separately. For short sessions the combo usually wins; for a proper hour in the dunes, book the buggy on its own.</p>` },
    { h: 'Morning, evening or overnight', html: `<p class="lf-lead">Evening is the default and the most popular. Morning and overnight suit different plans.</p><p>Private Morning Desert Safari at AED 650 runs 4 to 5 hours in cooler sand with quieter dunes, and gets you back for the rest of the day. The Overnight Desert Safari at AED 250 per person runs 16 hours: evening safari, dinner, a night at camp and sunrise over the red dunes.</p>` },
    { h: 'Booking, payment and cancellation', html: `<p class="lf-lead">Nothing is due when you book.</p><p>${payment.detail}</p><p>${policy.cancellation} ${policy.weather}</p>` }
  ]
};

/* ─────────────── KTM DIRT BIKE PRICES ─────────────── */

export const dirtbikePrices: PriceGuideData = {
  slug: '/ktm-dirt-bike-dubai/price/',
  crumbParent: { label: 'KTM Dirt Bike Dubai', href: '/ktm-dirt-bike-dubai/' },
  title: pageTitle(`KTM Dirt Bike Dubai Price | From AED ${fromPrice(dirtbikes[0])}`),
  description: `KTM dirt bike Dubai prices: 450cc enduro from AED ${fromPrice(dirtbikes[0])} for 30 minutes to AED 2,000 for four hours. One machine, five durations, riders 14+. Optional pickup.`,
  heroImage: 'ktm-dirt-bike-dubai-hero-sunrise-dunes',
  eyebrow: `KTM 450 · ${durCount(dirtbikes)} durations · price per bike`,
  h1Lead: 'KTM Dirt Bike Dubai', h1Em: 'Price', h1Tail: 'Guide',
  lede: `The full KTM dirt bike Dubai price list on the 450cc desert enduro, from AED ${fromPrice(dirtbikes[0])} for 30 minutes to AED 2,000 for a four-hour session. One machine, priced purely by how long you ride, for people who can already handle a clutch, gears and throttle in sand.`,
  chips: [`From AED ${fromPrice(dirtbikes[0])}`, 'KTM 450', 'Age 14 and up', 'Optional pickup AED 300'],
  panel: { kicker: 'Starts from', title: `AED ${fromPrice(dirtbikes[0])}`,
    sub: 'KTM 450, 30 minutes',
    points: ['One machine, the 450cc KTM desert enduro.', 'Five durations, 30 minutes to 4 hours.', 'Price is per bike. Experienced riders only, from age 14.'] },
  specs: [
    { label: 'Machine', value: 'KTM 450' },
    { label: 'From', value: `AED ${fromPrice(dirtbikes[0])}` },
    { label: 'Durations', value: '30 min to 4 hr' },
    { label: 'Minimum age', value: 'Age 14' },
    { label: 'Pickup', value: 'AED 300, optional' }
  ],
  tables: [
    vehicleTable(dirtbikes, '/ktm-dirt-bike-dubai/', 'KTM dirt bike prices', 'Price is per bike, one rider. You must be comfortable with clutch, gears and throttle before you ride.')
  ],
  included: includedFor('dirtbike'), checkBefore: checkBase, flow: flowFor(false),
  whyH2: 'What the dirt bike price actually buys.',
  whyLede: 'There is one machine and one variable, time. The price ladder is simply how long you are out in the dunes.',
  gallery: gal('dirtbike', dirtbikes.map(v => v.image)), gallerySubject: 'dirtbike',
  safety: safetyFor(false, 'dirtbike'),
  faqs: [
    { q: 'What is the cheapest KTM dirt bike price in Dubai?', a: `AED ${fromPrice(dirtbikes[0])} for a 30-minute session on the KTM 450. That is the entry ride, enough to learn the controls and cross a few dune faces.` },
    { q: 'Is the price per person or per bike?', a: 'Per bike. A dirt bike carries one rider, so the price is for you and the machine, with a lead guide on the route.' },
    { q: 'Why does a dirt bike cost more than a buggy or quad?', a: 'It is a single-rider machine that needs a dedicated guide, and it is harder to ride, so the sessions run smaller and more supervised. That is what the higher starting price reflects, not a bigger engine alone.' },
    { q: 'What experience and age do I need?', a: 'Riders must be 14 or over and already comfortable with a clutch, gears and throttle. This is not a beginner machine and we do not run learner sessions on it. If you have never ridden a geared bike, start on a quad.' },
    { q: 'Is hotel pickup included?', a: transfers.vehicle + ' ' + transfers.outsideDubai },
    { q: 'How do I pay?', a: payment.detail },
    { q: 'Can I cancel and get a refund?', a: policy.cancellation },
    { q: 'Are there hidden charges?', a: 'No. Helmet, briefing, fuel and a guide are in the price. Pickup and drop-off is optional at AED 300, and free if you drive to the Al Awir base yourself. Outer-emirate transfers are quoted separately.' }
  ],
  related: [
    { tag: 'Buggy prices', title: 'Dune Buggy Dubai Price', desc: '11 buggies from Polaris RZR to Can-Am Maverick R.', from: `From AED ${fromPrice(buggies[0])}`, href: '/dune-buggy-dubai/price/', img: buggies[0].image },
    { tag: 'Quad prices', title: 'Quad Biking Dubai Price', desc: 'Six quads, five durations, from age 6.', from: `From AED ${fromPrice(quads[0])}`, href: '/quad-bike-dubai/price/', img: quads[0].image },
    { tag: 'Safari prices', title: 'Desert Safari Dubai Price', desc: '12 shared and private safari packages.', from: `From AED ${safariFromPrice}`, href: '/desert-safari-dubai/price/', img: 'desert-safari-dubai-dune-bashing-land-cruiser' },
    { tag: 'The machine', title: 'KTM Dirt Bike Dubai', desc: 'The full page on the 450, routes and who it suits.', from: `From AED ${fromPrice(dirtbikes[0])}`, href: '/ktm-dirt-bike-dubai/', img: dirtbikes[0].image }
  ],
  guideKicker: 'Dirt bike price guide',
  guideH2: 'How KTM dirt bike Dubai prices work, and which session to book',
  guideIntro: 'The full <strong>KTM dirt bike Dubai price</strong> list explained: why there is one machine and one price variable, who the ride is actually for, and which duration is worth paying for.',
  guideBlocks: [
    { h: 'One machine, priced by time', html: `<p class="lf-lead">There is no fleet to choose from here, only the <a href="/ktm-dirt-bike-dubai/ktm-450-dirt-bike/">KTM 450</a>, so the price is set purely by how long you ride.</p><p>It runs from AED ${fromPrice(dirtbikes[0])} for 30 minutes to AED 700 for an hour, AED 1,200 for two hours, AED 1,500 for three and AED 2,000 for the full four-hour session. No seat options, no engine tiers, just time in the dunes.</p>` },
    { h: 'It is not a beginner machine', html: `<p class="lf-lead">This is the one place on the site where price is not the thing that should decide your booking.</p><p>The KTM 450 is a geared enduro bike for riders 14 and over who can already work a clutch, gears and throttle. If you have never ridden a manual bike in sand, the AED ${fromPrice(dirtbikes[0])} entry ride is not a shortcut into it, a <a href="/quad-bike-dubai/price/">quad</a> is where to start.</p>` },
    { h: 'Which duration to pay for', html: `<p class="lf-lead">The 30-minute slot is a control-check, not a real ride.</p><p>At AED ${fromPrice(dirtbikes[0])} it is enough to learn the bike and cross a few faces. Most riders want the AED 700 hour, which is the balanced session. Two hours and beyond, AED 1,200 to AED 2,000, are for riders who are already fit and confident on a bike, because a dirt bike is far more physical than a buggy or a quad.</p>` },
    { h: 'What is included at every price', html: `<p class="lf-lead">Helmet, safety briefing, fuel, water and a lead guide are in the price, on the AED ${fromPrice(dirtbikes[0])} slot and the AED 2,000 slot alike.</p><p>${transfers.vehicle}</p><p>${payment.detail}</p>` },
    { h: 'How it compares to a buggy or quad', html: `<p class="lf-lead">The dirt bike starts higher than either of the other two, and the reason is the ride, not the engine.</p><p>A single-rider machine needs its own guide and runs in smaller, more supervised sessions, so the AED ${fromPrice(dirtbikes[0])} start sits above the buggy and quad. If you want two people on one price or a first time in the dunes, a <a href="/dune-buggy-dubai/price/">buggy</a> or <a href="/quad-bike-dubai/price/">quad</a> is both cheaper and easier. ${policy.cancellation}</p>` }
  ]
};
