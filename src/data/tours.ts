import type { ClusterData } from '@/components/templates/Cluster.astro';
import { allVehicles, byCategory, fromPrice, type Vehicle } from '@/data/vehicles';
import { bySubject, traitsOf, hero, libraryTwin } from '@/data/images';
import { pageTitle, tidy } from '@/data/seo';

const NOUN = { buggy: 'buggy', quad: 'quad', dirtbike: 'dirt bike' } as const;
const PARENT = {
  buggy:    { label: 'Dune Buggy Dubai', href: '/dune-buggy-dubai/' },
  quad:     { label: 'Quad Bike Dubai',  href: '/quad-bike-dubai/' },
  dirtbike: { label: 'KTM Dirt Bike Dubai', href: '/ktm-dirt-bike-dubai/' }
} as const;
const HERO = {
  buggy: 'dune-buggy-dubai-hero-red-dunes',
  quad: 'quad-biking-dubai-hero-red-dunes',
  dirtbike: 'ktm-dirt-bike-dubai-hero-sunrise-dunes'
} as const;
const base = (c: Vehicle['category']) => PARENT[c].href;

/* The tour hero, resolved from the two places it can come from.

   A photo uploaded onto the tour itself wins. Nothing uploaded falls back to the
   shared hero for the category, which is what the pages without their own
   photography do. Both come out in the same shape so the template does not have to
   know which happened.

   An empty alt is a build failure: an uploaded photo with no alt text ships an image
   nobody using a screen reader can identify, and the image audit would only catch it
   after it reached the built HTML.

   There is deliberately no filename check here. Keystatic renames every upload after
   the field, so an uploaded hero is always <tour>/heroPhoto.webp and the name can no
   longer claim a seat count to be wrong about. The photo belongs to one machine, so
   the seat count it should show is the machine's, and that cannot disagree with
   itself. The filename guards still matter in the shared library, where a photo has
   to be matched to a page it was not shot for. */
function heroFor(v: Vehicle) {
  if (v.heroPhoto) {
    if (!(v.heroPhotoAlt ?? '').trim()) {
      throw new Error(
        `The ${v.name} hero photo has no alt text. Add one sentence describing the photo in the CMS, on the tour itself.`
      );
    }
    return { src: v.heroPhoto, alt: v.heroPhotoAlt!.trim(), focal: v.heroFocal ?? 'right' };
  }
  const shared = hero(HERO[v.category]);
  return { src: shared.src, alt: shared.alt, focal: shared.focal };
}

/* These tables are the FALLBACK for duration cards. Anything the client types into
   the badge and description fields in the CMS wins over them.

   They are keyed by MINUTES, not by the label. The label is free text, so a client
   adding a two-hour slot may reasonably type "2 Hour", "2 hrs" or "2Hour", none of
   which matched the old label-keyed table. The card then rendered the fallback
   badge "Option" above an empty paragraph, which is the bug reported on 10 Aug 2026.
   Minutes is a number field, so 120 is 120 however the label is worded. */
const DURATION_BADGE: Record<number, string> = {
  30: 'Entry ride', 60: 'Most balanced', 120: 'Longer route',
  180: 'Half day', 240: 'Full session'
};
const DURATION_BLURB = (v: Vehicle, minutes: number) => ({
  30:  `The lowest commitment. Enough to learn the controls and cross a few dune faces on the ${v.shortName}.`,
  60:  `The sweet spot for most riders. Time to settle into the ${v.shortName} and get a proper run at the red dunes.`,
  120: `A longer route with more varied terrain and photo stops, for riders already comfortable on the ${v.shortName}.`,
  180: `A half-day session. Suits confident riders and groups pairing the ride with a camp stop.`,
  240: `The longest route we run on the ${v.shortName}. For experienced riders who want maximum time in the dunes.`
}[minutes] ?? `A ${v.shortName} session on the guided ${v.area.toLowerCase()} route, priced per vehicle rather than per person.`);

/* Pick gallery images from the same subject, excluding every image already
   on the page (the vehicle card and all related cards).

   THE BUG THIS FIXES, reported 10 Aug 2026: every one of the eleven buggy tour
   pages showed the same three gallery photos, and the six quad pages did the same.
   The old code took pick(0), pick(1), pick(2) from a pool built the same way for
   every vehicle, so of course every page got the same first three entries. Only
   the vehicle's own photo differed.

   The fix is an OFFSET derived from the vehicle's position in its category, so
   each vehicle starts at a different point in the pool and takes a different
   window. With 17 buggy photos and 11 buggies, no two adjacent pages overlap and
   the set as a whole is spread across the library instead of clustered at index 0.
   audit-contrast.mjs now fails the build if two tour pages ever share an identical
   gallery again, so this cannot quietly regress. */
/* SEAT AND MAKE FILTERING, added 23 Sep 2026 after a client complaint.

   The offset above fixed repetition. It did not fix correctness: the pool was
   filtered by SUBJECT only, so a four-seat Can-Am page could and did open with a
   two-seat Polaris photo, directly beneath a caption reading "4-seat profile" and
   a sentence stating "4 seats". Two of the eleven buggy pages were wrong this way
   and a third, Maverick R 4-Seater, was wrong in its hero as well.

   Seat count is a HARD filter: a photo tagged with a different seat count than the
   vehicle is removed from the pool outright. Photos with no seat tag stay in — a
   distant convoy contradicts nothing.

   Make is a SOFT preference: same-make photos are moved to the front of the pool
   so a Can-Am page opens with a Can-Am, but nothing is excluded on make alone,
   because a brand-pure pool would be too small to keep the eleven galleries
   distinct and the image-variety audit would then fail.

   The fallback chain matters. If the seat-filtered pool cannot fill three slots we
   widen rather than repeat: seat-filtered, then subject-only minus what is already
   on the page, then subject-only minus the vehicle's own card. A too-narrow filter
   that silently repeats a photo would trade a visible bug for one the audit catches
   at deploy time, which is worse for the client than a slightly generic third card. */
function galleryFor(v: Vehicle, taken: string[]) {
  const seatsOk = (n: string) => {
    const t = traitsOf(n);
    return !t?.seats || !v.seats || t.seats === v.seats;
  };
  const wantMake = v.name.toLowerCase().includes('can-am') ? 'canam'
    : v.name.toLowerCase().includes('polaris') ? 'polaris' : undefined;
  const makeOk = (n: string) => !wantMake || traitsOf(n)?.make === wantMake;

  const subject = bySubject(v.category);
  const onPage = subject.filter(n => !taken.includes(n));

  /* Narrowest pool that can still fill three slots, widening only when it cannot.
     Sorting one pool and then indexing into it does NOT work: the per-vehicle
     offset jumps straight past the preferred entries and lands in the tail, which
     is how the first attempt at this put three Polaris photos on a Can-Am page
     even though the Can-Am ones had been moved to the front. */
  const src = [
    onPage.filter(n => seatsOk(n) && makeOk(n)),
    onPage.filter(seatsOk),
    onPage,
    subject.filter(n => n !== libraryTwin(v.image))
  ].find(p => p.length >= 3) ?? subject;

  /* Stride of ONE, not three. The window still moves per vehicle so no two pages
     carry the same set, but consecutive windows overlap instead of consuming three
     entries each, which is what keeps a narrow pool — a five-photo Can-Am
     four-seater pool, say — from wrapping onto itself and repeating a page. */
  const seat = Math.max(0, byCategory[v.category].findIndex(x => x.slug === v.slug));
  const pick = (i: number) => src[(seat + i) % src.length];
  return [
    { image: pick(0), kicker: `${v.seats}-seat profile`, title: v.category === 'buggy' ? 'Open cockpit, roll cage and red-dune stance.' : 'Prepared for soft sand.',
      body: `The ${v.shortName} is set up for the Lahbab route: ${v.engine}, ${v.seats} ${v.seats === 1 ? 'seat' : 'seats'}, and a ride height that copes with soft sand.` },
    { image: pick(1), kicker: 'On the route', title: 'Guide-led lines through the dune bowls.' },
    { image: pick(2), kicker: 'At the base', title: 'Checked and fuelled before every departure.' }
  ];
}

/* A quad and a dirt bike have no harness and no roll cage. */
const gearCheck = (v: Vehicle) => v.category === 'buggy' ? 'harness check' : 'controls check';
const includedFor = (v: Vehicle) => [
  `${v.name} prepared for your selected duration.`,
  `Helmet, safety briefing, ${gearCheck(v)}, fuel and chilled water.`,
  'Lead guide on the route, warm-up check and Lahbab red-dune line control.',
  'Self-drive directions to the Al Awir base, or optional pickup and drop-off for AED 300.'
];
const checkForFor = (v: Vehicle) => [
  `Minimum age for this ${NOUN[v.category]} is ${v.minAge}. Bring photo ID for the booking record.`,
  'Driver switching is only allowed if the guide approves it at a safe stop.',
  'Pregnant guests and anyone with back, neck, heart or recent-surgery concerns should not ride.',
  'Sessions may be moved if wind or heat make the route unsafe. We will contact you first.'
];
const flowFor = (v: Vehicle) => [
  { h: 'Pickup or arrival', p: 'Self-drive directions sent after confirmation, or add pickup and drop-off for AED 300.' },
  { h: 'Safety briefing', p: `Helmet fitting, controls, guide signals and stopping rules for the ${NOUN[v.category]}.` },
  { h: 'Warm-up check', p: 'The guide checks your control on flat sand before moving to bigger faces.' },
  { h: 'Guided route', p: 'A lead guide sets the pace and a sweep stays at the back so the group never splits.' },
  { h: 'Photos and return', p: 'Photo stop at the best light, back to base, then transfer or self-drive return.' }
];
const safetyFor = (v: Vehicle) => [
  { label: 'Guide-led', h: 'Follow the lead line', p: 'Guests stay behind the guide on the planned red-dune route.' },
  { label: 'Briefed first', h: 'No blind starts', p: 'Controls, helmet, signals and stopping rules are explained before anyone moves.' },
  { label: 'Age checked', h: `Minimum age ${v.minAge}`, p: `This ${NOUN[v.category]} is only released to riders aged ${v.minAge} and over.` },
  { label: 'Weather aware', h: 'We move, not risk it', p: 'High wind or extreme heat means a rescheduled slot rather than a run.' }
];

const faqsFor = (v: Vehicle): { q: string; a: string }[] => {
  const cheapest = v.durations[0], list = v.durations.map(d => `${d.label} AED ${d.price.toLocaleString('en-US')}`).join(', ');
  return [
    { q: `How much is the ${v.shortName} in Dubai?`, a: `${v.name} pricing is ${list}. Every price is per vehicle, not per person.` },
    { q: `Is the ${v.shortName} good for first-time riders?`, a: v.minAge <= 12
        ? `Yes. This is one of the easiest options we run, and the briefing plus warm-up covers everything before you set off.`
        : `It depends on the rider. The briefing and warm-up check come first, and the guide will hold the pace back if anyone needs it. If it is your very first time, tell us when booking and we will recommend the right starting point.` },
    { q: 'What is the minimum age?', a: `Riders must be ${v.minAge} or over for the ${v.shortName}. Bring photo ID for the booking record.` },
    { q: 'Do I need a driving licence?', a: 'No licence is required on guided routes. Photo ID is enough.' },
    { q: 'Is hotel pickup available?', a: 'Yes, as an option. Pickup and drop-off within Dubai and Sharjah costs AED 300 on buggy, quad and dirt bike bookings. Most guests drive to the Al Awir base instead, which costs nothing and there is parking on site. Outer-emirate transfers are quoted with the booking.' },
    { q: 'What should I wear?', a: 'Closed shoes, clothes you do not mind getting sandy, and sunglasses. We provide the helmet.' },
    { q: 'How do I book?', a: `Message us on WhatsApp with your date, group size and the duration you want. We reply with availability and the total in AED, usually within a few minutes.` },
    { q: 'How do I pay, and when?', a: 'Cash, card and bank transfer are all accepted. Nothing is due when you book: you pay on the spot at the Al Awir base before you ride. No deposit is taken to hold a standard slot.' },
    { q: 'How much is pickup and drop-off?', a: 'AED 300 within Dubai and Sharjah, and it is optional rather than built into the price. Driving yourself is free. Free hotel pickup applies to desert safari bookings, not to buggy, quad or dirt bike sessions. Transfers from Ajman, Abu Dhabi and Ras Al Khaimah are quoted with the booking.' },
    { q: 'Can I cancel or reschedule?', a: 'Cancel more than 24 hours before your slot and you get a full refund. Inside 24 hours we will always try to move you to another date rather than charge you. If weather makes the route unsafe we reschedule at no cost.' },
    { q: 'How long should I book?', a: `${cheapest.label} is a taster. For most riders an hour is the sweet spot. Longer routes suit riders who already know what they are doing.` }
  ];
};

/* Every other vehicle in the same category first, then the closest alternative
   from another category. Same-category options are the genuinely relevant next choices. */
const relatedFor = (v: Vehicle) => {
  /* Rotated, not sliced from the top. The list is in a fixed fleet order, so taking
     the first six gave nearly every buggy page the same six cross-sell cards and
     put the same Polaris photo on sixteen pages. Starting each vehicle at its own
     position walks the whole fleet instead, and still keeps the cards inside the
     same category where the comparison is useful. */
  const all = byCategory[v.category];
  const at = Math.max(0, all.findIndex(x => x.slug === v.slug));
  const sameCat = [...all.slice(at + 1), ...all.slice(0, at)];
  const otherCat = allVehicles.filter(x => x.category !== v.category)
    .sort((a, b) => Math.abs(fromPrice(a) - fromPrice(v)) - Math.abs(fromPrice(b) - fromPrice(v)))
    .slice(0, Math.max(0, 6 - sameCat.length));
  return [...sameCat, ...otherCat].slice(0, 6).map(x => ({
    tag: x.category !== v.category
      ? `Try ${NOUN[x.category]}`
      : x.seats > v.seats ? 'More seats'
      : x.seats < v.seats ? 'Fewer seats'
      : fromPrice(x) > fromPrice(v) ? 'More power' : 'Lower price',
    title: x.shortName, desc: x.blurb, from: `From AED ${fromPrice(x).toLocaleString('en-US')}`,
    href: `${base(x.category)}${x.slug}/`, img: x.image
  }));
};

const guideBlocksFor = (v: Vehicle) => {
  const n = NOUN[v.category];
  const price = (i: number) => v.durations[i] ? `AED ${v.durations[i].price.toLocaleString('en-US')}` : '';
  const ladder = v.durations.map(d => `${d.label} at AED ${d.price.toLocaleString('en-US')}`).join(', ');
  const seatWord = v.seats === 1 ? 'a single rider' : `${v.seats} people`;
  return [
    { h: `Who the ${v.shortName} suits`,
      html: `<p class="lf-lead">The ${v.name} is a ${v.engine} ${n} carrying ${seatWord}, run on the ${v.area.toLowerCase()} from our Al Awir base.</p>
<p>${v.blurb} The minimum age is <span class="pill">${v.minAge}+</span>, and that limit is not negotiable: it reflects the weight of the machine, the speed it reaches in soft sand, and how much physical control the rider needs when a dune face steepens unexpectedly.</p>
${v.name.startsWith('Can-Am') ? `<p>Choosing between the Can-Am models? Our <a href="/blogs/can-am-x3-vs-maverick-r-dubai/">Can-Am X3 vs Maverick R comparison</a> sets out who each one suits, how far apart the prices are, and when a Polaris is the better first booking.</p>\n` : ''}<p>If you have never been off-road before, say so when you book. The guide holds the group pace to the least confident rider, and the warm-up on flat sand exists precisely so nobody is learning the controls halfway up a dune. Riders who already have experience usually find the first ten minutes slow, then the route opens up.</p>
<p>Group size matters as much as machine choice. A ${n} of this size sits naturally in a convoy of four to eight vehicles. Larger bookings get staged in waves so the guide can keep every rider in sight rather than stretching the line across two dune bowls.</p>` },

    { h: 'Which duration to book',
      html: `<p class="lf-lead">Pricing is per ${n}, never per person: ${ladder}.</p>
<p>The shortest slot is a taster. It is long enough to learn the throttle, complete the briefing, and cross a handful of dune faces, but not long enough to get genuinely comfortable. Guests who book it and enjoy it almost always wish they had booked longer, which is worth knowing before you choose.</p>
<p>An hour is the sweet spot for most first-time riders. You get the warm-up, a proper route through the dune bowls, a photo stop at the best light, and enough time that the controls stop feeling foreign. If you are only doing this once on your trip, book the hour.</p>
${v.durations.length > 2 ? `<p>Longer routes suit riders who already know what they are doing, or groups combining the ride with a camp stop. Beyond two hours you are into genuinely varied terrain rather than repeating the same bowls, and the guide can extend the line further into the belt.</p>` : `<p>This ${n} runs on two durations only. If you want a longer session, the open-desert options in the same fleet extend to three and four hours.</p>`}
<p>One practical note: if you are travelling in from Sharjah, Ajman or Abu Dhabi, book at least an hour. A thirty-minute session rarely justifies a ninety-minute drive each way.</p>` },

    { h: 'What actually happens at Lahbab',
      html: `<p class="lf-lead">Our base sits on the Dubai-Hatta road at Al Awir, at the edge of the <span class="pill">Lahbab red dunes</span>, roughly 45 minutes from Downtown Dubai.</p>
<p>The red colour is iron oxide in the sand, not a camera filter. It is why this belt photographs the way it does, and why the light in the last hour before sunset is worth planning around. The dunes here run from gentle flats near the base to steep faces further in, which is what makes the area workable for beginners and experienced riders on the same route.</p>
<p>On arrival the team checks your booking, fits a helmet and runs the safety briefing. Nothing moves until ${v.category === 'buggy' ? 'harnesses' : 'the controls'} are checked and everyone has confirmed they understand the guide signals. The warm-up happens on flat sand where mistakes cost nothing.</p>
<p>From there the guide leads and a sweep rider stays at the back, so the group never splits. The route builds gradually: flat ground, then rolling sections, then the steeper bowls once the guide is satisfied everyone can place the vehicle where they intend to.</p>` },

    { h: 'Pickup, transfers and planning your day',
      html: `<p class="lf-lead">Most guests drive themselves to Al Awir, and that is the option we would pick too.</p>
<p>There is parking on site and we send directions once the booking is confirmed, so getting there costs nothing. If you would rather be collected, pickup and drop-off within Dubai and Sharjah is <strong>AED 300</strong> and it is arranged when you book rather than sorted out on the day: send your hotel name or a pinned location. Free hotel pickup applies to <a href="/desert-safari-dubai/">desert safari</a> bookings, where the 4x4 is collecting you anyway.</p>
<p>Drive times vary more than people expect. Downtown and Deira are around 35 minutes, Dubai Marina and Palm Jumeirah closer to an hour. Outer-emirate pickups from Ajman, Abu Dhabi or Ras Al Khaimah take longer and are quoted separately. See the <a href="/locations/dune-buggy-near-downtown-dubai/">Downtown</a>, <a href="/locations/dune-buggy-near-dubai-marina/">Marina</a>, <a href="/locations/dune-buggy-from-sharjah/">Sharjah</a> and <a href="/locations/dune-buggy-from-abu-dhabi/">Abu Dhabi</a> pages for what to confirm before leaving.</p>
<p>If the ride is part of a bigger day, the late-afternoon slot pairs naturally with a <a href="/desert-safari-dubai/">desert safari</a> and BBQ camp stop, rather than booking the two as separate trips on separate days.</p>` },

    { h: 'Best time of year, and what to wear',
      html: `<p class="lf-lead">October to April is the most comfortable window, with daytime highs of 24 to 30 degrees and cool evenings.</p>
<p>May to September still works well, but sessions move to early morning shortly after sunrise, or late afternoon once the sand has cooled. The dunes hold their colour year-round, so summer photographs are just as good; you simply ride earlier.</p>
<p>Wind matters more than heat. On a high-wind day, visibility inside the dune bowls drops fast and blowing sand becomes genuinely unpleasant. We move the slot rather than run it, and we will contact you before you set off rather than after you arrive.</p>
<p>Wear closed shoes, clothes you do not mind getting sandy, and bring sunglasses and sunscreen. We provide the helmet. Avoid loose scarves, long unsecured hair and anything that can catch. Contact lens wearers should bring a spare pair.</p>` },

    { h: 'Safety, gear and what is included',
      html: `<p class="lf-lead">Helmets are mandatory and included in every price on this page. The briefing is not optional.</p>
<p>Guides carry recovery gear and stay with the group throughout. We do not send unaccompanied vehicles into the dunes, and we do not run sessions when heat or visibility make the route unsafe. Every machine is checked and fuelled before departure rather than between bookings.</p>
<p>No UAE or international driving licence is required on guided routes. Bring photo ID for the booking record. Pregnant guests, and anyone with back, neck, heart or recent-surgery concerns, should not ride: the terrain produces sudden vertical movement that no amount of careful driving removes.</p>
<p>Included in the price: the ${n} for your chosen duration, helmet, safety briefing, ${gearCheck(v)}, fuel, chilled water and a lead guide. There is no fuel surcharge, no gear rental fee and no per-head add-on at the base.</p>` },

    { h: 'How to book',
      html: `<p class="lf-lead">Message us on WhatsApp with your date, group size, rider ages and the duration you want.</p>
<p>We reply with availability, the total in AED and a pickup plan, usually within a few minutes. No deposit is needed to hold a standard slot.</p><p>Payment is on the spot at the Al Awir base before you ride: cash, card or bank transfer, whichever suits you. Nothing is taken when you book. Driving yourself to the base is free, pickup and drop-off within Dubai and Sharjah is optional at AED 300, and free cancellation applies up to 24 hours before your slot.</p>
<p>Weekend and public-holiday afternoons fill first, particularly between October and April. If your dates are fixed, message earlier rather than later. If your dates are flexible, tell us and we will suggest the quieter slots, which usually means a better ride as well as easier availability.</p>` }
  ];
};

/* The Raptor is the one quad with gears and a clutch, and the one people search for by
   price to BUY. The shared copy speaks to first-timers, which is wrong for it, so this page
   has its own opening, answers and guide sections. Approved by Roshaan, 30 Dec 2026. */
const RAPTOR = 'yamaha-raptor-700cc';
const aed = (n: number) => `AED ${n.toLocaleString('en-US')}`;
const quadPrice = (slug: string, minutes: number) => {
  const p = byCategory.quad.find(q => q.slug === slug)?.durations.find(d => d.minutes === minutes)?.price;
  if (p == null) throw new Error(`tours.ts: no ${minutes} minute price for ${slug}, used on the Raptor page`);
  return aed(p);
};

function raptorCopy(v: Vehicle, d: ClusterData): ClusterData {
  const half = quadPrice(RAPTOR, 30), hour = quadPrice(RAPTOR, 60);
  const open = 'single-seat-open-desert', boundary = 'single-seat-boundary';
  const rows = v.durations.map(x => `<tr><td>${x.label}</td><td>${aed(x.price)}</td></tr>`).join('');
  const faqs = d.faqs.flatMap(f => {
    if (f.q.includes('first-time riders')) return [
      { q: 'Is the Yamaha Raptor 700 manual or automatic?', a: 'Manual. It has five gears, reverse and a hand clutch, and you change gear yourself for the whole ride.' },
      { q: f.q, a: `No. You need to have used a clutch and gears before, on a quad or a motorbike. For a first ride, take the single seat boundary quad from ${quadPrice(boundary, 30)}, or the open desert quad from ${quadPrice(open, 30)} if you have ridden a quad before. If you arrive without the experience, the guide will move you to a more suitable machine.` },
      { q: 'What is the top speed of the Raptor 700?', a: 'Yamaha does not give an official top speed, so we do not quote one. On our rides the guide sets the pace for the group and the dunes that day.' }
    ];
    if (f.q === 'How long should I book?') return [{ q: f.q, a: 'Book the hour if you can. In 30 minutes the briefing and warm-up take part of your slot, and the hour leaves you a proper run in the dunes.' }];
    return [f];
  });
  const guideBlocks = [
    { h: 'Yamaha Raptor 700 price in the UAE: to ride or to buy',
      html: `<p class="lf-lead">Riding one with us costs ${half} for 30 minutes or ${hour} for 1 hour. We rent the Raptor with a guide. We do not sell it.</p><table><thead><tr><th>Ride time</th><th>Price per quad</th></tr></thead><tbody>${rows}</tbody></table><p>If you want to buy one, adverts on UAE classified sites in December 2026 asked from about AED 16,500 for an older Raptor 700 to about AED 41,000 for a 2026 model. Those are asking prices, so check the current adverts. An hour in soft sand will tell you more about the machine than an advert can.</p>` },
    { h: 'Is the Raptor 700 manual or automatic?',
      html: `<p class="lf-lead">It is manual, with five gears, reverse and a hand clutch.</p><p>Yamaha lists the <a href="https://www.yamahamotorsports.com/models/26-raptor-700-r/specs" rel="noopener">Raptor 700R</a> with a 686cc engine, which everyone rounds up to 700. The power goes to the rear wheels only.</p><p>You work the clutch with your left hand, change gear with your left foot and use a thumb throttle. In soft sand you do all of that while the quad moves under you. That is why we ask about your riding before we confirm the Raptor.</p>` },
    { h: 'Raptor 700 or a standard open desert quad?',
      html: `<p class="lf-lead">Take the Raptor if you already ride with gears. Take the open desert quad if you want the same red dunes with less to manage.</p><table><thead><tr><th></th><th>Raptor 700</th><th>Open desert quad</th></tr></thead><tbody><tr><td>30 minutes</td><td>${half}</td><td>${quadPrice(open, 30)}</td></tr><tr><td>1 hour</td><td>${hour}</td><td>${quadPrice(open, 60)}</td></tr><tr><td>Engine</td><td>700cc</td><td>250–350cc</td></tr><tr><td>Who it suits</td><td>Riders used to a clutch</td><td>Riders with some quad experience</td></tr></tbody></table><p>Both follow a guide into the open red dunes, not a fenced track. See the <a href="/quad-bike-dubai/single-seat-open-desert/">single seat open desert quad</a>, or every quad on the <a href="/quad-bike-dubai/price/">quad biking price</a> page.</p>` },
    ...d.guideBlocks.map(b => {
      if (b.h.startsWith('Who the')) return { ...b, html: b.html.replace(/<p>If you have never been off-road before[\s\S]*?<\/p>/, '<p>Tell us what you have ridden when you book: which quad or motorbike, and whether it had a clutch. The guide checks your control on flat sand before the route opens.</p>') };
      if (b.h === 'Which duration to book') return { ...b, html: `<p class="lf-lead">Book the hour. It costs ${hour}, against ${half} for 30 minutes, and gives you twice the time.</p><p>Thirty minutes is short on this machine. The briefing and the warm-up take part of it, and it takes a few dunes to settle into the power.</p><p>Two hours and more suit riders who are used to a sport quad. It is physical: you steer with your body and work the clutch the whole way, so be honest about how long you can ride well.</p>` };
      if (b.h === 'What actually happens at Lahbab') return { ...b, html: b.html.replace(', which is what makes the area workable for beginners and experienced riders on the same route', '') };
      return b;
    })
  ];
  return {
    ...d,
    title: pageTitle(`Yamaha Raptor 700 Rental Dubai | Price from ${half}`),
    description: `Ride a Yamaha Raptor 700 in Dubai from ${half} for 30 minutes or ${hour} for 1 hour. Manual gears, open red dunes, guide, helmet and fuel included.`,
    h1Lead: 'Yamaha', h1Em: 'Raptor 700', h1Tail: 'Quad Bike Rides in Dubai',
    lede: `Riding a Yamaha Raptor 700 in Dubai costs ${half} for 30 minutes or ${hour} for 1 hour, per quad. It is a manual sport quad with a clutch and five gears, for riders who have used them before. You follow a guide into the open red dunes, with helmet, briefing and fuel included.`,
    guideIntro: 'What the <strong>Yamaha Raptor 700</strong> costs to ride, how its gears work, who should take a smaller quad instead, and how the red-dune route runs.',
    faqs, guideBlocks
  };
}

function baseTourData(v: Vehicle): ClusterData {
  const n = NOUN[v.category];
  const durationCopy: ClusterData['durationCopy'] = {};
  v.durations.forEach(d => {
    durationCopy[d.label] = {
      badge: d.badge?.trim() || DURATION_BADGE[d.minutes] || 'Option',
      blurb: d.blurb?.trim() || DURATION_BLURB(v, d.minutes)
    };
  });
  const from = fromPrice(v);
  const related = relatedFor(v);
  return {
    vehicle: v,
    crumbParent: PARENT[v.category],
    title: pageTitle(`${v.name} Dubai | From AED ${from.toLocaleString('en-US')}`),
    description: `Book the ${v.name} in Dubai from AED ${from.toLocaleString('en-US')}. ${v.engine}, ${v.seats} ${v.seats === 1 ? 'seat' : 'seats'}, age ${v.minAge}+, guided ${v.area.toLowerCase()} route. WhatsApp +971 56 209 5713.`,
    heroImage: heroFor(v),
    eyebrow: `${v.engine} · ${v.seats} ${v.seats === 1 ? 'seat' : 'seats'} · age ${v.minAge}+`,
    h1Lead: v.shortName.split(' ')[0], h1Em: v.shortName.split(' ').slice(1).join(' '), h1Tail: 'Dubai',
    lede: `${v.blurb} Guided on the ${v.area.toLowerCase()}, with helmet, briefing, fuel and a lead guide included. Price is per ${n}, not per person.`,
    specs: [
      { label: 'Vehicle', value: v.shortName },
      { label: 'Engine', value: v.engine },
      { label: 'Seats', value: `${v.seats} ${v.seats === 1 ? 'rider' : 'riders'}` },
      { label: 'Minimum age', value: `${v.minAge}+` },
      { label: 'Route', value: v.area }
    ],
    durationCopy,
    included: includedFor(v), checkBefore: checkForFor(v),
    flow: flowFor(v),
    whyH2: `Why the ${v.shortName} is worth the slot.`,
    whyLede: `${v.engine}, ${v.seats} ${v.seats === 1 ? 'seat' : 'seats'}, and a setup built for the ${v.area.toLowerCase()}.`,
    /* The gallery pool excludes the LIBRARY TWIN of every photo already on the page,
       not the path. A tour photo is a copy of a library photo under a different URL,
       so filtering by path would let the same picture appear twice, once as a card
       and once in the gallery, and the reuse audit compares src strings so it would
       not see it. */
    gallery: galleryFor(v, [v.image, ...related.map(r => r.img)].map(libraryTwin).filter((n): n is string => !!n)),
    safety: safetyFor(v),
    faqs: faqsFor(v),
    related,
    guideKicker: `${v.shortName} guide`,
    guideH2: `How to choose the ${v.name} ride`,
    guideIntro: `Everything worth knowing before booking the <strong>${v.name}</strong> in Dubai: which duration fits, what is included, age limits, pickup, and how the Lahbab red-dune route actually runs.`,
    guideBlocks: guideBlocksFor(v)
  };
}

export const tourData = (v: Vehicle): ClusterData => {
  const d = baseTourData(v);
  return v.slug === RAPTOR ? raptorCopy(v, d) : d;
};

export const allTours = allVehicles.map(v => ({ v, data: tourData(v) }));
export { byCategory };
