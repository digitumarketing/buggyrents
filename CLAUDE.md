# BuggyRents — project memory

Read this first in any BuggyRents session. It is the standing brief.

## Where the documentation lives, and why it is arranged this way

The git repository root is `site/`, not the folder above it. Until 19 Aug 2026 these
documents sat in the parent folder, which meant they were on one laptop and nowhere
else: everything explaining *why* the code is the way it is would have been lost with
that machine, leaving a repo full of decisions nobody could reconstruct.

| File | Purpose |
|---|---|
| `site/CLAUDE.md` | This file. The standing brief. |
| `site/docs/HANDOVER.md` | Session history and the forward plan. Read after this. |
| `site/docs/ARTICLE-PROMPT.md` | Master copy of the blog article prompt, and the skill itself. |
| `site/.claude/skills/buggyrents-article/SKILL.md` | **Symlink** to the file above. Do not replace with a copy. |
| `site/docs/SEO-PLAN.md` | The 90-day SEO, AEO and GEO plan and the monthly client report format. |
| `site/docs/KEYWORDS.md` | The working keyword pool, what owns each group, and the content work list. |
| `site/docs/OFFSITE.md` | Everything outside the domain: citations audit, priority order, and the NAP block. |
| `site/docs/LEADS-SETUP.md` | Leads database, GoHighLevel and the ads page: setup steps and how an ad click becomes an offline conversion. |
| `site/docs/GTM-SETUP.md` | The GTM container build sheet. Every tag on this site lives there. |
| `site/.claude/skills/_upstream/` | Vendored third-party skills, their licence and the rules for touching them. |

**Seven skills are vendored from `inhouseseo/superseo-skills`, Apache 2.0.** They sit in
`.claude/skills/` alongside `buggyrents-article` and they are upstream property: do not
edit them, and re-vendor rather than patch. `.claude/skills/_upstream/VENDORED.md` records
the revision, which four skills were deliberately left behind, and why. Two of those four
were rejected for the reason this section exists: they would have become a second article
master and a second owner of the §5 keyword figures.

**When a vendored skill and `buggyrents-article` disagree, `buggyrents-article` wins.** It
is the only one that knows the hard rules in its STEP 5, and a breach of those fails the
build rather than the review.

**The article prompt is a skill as of 5 Sep 2026, by symlink rather than by copy.**
`.claude/skills/buggyrents-article/SKILL.md` points at `docs/ARTICLE-PROMPT.md`, so it
loads automatically in any session opened here and stays version controlled in one
place. Git stores it as a symlink, mode `120000`, not as duplicated content.

Same reasoning as `../CLAUDE.md`, and for the same demonstrated reason: before this,
a copy of the prompt lived outside the repo and had already drifted, saying "fourteen
audits" while the repo copy said "fifteen" and the true count was sixteen. A copy of a
document is a second thing to maintain and the two are indistinguishable to whoever
reads one of them next.

The prompt carries YAML frontmatter (`name`, `description`) because the skill format
requires it. Leave that block at the very top: it has to be the first bytes of the file
or the skill will not be recognised.

**`../CLAUDE.md` is a symlink to this file. Do not delete it and do not replace it with
a copy.** Claude Code discovers `CLAUDE.md` in the working directory and its parents,
and the working directory is the folder *above* the repo. Without that symlink this
brief stops loading automatically and every session starts blind. With a copy instead of
a symlink, the two drift apart within a week and nobody knows which one is true.

---

## 1. The business

| Field | Value |
|---|---|
| Brand | Buggy Rents (wordmark) / BuggyRents (domain) |
| Domain | buggyrents.com |
| Phone + WhatsApp | +971 56 209 5713 → `wa.me/971562095713` |
| Email | Buggyrents@gmail.com |
| Address (GBP) | Dubai Marina, Dubai, UAE — **changed 14 Oct 2026** when the client moved the Google Business Profile. Lives in Keystatic Site settings and feeds the schema, footer and contact page. |
| Riding base | Al Awir, on the Dubai-Hatta road at the Lahbab red dunes. **Unchanged.** Every ride starts here, so page copy keeps saying "the Al Awir base". The GBP address is not where guests ride; llms.txt states both and says which is which. |
| Google Place ID | ChIJYQfY7fNvXz4RrYzNVSpet4s (was ChIJo88Daad39T4RnM7myjfeJdQ until 14 Oct 2026) |
| Pickup | Any hotel, tower or villa in Dubai and Sharjah, client confirmed 5 Nov 2026. The area list is Keystatic > Content > Pickup areas, shown on `/locations/`. **Do not build a page per area** — see the comment on `pickupAreas` in `keystatic.config.ts`. |
| Social | **5 live accounts** — facebook/buggyrents · instagram/buggyrents · tiktok/@buggyrents · youtube channel UCxg840PdCcCJ0GCnG018EBg · pinterest/buggyrents. Recorded as "none" until 10 Aug 2026, which was wrong. In footer and in schema `sameAs`. |
| Live chat | WhatsApp chat on the ads landing pages (`/lp/`) only, `WhatsAppChat.astro`. The rest of the site keeps the plain WhatsApp button (client, 23 Dec 2026). |
| Award | **None shown, removed 3 Dec 2026.** Client confirmed no TripAdvisor listing exists yet, and ChatGPT was labelling the Travellers' Choice claim "not verified". Re-add in Keystatic Site settings > awards only with the live listing URL. |
| Founded | 2020 |
| Guests served | 17K+ |
| Google rating | 4.9 from 463 reviews (client, 3 Dec 2026). Lives in Site settings and feeds `{reviewCount}`. |
| GitHub | github.com/digitumarketing |
| Cloudflare | buggyrents@gmail.com |
| Competitor | desertbuggyrental.com |

**The old WordPress site is still live on buggyrents.com** and ranks on these URLs.
`astro.config.mjs` carries 301s for all of them; verified against page-sitemap.xml
10 Aug 2026. `/dune-buggy-dubai/` and `/quad-bike-dubai/` match the new URLs exactly
and need none. Do not remove the redirects: without them every ranking page 404s
the moment the domain switches.

| Old URL | Goes to |
|---|---|
| /dune-buggy-rental-dubai/ , /dune-buggy-rental/ | /dune-buggy-dubai/ |
| /atv-rental-dubai/ , /quad-bike-rental-dubai/ | /quad-bike-dubai/ |
| /dirt-bike-rental-dubai/ , /dirt-bike-dubai/ | /ktm-dirt-bike-dubai/ |
| /contact-us/ , /thank-you/ | /contact/ |

**Each redirect is written twice, and both copies are needed.** Astro strips the trailing
slash when it turns `redirects` in `astro.config.mjs` into `dist/_redirects`, but WordPress
published every one of these URLs *with* a slash, so that is the form Google indexed and the
form a visitor clicks. Cloudflare matches `_redirects` on the exact path. The slashed forms
are therefore written by hand in `public/_redirects`, which the adapter merges in above the
generated rules. Do not "tidy up" the duplication, and do not add slashed keys to
`astro.config.mjs` instead — Astro answers those with a duplicate rule and a stray
meta-refresh HTML page rather than a 301.

**Every other redirect lives in the CMS (Keystatic > SEO > Redirections), added 15 Oct 2026.**
One JSON file per redirect in `src/content/redirects/`, each with a type (301/302/307/308) and
an Active switch. They are turned into rules by `scripts/build-redirects.mjs`, which runs
between `astro build` and the audits and appends each row to `dist/_redirects` in both slash
forms. Add new redirects there, not in code. The legacy page redirects above stay in code and
win over any CMS row that repeats them. A CMS row that cannot be applied safely (From is a
live page, To is not a page, a loop) is skipped with a warning instead of failing the deploy,
so a client typo never blocks their other edits; chains are flattened to the final page.
Each entry stores its type as a Keystatic conditional, `"type": { "discriminant": "301", "value": "/to/" }`,
so the Destination box appears only once a redirect type is picked and is hidden for 410. That is
Keystatic prints a conditional in a list column as `[object Object]`, so
`scripts/patch-keystatic.mjs` (run by `postinstall`) changes that one line in Keystatic's UI to
print the discriminant, which is what makes the Type column read 301 / 410. After a Keystatic
upgrade, check it still applies; if not it warns and the column falls back, nothing else breaks.
**410 Content Deleted** is a type in the same section, for pages removed for good. `_redirects`
cannot answer 410, so `src/worker.ts` (a custom adapter entry, otherwise identical to the default)
answers those paths with status 410 and the 404 page as the body. A deleted path has no file, so
the asset router would 404 it before the Worker runs; on Cloudflare's build only (`WORKERS_CI`),
`build-redirects.mjs` appends the 410 paths to `run_worker_first` in `wrangler.toml` so they reach
the Worker. A local build never edits `wrangler.toml`. If that step fails the paths simply 404.
The Keystatic sidebar is grouped (Content / Site / SEO) via `ui.navigation`: a new collection or
singleton must be added to a group there or it will not show in the admin.
The first ten rows are old WordPress blog posts found 404ing in Search Console on 15 Oct 2026.

**`run_worker_first` in `wrangler.toml` is load-bearing.** With `not_found_handling = "404-page"`
Cloudflare's asset router answers anything with no file behind it and never reaches the Worker.
That is right for typos and wrong for `/keystatic`, `/keystatic/*` and `/api/*`, which exist only
inside the Worker. Remove that line and the CMS and the contact form both start returning the
404 page. Bare `/keystatic` is listed separately because `/keystatic/*` does not match it.

**Never** reintroduce: `desertbuggyrental`, `+971 52 440 9525`, their tawk.to ID, their social handles, `#E8762D`, `rgba(20,184,200,…)`.

**No trade licence number.** Client confirmed 8 Aug 2026 the number is not available yet — "wo abi
ne ha, to us ko abi kahen na likho". Do not write a licence number, and do not write a placeholder
that looks like one, on Terms, About, footer or in schema. Leave the claim out entirely until the
client supplies a real number.

**Contact form submits to both** — POST to the Cloudflare Worker which emails Buggyrents@gmail.com,
and open WhatsApp with the same body. Decided 8 Aug 2026.

**Never write "DTCM"** anywhere in page content, copy, meta or schema — client instruction, 7 Aug 2026.
The file `templates/BuggyRents-about-dtcm-trust-page.html` keeps its name on disk but its
DTCM trust claims must not be reproduced. No trade licence number until the client supplies one.

---

## 2. THE RULE — follow the attached templates exactly

The HTML files in this folder are the **layout specification**. Reproduce their section
structure, order and component patterns. **Do not invent new layouts.**
If a page type has no template here, **ask the client for one before building.**

Root folder = core templates. `templates/` subfolder = everything else.

| Page type | Template file | System | Sections |
|---|---|---|---|
| Homepage | `BuggyRents-home.html` | `dbr-*` | 13 |
| Category pillar (Dune Buggy, Quad, KTM, Safari) | `BuggyRents-dune-buggy.html` | `dbr-pillar__*` | 8 |
| Tour / product | `BuggyRents-polaris-rzr-2-seater.html` | `dbr-cluster__*` | 10 |
| Price guide | `BuggyRents-dune-buggy-price-guide.html` | `dbr-cluster__*` | 10 |
| FAQ | `BuggyRents-dune-buggy-faqs.html` | `dbr-about__*` | 11 |
| Location | `BuggyRents-Sharjah-Full-Rebrand.html` | `dbr-location__*` | 9 |
| Audience pillar | `templates/BuggyRents-dubai-desert-adventures-audience.html` | `dbr-pillar__*` | 8 |
| Audience sub-page | `templates/BuggyRents-corporate-groups-page.html` | `dbr-support__*` | 9 |
| About us | `templates/BuggyRents-about-dtcm-trust-page.html` | `dbr-about__*` | 11 |
| Privacy policy | `templates/BuggyRents-privacy-policy.html` | `dbr-support__*` | 9 |
| Refund policy | `templates/BuggyRents-refund-policy.html` | `dbr-support__*` | 9 |
| Contact | `templates/BuggyRents-contact-page.html` | `dbr-contact__*` | 6 |
| Blog index | `templates/BuggyRents-blogs.html` | `dbr-blogs__*` | 3 |
| Blog article | `templates/BuggyRents-5-quadbike-mistakes.html` | `dbr-hero` + `dbr-article-wrap` + `dbr-final-cta` | 3 |
| 404 | `templates/BuggyRents-404-page.html` | `dbr-error-*` | 4 |
| HTML sitemap | `templates/BuggyRents-html-sitemap.html` | utility classes | 3 |

**Reuse — 16 page types, only 11 systems:**
- `dbr-cluster` → tour pages **and** price guides
- `dbr-pillar` → category pillars **and** audience pillar
- `dbr-about` → FAQ pages **and** about us
- `dbr-support` → privacy, refund, **and** audience sub-pages (also terms, safety, fleet)

### Section maps

**Pillar (8):** hero → reviews strip `--light` → vehicle grid `--dark` → decision cards `--light` → process `--sand` → FAQ `--sand #faq` → long-form `--content` → cross-sell `--light`

**Cluster / tour + price (10):** hero → spec-strip → duration & price cards `--light #combos` → what's included `--sand` → process `--light` → why this vehicle `--dark` → safety rules `--sand` → FAQ `--light` → compare next options `--sand` → how to choose (long-form) `--light`

**FAQ / about (11):** hero → trust-strip → intro `--light` → what to confirm `--dark` → pick your question `--sand` → what's handled `--light` → reviews `--reviews` → ask the team `--sand` → FAQ accordion `--faq` → related links `--links` → final CTA `__final`

**Location (9):** hero → stats → intro `--light` → activity by control style `--sand` → pickup process `--light` → confirm before leaving `--dark` → FAQ `--light #faq` → nearby pages `--sand` → final CTA `__final #book`

**Support (9):** hero → trust-strip → intro `--light` → confirm before payment `--sand` → details that change the recommendation `--dark` → question-to-booking path `--light` → FAQ `--faq` → related pages `--sand` → final CTA `__final`

**Contact (6):** hero → fastest contact route `--main` → form section → social `--social` (omit, no accounts) → FAQ `--faq` → final CTA `__cta`

**Blog index (3):** hero → post list → CTA
**Blog article (3):** hero → `dbr-article-wrap` (key takeaways → what to expect → main h2/h3 body → how to book → comparison table → FAQ) → final CTA
**404 (4):** error hero → recovery → pillar links → help

Section modifiers: `--light` `--dark` `--sand` `--content` `--reviews` `--faq` `--links` `--main` `--social`.

### Contact form spec
Fields: `website_url` (hidden, marks the email as possible spam, **never** drops it), `name`, `phone`, `email`, `message`.
Submits to WhatsApp or email in exactly this body:

```
Hi BuggyRents,

Name:
Phone:
Email:

Message:
```

---

## 3. Client decisions already made — do not re-ask

- **Design:** competitor clone structure + BuggyRents identity
- **Stack:** Astro 5 + Keystatic CMS + Cloudflare Pages via GitHub (Hostinger rejected)
- **Fonts:** Option A — Plus Jakarta Sans (headings) + Instrument Sans (body)
- **Colours:** orange `#FF6600`, navy `#323D4E`, gold `#FFC757`, sand `#FAE7C0` — sampled from the logo
- **Orange as TEXT uses `var(--c-orange-text)`, never `var(--c-orange)`.** Approved 8 Aug 2026.
  `#FF6600` on white is 2.94:1 and fails WCAG AA, so text and links use `#C24E00` (4.79:1).
  Fills, buttons, bullets and bars keep the bright orange. On dark surfaces the ratios invert
  (bright 3.74:1, dark 2.29:1), so a rule in `global.css` flips the token back to bright inside
  any `--dark`, `__hero`, `__final`, `__trust` or `__cta` container. Use the token and the right
  shade is picked automatically. This cut sitewide contrast warnings from 3,947 to 1,436.
- **Buttons:** `border-radius: 10px`. **Not** pills. Icon-only floating buttons stay circular.
- **Floating actions:** WhatsApp + phone, bottom right
- **Scrollable long-form reader** with mid CTA tile and closing CTA tile, placed **before the FAQ section, on every major page**
- **Phase 1 scope:** dune buggy, quad bike, KTM dirt bike, desert safari
- **Language:** English only for Phase 1
- **Email:** Gmail approved for launch

---

## 4. Confirmed pricing — all per vehicle, never per person

Lives in `site/src/data/vehicles.ts`.

**Dune buggy** — 11 packages, durations **30 min / 1 hr / 2 hr only**. There is no 4-hour and no
3-hour buggy slot. The per-buggy price list that stood here drifted from the CMS (it still listed
4-hour prices and a Polaris Turbo at AED 800 when the CMS said 450), and that stale copy is how a
"4-hour buggy ride" reached the pillar lede and the dune buggy FAQ. Removed 4 Nov 2026. **The
prices live in `src/content/buggies/*.json`; read them there, or in the built `/llms.txt`, which
prints every ladder from the same data.** Do not retype them into this file.

**Quad** (30 min / 1 / 2 / 3 / 4 hr): Kids 70–90cc age 6+ 75/140/250/350/450 · Single seat boundary
150–250cc age 12+ 89/150/300/400/500 · Double seat boundary 250–350cc age 14+ 150/250/400/500/600 ·
Single seat open desert 250–350cc age 14+ 200/350/500/700/900 · Double seat open desert 350–450cc
age 16+ 300/450/600/900/1100 · Yamaha Raptor 700cc age 16+ 500/700/1200/1700/2200

**OPEN, 3 Dec 2026: the ages above may not match Dubai law.** Administrative Resolution No. 478 of 2018 (dlp.dubai.gov.ae), the bylaw on recreational motorcycles ("two- or more-wheeled", rough terrain), sets: over 5 to under 8 on 50cc or less; 8 to 16 on over 50cc and under 90cc; over 16 on 90cc and more. The site lets 12+ ride 150-250cc, 14+ ride up to the 250-350cc open desert quad and the KTM 450 (the Raptor 700 went to 16+ on 30 Dec 2026, Roshaan), and 6+ ride the 70-90cc kids quad. Buggies (UTVs) are not named in the resolution. The client says the business follows the rule, so the site figures and the rule need reconciling before the law is quoted on any page. Do not publish the table next to ages that contradict it.

**MINIMUM AGE CHANGED 12 Aug 2026 — client instruction.** Every vehicle that was 18+
is now **14+**: all eleven dune buggies and the KTM 450. The Yamaha Raptor 700cc went to 14+ too, then to
**16+ on 30 Dec 2026** (Roshaan).
The quad tiers that were already 6, 12, 14 and 16 are unchanged and must stay that way.

This was not a data-only edit. Roughly a dozen hand-written sentences hardcoded 18,
and the KTM page carried "Eighteen, with no exceptions. The bike is too heavy and too
fast in sand for younger riders", which would have contradicted the table beside it.
That answer is rewritten around **rider screening** rather than age: the guide watches
clutch control on flat sand before the route opens, and anyone not ready is moved to a
quad or a buggy for the same slot. Keep that framing. If the age moves again, search
the whole repo for the number rather than only the CMS, because most of the copy is
derived from `minAge` but not all of it.

**KTM 450 dirt bike**: 500/700/1200/1500/2000. No Husqvarna, no beginner tier.

**Desert safari** — 12 packages in `site/src/data/safari.ts`.

**Combos and policies** in `site/src/data/extras.ts`: 5 buggy+BBQ combos (450–1000, buggy session
is 30 min on all), 2 quad+safari combos (200 for 30 min quad, 300 for 1 hr), sandboarding free,
camel ride 100, group bookings custom.

**PICKUP IS TWO RULES, NOT ONE. Changed 19 Sep 2026 on client instruction.**

| Service | Pickup inside Dubai **and Sharjah** |
|---|---|
| Desert safari | **Free**, as it always was. The 4x4 is collecting you anyway. |
| Dune buggy, quad bike, KTM dirt bike | **Optional, AED 300.** Self-drive to the base is free. |

**Sharjah joined Dubai on 5 Nov 2026** (client: "pickup rate same hi ha"); until then it was quoted.
`standardPickup()` in `src/data/locationPages.ts` is the one place that decides which emirates get
this rule. Ajman, Abu Dhabi and Ras Al Khaimah are quoted on both. Before this date there was one rule and one string, so
every vehicle page inherited the safari promise. `transfers.summary` is now the safari line
and `transfers.vehicle` the vehicle line; in CMS copy the tokens are `{pickup}` and
`{pickupVehicle}`. **Never write "free pickup" on a buggy, quad or dirt bike surface again.**

Free cancellation up to 24 hours before. No deposit on standard slots. **Multi-vehicle and
corporate bookings are confirmed with a 30% advance** (client, 12 Dec 2026). That lives in
the `{deposit}` token in `policies.json`; do not retype it.

**Ride facts confirmed by the client 12 Dec 2026**, used on the homepage before-you-ride
section and safe to use anywhere: goggles are provided with the helmet · water is provided ·
every ride has a warm-up loop on flat sand before the dunes · there is a photo stop on the
dunes · guests arrive **30 minutes** before their slot · not suitable during pregnancy, with a
recent back or neck injury, or with a heart condition · no riding after drinking alcohol.
Landmark for self-drive guests: about 12 km past the Al Awir immigration centre (GDRFA) on the
Dubai-Hatta road (E44), heading towards Hatta. That distance is measured from the base
coordinates below, not supplied by the client.

**Payment:** cash, card and bank transfer all accepted, paid on the spot at the base before riding.
Nothing due at booking time.

**NO INSURANCE — and do not mention its absence either.** The business carries no rider
insurance. Two separate rules, both enforced by `scripts/audit-contrast.mjs`:

1. **Never claim cover.** No "insured", "fully covered", "insurance included", or any sentence
   that reads as cover we provide. The build fails on these. Confirmed 7 Aug 2026.
2. **Never state the absence either.** Client instruction 8 Aug 2026 — "itna b straight ne hona,
   ye mention hi na kro". Do not write "we carry no rider insurance", "not insured", "you ride
   uninsured". It kills conversion on a marketing page and it is not required anywhere.

**The approved framing is guest-owned advice:** "Check that your travel insurance includes desert
sports and off road activities before you travel. Many standard policies exclude them." This is
true, useful to the reader, and can never be misread as cover we provide. The audit permits any
sentence matching `your|my (own) (travel|medical) insurance|policy|cover`, and still fails a bare
claim. Keep one line of it on Terms and Conditions — that page is what protects the client if an
injured guest later claims they believed they were covered. Do not remove it from Terms.

Marketing surfaces (hero panels, trust strips, cards) carry hooks instead: 17K+ guests since 2020,
4.9 Google rating, no deposit, free 24-hour cancellation,
per-vehicle pricing, kids from age 6. **"Free Dubai pickup" was one of these hooks and is no
longer usable outside safari surfaces.**

**Business:** open **7am to 11pm daily** (was 24/7 until 19 Sep 2026) · schema lat/long follows the
GBP (Dubai Marina since 14 Oct 2026); the riding base at Al Awir is 25.153303, 55.635006 · 50+ guides · 70+ vehicles.

---

## 5. Keyword research — 6 Semrush CSVs, 502 keywords, 117,560 monthly volume

| Cluster | Keywords | Volume | Avg KD | Head term |
|---|---|---|---|---|
| **Desert safari** | 322 | **97,220** | 64 | desert safari dubai (49,500) |
| Dune buggy | 79 | 13,280 | 86 | dune buggy dubai (5,400) |
| Quad bike | 104 | 8,620 | 87 | quad biking dubai (4,400) |
| KTM / dirt bike | 27 | 300 | 96 | ktm dirt bikes (90) |

Sub-intents: price 9,310 · timing 4,640 · location 2,310 · info-blog 1,800 · audience 1,340.

**CLIENT DIRECTION — do not re-argue this.** Dune buggy and quad bike are the **primary
services** and lead the build. Desert safari is **secondary**: the business offers it, but it is
a Phase 2 expansion. Do not reorder the plan around search volume alone.

Search volume is therefore a *tiebreaker within* the buggy and quad clusters, not a reason to
promote safari. `quad biking dubai` — 4,400 volume at **KD 26** — is the best
volume-to-difficulty ratio on the list and should rank fastest. Build quad before buggy.

KTM is negligible for search (300 volume, KD 96) — build it for conversion, not traffic.

**The "30 quick wins at KD ≤ 25" list that stood here is dead and has been removed.** Checked
against the live site on 9 Sep 2026: every keyword on it is either already owned by a page
built after the list was written, a duplicate of a published article, or a product the
business does not sell. `docs/KEYWORDS.md` §6 records what happened to each one.

**The working keyword list is `docs/KEYWORDS.md`.** It is fresher than this table — DataForSEO,
9 Sep 2026, against Semrush CSVs from before launch — and it is grouped by intent with the
owning page named for each group. The table above stays here because the cluster totals are
what the client direction was argued from. Where the two disagree on a number, `KEYWORDS.md`
is newer.

---

## 5b. Image rules — do not break these

- **One source folder:** `images-library/` (177 unique originals, deduplicated). The old
  `images/` year folders and `Picture for websites` are redundant.
- **Every site image is WebP**, exported to `site/public/assets/images/lib/` (content) and
  `/hero/` (hero backgrounds).
- **Filenames are keyword-descriptive**; alt text describes the actual photo, not the page title.
- **Every image carries a `subject`** (`buggy` `quad` `dirtbike` `safari`) in `src/data/images.ts`.
  `img(key, subject)` throws at build time on a mismatch, so a KTM page can never show a buggy.
- **A tour's card photo is an upload too, as of 25 Sep 2026.** `cardPhoto` and
  `cardPhotoAlt` sit on every vehicle beside the hero fields, so the photo used on every
  listing, cross-sell card and Google result is changed by looking at it and dropping in
  a new file. It is required: a tour with no card photo has nothing to show anywhere it
  is listed. Four things this pulled in:
  - **`img()` now takes a path as readily as a library key.** That was the seam that
    kept the change small: every card, cross-sell and schema image on the site already
    went through `img()`, so nothing else had to change. `src/data/images.ts` reads the
    vehicle JSON directly to build the tour-photo map — never `vehicles.ts`, which would
    be a cycle — and takes the subject from the folder and the seat count from the
    machine, so a tour photo is checked against the vehicle it belongs to.
  - **Fields are flat (`cardPhoto` + `cardPhotoAlt`), not an object.** Keystatic names an
    uploaded file after the field path, so an image nested in an object lands at
    `<tour>/cardPhoto/file.webp`, a folder per field. The original filename is always
    discarded, which is why the tour folder carries the descriptive part of the name.
  - **Migrated copies kept their descriptive filenames on purpose.** `libraryTwin()`
    finds the library photo a tour copy came from by filename, and gallery selection
    excludes that twin so the same picture cannot appear as both a card and a gallery
    shot. A photo the client uploads has no twin, which is correct — it is a new photo.
  - **The duplicate-picture audit is the backstop**, added with this change. Since a
    picture can now exist at two paths, the reuse audit's src-string comparison is no
    longer sufficient, so this one hashes every referenced file and fails the build if
    one page shows the same bytes twice.
- **A tour's hero is an upload on the tour itself, as of 24 Sep 2026.** Every vehicle
  carries `heroPhoto` — a real file field with a preview, plus alt text and a focal
  point — so the client sees the photo they are replacing and drops a new file straight
  in. Left empty, the page falls back to the shared category hero exactly as before.
  `tours.ts heroFor()` resolves the two and checks the uploaded filename against the
  vehicle's **own** seat count, which is stronger than the library tag it replaced: a
  file named `...-2-seater-...` uploaded onto the four-seat page fails the build. An
  uploaded photo with empty alt text fails the build too.
  - **The stored path MUST carry the tour's slug**, as
    `/assets/images/tours/<tour>/<file>.webp`. Keystatic files a collection's uploads
    under the entry slug and strips exactly that prefix back off when working out which
    file to replace. A path without it gets the client
    `[GraphQL] A path was requested for deletion which does not exist as of commit oid …`
    the first time they upload a replacement, and the commit is rejected. This was the
    24 Sep bug: the migration wrote flat `/assets/images/hero/<file>.webp` paths.
  - **Tour heroes live outside both photo libraries**, in `public/assets/images/tours/`,
    because they belong to one page rather than a pool. Twelve moved there from the hero
    library; the three quad heroes that blog posts also use were copied and remain in the
    library as well. Nothing else measures them, so the tour hero audit fails the build
    under 900px and warns under 1600px — the upload field will take a phone screenshot
    otherwise, full-bleed at the top of the page. The tour hero `<img>` carries
  no width/height, deliberately — it is `position:absolute; inset:0; object-fit:cover`
  inside a sized section, so CSS always decided the box and the CMS cannot know the
  pixel size of a file the client just uploaded. Card and gallery photos still come from
  the shared library below, because they are pooled and the image-variety audit depends
  on that pool.
- **The library lives in the CMS as of 23 Sep 2026.** `src/content/images.json` and
  `src/content/hero-images.json` hold the photos; `src/data/images.ts` is an adapter over
  them and its exports, types and guards are unchanged. In Keystatic they are the **Photo
  library** and **Hero photo library** singletons, each photo a real file field with an
  upload button and a preview, and every image field elsewhere in the config is a dropdown
  built from those lists rather than a text box. Three things worth knowing:
  - **Singletons, not collections, on purpose.** Keystatic puts a collection's uploads in a
    folder named after the entry, so a photo added that way would land at
    `/assets/images/lib/<entry>/<file>.webp`. The resolution and image-variety audits match
    the flat `/assets/images/lib/<name>.webp` shape, so a client-uploaded photo would quietly
    stop being resolution-checked. A singleton has no slug, so uploads stay flat.
  - **The entry name must equal the uploaded filename** without `.webp`. Every guard reads
    the name, not the picture, so `assertFileMatchesSlug()` fails the build when they drift.
  - **A newly uploaded photo appears in the dropdowns after the next deploy**, not
    immediately, because the options are baked when the admin UI is built. Upload, save,
    wait about two minutes, then assign it. Keystatic limitation, not a setting.
- **No image may appear twice on the same page** — enforced by `scripts/audit-contrast.mjs`.
- **Hero backgrounds:** must match the page subject, be **at least 1600px wide** (2560 preferred)
  so they do not pixelate, and carry a `focal` value so the subject sits clear of the
  left-aligned heading. Build warns below 1600px.
- **Minimum resolution — enforced.** `scripts/audit-contrast.mjs` **fails the build** on any
  shipped image under **500px** wide and **warns** under **900px**. Cards render ~400px wide,
  so 800px is the real floor on a 2x screen. Added 8 Aug 2026 after a **260×194** thumbnail
  (`Sports-and-Outdoor-Activities-in-Dubai.jpg`) shipped as a quad cross-sell card.
  Never re-add that original — it has no larger copy.
- **Before exporting, always check the original's pixel size.** Several files in
  `images-library/` are WordPress thumbnails, not originals. A descriptive filename does not
  mean a usable file.
- **31 new photos added 25 Aug 2026** from the client's "new hero" folder. 48 files arrived;
  5 were exact duplicates, 11 were portrait or square, 3 were 720px, and one was a
  **Husqvarna, not a KTM** and must never go on a dirt bike page: the fleet is KTM 450 only.
  That leaves 31, all landscape at 1600px.
  - **15 became per-vehicle heroes.** All eleven buggies and four of the six quads now open
    with their own photo instead of the shared category hero. `heroImage` on the vehicle in
    the CMS is what does this. Distinct heroes across tour pages went from 3 to 20.
  - **16 went into the content library**, which took the buggy pool from 17 photos to 33 and
    the quad pool up with it. That matters more than it sounds: `galleryFor()` picks from
    that pool, so doubling it is what actually fixes gallery repetition, rather than the
    index-offset workaround alone.
  - **Still uncovered: kids quad, double-seat open desert, the KTM 450, and every safari
    page.** No usable photo arrived for any of them.
  - The 2560px category heroes were **kept**. The new files are 1600px, which is the floor
    rather than the target, so replacing a 2560px pillar hero with one would be a downgrade.
    Per-vehicle heroes are where 1600px is genuinely an improvement over sharing.
- **Known gap — client action needed.** 12 shipped images are between 500px and 900px and are
  already at their native maximum, confirmed by perceptual-hash matching against all 177
  originals. There is no larger copy in the library. Ask the client for replacements at 2000px+:
  quad `kids-quad-bike-dubai-fenced-riding-area` (720) · `double-seat-quad-biking-dubai-red-dunes`
  (889) · `quad-bike-group-tour-dubai-open-desert` (669) · `quad-bike-rental-fleet-parked-al-awir-dubai`
  (720, portrait) · buggy `dune-buggy-sunrise-desert-tour-dubai` (700) ·
  `polaris-rzr-pro-white-dune-buggy-dubai` (720, portrait) ·
  `can-am-maverick-x3-4-seater-family-buggy-ride-dubai` (720) ·
  `dune-buggy-sunset-ride-lahbab-red-dunes-dubai` (886, portrait) · KTM
  `ktm-450-dirt-bike-rider-dubai-desert` (569) · `ktm-dirt-bike-fleet-lined-up-dubai-desert` (700) ·
  `dirt-bike-desert-motocross-action-dubai` (720) · `dirt-bike-group-tour-dubai-desert` (700).
  **Landscape shots at 2000px+ are the single highest-value asset request.**
- **Buggy photos also carry `seats` and `make`, added 23 Sep 2026 after a client complaint.**
  Subject tagging stopped a quad photo reaching a buggy page and said nothing about which
  buggy. The Can-Am X3 4-Seater and X3 Turbo RR 4-Seater pages were showing two-seater
  photos under a caption reading "4-seat profile … 4 seats", and the Maverick R 4-Seater
  hero was a two-seater as well — that third one the client had not even spotted.
  - `seats` is a **hard** filter in `galleryFor()`: a photo tagged with a different seat
    count than the vehicle is dropped from the pool. `make` is a **soft** preference that
    reorders it, never excludes, because a brand-pure pool is too small to keep eleven
    galleries distinct and the variety audit would then fail.
  - **Only tag what is countable in the frame.** A distant convoy or a group posing shot
    stays untagged, which means "usable anywhere". Untagged is not "unknown, exclude it".
  - **Two guards now fail the build**, and both were tested by deliberately breaking them
    rather than assumed to work: `assertNameMatchesSeats()` in `images.ts` catches a file
    named `...-4-seater-...` tagged as a two-seater, and a loop in `vehicles.ts` catches a
    CMS card image whose seat count contradicts the vehicle. Match on the **hyphenated**
    name, never a flattened copy — `x3-4-seater` flattens to `x34seater` and the claim
    disappears against the model number. That is how the first version of the guard
    silently passed the very file it was written for.
  - **Two files were misnamed and were renamed** rather than left to be caught by eye:
    `canam-maverick-x3-4-seater-hero-dubai-dunes` → `canam-maverick-x3-hero-dubai-dunes`,
    `canam-maverick-r-4-seater-hero-blue-dubai-desert` → `canam-maverick-r-hero-blue-dubai-desert`.
    Both show two-seaters. Their alt text claimed four seats too, and was corrected.
- **Five photos added 23 Sep 2026, and they closed the Maverick R gap.** The client sent
  them the same afternoon the complaint was raised. Two are genuine **Can-Am Maverick R
  X RS MAX four-seaters**, verified by reading the door badge rather than trusting the
  filename, and the blue one is 1600px so it became the Maverick R 4-Seater hero. That
  page now runs its own machine in both the hero and the card for the first time. The
  other three are X3 four-seaters, which took the Can-Am four-seat pool from four photos
  to seven and ended the fallback-to-generic behaviour on those galleries.
  - All eleven buggy pages were then checked page by page against their seat count:
    **zero conflicts**, heroes and galleries both.
  - Two of the five are 720px and 700px, so they warn on the resolution audit, same as
    the other 16 soft images. Usable, not ideal.
  - **The remaining thin pool is POLARIS four-seat: four photos, two of them already
    card images.** So `/dune-buggy-dubai/polaris-rzr-1000-4-seater/` still fills its
    gallery with Can-Am four-seaters. Right seat count, wrong brand, and the fix is
    photographs rather than code. **Polaris four-seater shots at 2000px+ are now the
    highest-value image request on the list.**
  - `make` distinguishes Polaris from Can-Am but not X3 from Maverick R, deliberately:
    the pools are far too thin for model-level purity, and forcing it would either
    repeat photos across pages or fail the variety audit. The Maverick R gallery
    therefore shows X3 four-seaters. Accurate on seats and brand, which is the bar.
- **All the audits run on every build** — `"build": "astro build && npm run audit"`.
  Before 8 Aug 2026 the build script was `astro build` alone, so none of the audits ever ran
  on Cloudflare. Do not remove the `&& npm run audit`. The current count is in §7; do not
  restate it here, because a second copy of the number is a second thing to get wrong.

---

## 5c. Titles, meta descriptions and the em-dash fallout

**The brand suffix is optional, not fixed.** `pageTitle()` in `src/data/seo.ts` appends
` | Buggy Rents` only when the result stays inside 60 characters, and drops it when it
does not. Before this, 40 of 64 titles were being truncated in search results and the
14 characters spent restating the brand were the ones pushing the price off the end of
a tour page result. Google appends the site name anyway. Never hardcode the suffix into
a title again; wrap it in `pageTitle()`.

`TITLE_MAX` 60 and `DESC_MAX` 160 live in that one file. The metadata audit **warns**
rather than fails on a long title, because the real limit is pixel width, and a hard
failure would block the client's own content edits over a two-character overrun. A page
with **no** title or description does fail: that is a missing tag, not a guideline.

**Three bugs found while fixing this, all from the same source.** Stripping em dashes
sitewide left `" ,  "` behind wherever a dash had joined two phrases, and it was visible
on nine pages including the homepage h1 area. Two `clamp()` calls also lost their first
comma (`clamp(1rem.9rem + .45vw, 1.22rem)`), which makes the whole declaration invalid,
so the homepage hero tagline and the long-form reader intro had been rendering at their
inherited size since the first build. `audit-contrast.mjs` now fails on both patterns.
The separator now lives in `Hero.astro` rather than in each string passed to it.

## 6. Content and SEO standard

Act as a senior SEO with deep ranking experience. Every page must have:

- One `h1` containing the primary keyword, in natural language
- Logical `h2` → `h3` → `h4` hierarchy, no skipped levels
- Primary keyword in title, `h1`, first 100 words, one `h2`, meta description, URL
- Semantic variants and entities throughout, not repetition of the exact match
- Schema: `Organization`/`LocalBusiness` sitewide, plus `Product`+`Offer`, `FAQPage`,
  `BreadcrumbList`, `AggregateRating` where they apply
- Internal links using descriptive anchors, pillar ↔ cluster ↔ location ↔ audience
- EEAT signals: real prices, real safety detail, named riding areas, real award
- **All copy original.** Layout is copied; words are not. Duplicate copy will not rank.
- **Never fabricate** review counts, ratings, guest names or licence numbers.
  Mark them `PLACEHOLDER` and flag them to the client.

---

## 6b. Desert safari cluster — built 12 Aug 2026

**The safari pillar moved from `/desert-safari-dubai-deals/` to `/desert-safari-dubai/`.**
The old slug targeted "desert safari dubai deals" (390 searches, KD 28) while the clean
path, which matches the 49,500-volume head term and the convention every other pillar
follows, returned a 404. The old URL carried 248 internal links, so it 301s in both the
slashed and unslashed forms. Do not point anything at `-deals` again.

**Eight child pages, one per PRODUCT rather than one per keyword.** Six target keywords are
synonyms of an existing package and three describe no package at all, so a page per keyword
would have been a doorway-page set. Merged deliberately:

| Merged into | Because |
|---|---|
| sunrise → morning page | same product, no separate sunrise package exists |
| night → evening page | same product, the camp half simply runs after dark |
| ATV → quad bike safari page | ATV and quad are the same machine |
| deluxe → private and VIP page | same four private packages |

Pages: `evening-desert-safari` · `morning-desert-safari` · `overnight-desert-safari` ·
`quad-bike-desert-safari` · `private-desert-safari` · `dune-buggy-desert-safari` on the
**dbr-cluster** system via `SafariCluster.astro`, plus `red-dune-desert-safari` on
**dbr-location** and `faq` on **dbr-about**.

**`SafariCluster.astro` is separate from `Cluster.astro` on purpose.** Cluster.astro is typed
against `Vehicle` and prints "Per vehicle" under every price. Safari pricing is mixed: shared
packages are **per person**, private ones are **per vehicle**. Bending Cluster.astro to take
both shapes would have pushed a union type through the 20 existing tour pages for their
benefit of nothing, and the one thing that must never break here is the price basis. Same
reasoning as the pillar not using `Pillar.astro`.

**No price is a literal in `safariPages.ts`.** Every figure is read from the package data, so
the price audit cannot report a stale number and a CMS price change updates the copy, cards,
schema Offer and WhatsApp message together. `packagesFor()` throws at build time if a page
references a package the client has deleted.

**Seven safari photos against eight pages.** Each page takes three, chosen so no two pages
share a set, and the image-variety audit now covers `desert-safari-dubai` as well as the three
vehicle directories. When the 2000px landscape shots in §5b arrive, widen those sets rather
than adding pages.

**`Location.astro` gained an optional `parent`** so the red dunes page reads
Home / Desert Safari Dubai / Red Dunes instead of claiming to sit under `/locations/`, which
holds pickup areas. Its closing-CTA image also falls back to the content library when the name
is not a hero, because there is exactly one safari hero and it is already that page's own hero.
Both default to the previous behaviour and the ten pickup pages built byte-identical.

---

## 7. Build state

**All 11 template systems are built. 74 pages, zero broken links, zero orphans.**
Was 65 before the safari cluster of 12 Aug 2026. The link and orphan claim is measured
rather than assumed as of 4 Sep 2026: 9,073 internal links, all resolving. Before that
date it was an assertion nothing checked.

**`npm run build` runs 21 audits and every one of them fails the build.** Do not remove
the `&& npm run audit`. In `scripts/audit-contrast.mjs`: contrast on card surfaces,
colour syntax, image reuse and alt text, image resolution, hero dimensions, tour heroes, duplicate pictures, insurance
claims, em dashes, missing referenced assets, placeholders such as `[object Object]`,
a price cross-check, cross-page image variety, metadata, CMS tokens, root-resolves,
analytics configuration, lead tracking, and llms.txt. Then `scripts/audit-links.mjs`
(internal links and orphans) and `scripts/audit-contrast-dom.mjs` (the full DOM cascade walk).

The hero dimension audit was added 23 Sep 2026 with the CMS photo libraries. Hero width
and height are typed in Keystatic rather than measured, because the site renders on a
Cloudflare Worker that cannot open the file; they go straight into the `<img>`, so a wrong
pair reserves the wrong box and the page jumps as the photo loads. Nothing else catches it,
because the page looks correct once loaded. The audit compares every stated size against
the real file on disk.

**`npm run typecheck` is separate and deliberately not part of the build.** See
`docs/HANDOVER.md` §8: 18 pre-existing errors in two components would otherwise block
every deploy including the client's own CMS edits.

**If you add or remove one, change the number here.** It has been wrong twice: this
paragraph said eleven and `keystatic.config.ts` said nine, while the real count was
fourteen. A number that is only approximately right invites the next reader to trust
the prose over the code.

**Root-resolves:** if `dist/x/` contains child pages, `dist/x/index.html` must exist. This
is the bug that put `/desert-safari-dubai/price/` live under a parent that 404d. It found a
second instance the first time it ran, `/audience/`, which had eight child pages and no hub.
That hub is now built. Note it solves the inverse of the link audit's problem — a missing
*parent* of pages that exist, rather than a *link* to a page that does not — so neither
replaces the other.

**Link audit, added 4 Sep 2026.** Until then nothing in the build read a single `<a href>`,
despite this file and a comment in `audit-contrast.mjs` both asserting a link audit existed.
It never did. The asset audit is the near miss and explains the gap: it checks `<link href>`,
`<script src>`, `<img src>`, `<source srcset>` and `og:image`, which are all static *files*,
so an anchor pointing at a page that was never built matched none of its patterns.

It walks `dist`, resolves every internal href against the built files and then against
`dist/_redirects`, and fails on anything unresolvable — including a relative href, which is
how a hand-pasted link in a CMS HTML field goes wrong — and on any page nothing links to.
A link answered only by a 301 **warns** rather than fails: it works, but it costs a hop.
It reads `dist/_redirects` rather than `astro.config.mjs`, because only the built file
contains the hand-written slashed forms from `public/_redirects`, and those are the ones
Google indexed. Verified on 9,073 internal links across 75 pages.

The reason this matters most in `nav.ts`: a header or footer href renders on all 75 pages,
so one typo is 75 broken links in the primary navigation, not one.

**The nav URL field rejects fragment links, and that is deliberate.** The audit resolves an
href against the built files and the redirect rules, so it can confirm `/faq/` exists but not
that `#pricing` is an id on that page. Allowing fragments without widening the audit would
create the one nav link that passes every guard and still lands nowhere. If the validation is
ever widened, extend `scripts/audit-links.mjs` to check the fragment exists on the target page
first, in the same change.

**Fixes made 10 Aug 2026 that must not be undone:**

- **`ReviewsCarousel` owns its own shell CSS.** It used `pl__shell` from `pillar.css`,
  which is not loaded on the FAQ and About pages, so the reviews strip ran the full
  width of the browser there. A shared component may not depend on which page-level
  stylesheet happens to be imported.
- **Duration cards take `badge` and `blurb` from the CMS.** They were looked up in
  code from a table keyed by the duration *label*, so a client adding "2 Hour" got the
  fallback badge "Option" over an empty paragraph. The fallback table is now keyed by
  **minutes**, which is a number field and cannot be typed three different ways. All
  68 existing duration rows were backfilled so the CMS never shows a blank field for
  copy that is visible on the site.
- **Duration labels are tidied on load** in `vehicles.ts`: a missing space between a
  digit and a letter is inserted, because that label is printed into the card, the
  price table, the schema Offer and the WhatsApp booking message at once.
- **Tour page images are offset per vehicle.** Gallery picks used index 0,1,2 of a
  pool built identically for every vehicle, so all 11 buggy pages showed the same
  three photos and the same six cross-sell cards. Both now rotate by the vehicle's
  position in its category. The image-variety audit fails the build if two tour pages
  in a category ever carry an identical image set again.
- **Heroes are still shared per category** and that is a content gap, not a code one:
  the library holds one usable buggy hero. `heroImage` is now an optional per-vehicle
  CMS field, so the day landscape shots at 2000px+ arrive they can be assigned
  without a developer.
- **Long tokens wrap.** `Buggyrents@gmail.com` overflowed its card at narrow widths;
  `overflow-wrap: anywhere` on `.ab__contact-card strong` and `.ct__channel strong`.
- **Footer carries the agency credit**, `site.agency` → digitum.marketing, `noopener`
  but deliberately not `nofollow`.
- **The address links to the Google Business Profile** in the footer and twice on the
  contact page, and the reviews widget's rating link lost its `nofollow`. That profile
  is where the 4.9 rating shown across the site comes from.

XML sitemap is generated by `@astrojs/sitemap` at `/sitemap-index.xml`, which is
what `robots.txt` has always pointed at. 404 and Keystatic are filtered out.

Favicons, apple touch icon, web manifest and the Open Graph card all live in
`public/` and were generated from the brand mark. The OG card matters more than it
looks: WhatsApp is this business's main channel and links had no preview before.

`site/` — Astro project, builds clean, 19 pages.

Done: tokens, global CSS, Base layout, Header, Footer, FloatingActions, VehicleCard,
PriceTable, LongFormReader, homepage (13 sections), location template ×10, audience template ×8.

Data files: `site.ts` `vehicles.ts` `nav.ts` `home.ts` `longform.ts` `locations.ts` `audiences.ts`.

Build in `/tmp` not the synced folder — `npm install` times out over the mount.

**Open placeholders:** trust-strip numbers · trade licence number · real Google/TripAdvisor
reviews and rating · desert safari prices · GA4/GSC access.

---

## 7b. Google Ads page and leads, built 23 Dec 2026

- **`/lp/dune-buggy-dubai/`** is a Google Ads landing page: noindex, not in the sitemap, linked
  from nowhere. `scripts/audit-links.mjs` fails the build if any of that changes. Do not link
  to it, and do not block `/lp/` in robots.txt. New ads pages go in `src/pages/lp/` with
  `<Base ads>`.
- **Events: the visitor decides, not the page.** Anyone who came from a Google ad in the last
  30 days (gclid, gbraid or wbraid) sends `lp_*` and carries a Ref code on every page.
  Everyone else sends the SEO names, unchanged. The two campaigns must never share an event.
- **Can-Am prices on this page are AED 50 below the CMS price**, every length; Polaris is not
  (Roshaan, 23 Dec 2026). One number, `ADS_DISCOUNT` in the page file. The rest of the site
  keeps the CMS price, so do not "fix" the difference.
- **The WhatsApp chat is on `/lp/` pages only.** It was sitewide for an hour on 23 Dec 2026 and
  the client asked for the rest of the site to look as it did.
- **No honeypot on the ads form or the chat.** Browsers autofilled the hidden field and real
  submissions were silently dropped (24 Dec 2026). Never discard a lead behind a success reply.
- **Leads are personal data and this repo is public.** They live in Cloudflare D1 and are
  read at `/leads/` with the CMS login. Never move them into Keystatic or `src/content`.
- Everything to switch on, and the GHL flow: `docs/LEADS-SETUP.md`.

## 7c. Can-Am page, built 28 Dec 2026

`/dune-buggy-dubai/can-am-buggy-dubai/` runs on the pillar template from its own file,
`src/content/pillars/can-am-buggy-dubai.json`. A one-brand page inside a category is wired in
the `SUB` map in `src/data/pillars.ts` (URL, hero, parent, which vehicles). Its prices come from
the `canam*` tokens, including the whole table (`{canamTable}`). It owns "can am buggy dubai";
the dune buggy pillar only points to it, so do not grow a second Can-Am section there.
Do not rename its slug in Keystatic: `SUB` is keyed on the file name and the build fails.

## 8. Live as of 10 Aug 2026

buggyrents.com now serves this site. The old WordPress install is gone from the domain.
Deployed as a **Cloudflare Worker** named `buggyrents`, built from `digitumarketing/buggyrents`
on push to `main`. Build `npm run build`, deploy `npx wrangler deploy`, root directory `/`
(the repo root *is* `site/`). Verified live: `/keystatic` loads, `/contact-us/` 301s to
`/contact/`, `/sitemap-index.xml` lists 64 URLs.

Keystatic runs in GitHub storage mode against the app **buggyrents-cms**. Four values make it
work, and they live in two different places for a reason:

| Where | Name |
|---|---|
| Worker → Variables and secrets (runtime) | `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `RESEND_API_KEY` |
| Worker → Build → Variables and secrets | `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG = buggyrents-cms`, `NODE_VERSION = 22` |

The slug is a **build** variable, not a runtime one: it is baked into the browser bundle at
build time, so setting it as a secret does nothing. This is the step that is always missed.

**Always `git pull --rebase` before pushing.** Keystatic commits straight to `main` on GitHub
every time the client saves, so the remote moves without anyone touching the laptop. A plain
push is rejected as soon as that has happened. Rebase rather than merge: the client's content
commits touch only `src/content/*.json`, so they never conflict with code changes, and a merge
commit for every CMS edit would bury the history.

**Cloudflare injects its own block into `robots.txt`.** AI Crawl Control is on by default and
prepends `Disallow: /` for ClaudeBot, GPTBot, CCBot, Google-Extended, Bytespider and others
above our rules, plus `ai-train=no`. Google Search is unaffected either way.

**`/llms.txt` is generated, not a file in `public/`.** `src/pages/llms.txt.ts` builds it
from `clusters.ts`, `vehicles.ts`, `safari.ts`, `locations.ts`, `audiences.ts` and the
posts collection, so a price change or a new machine updates it on the next deploy. A
hand-written one would be a second copy of the price list, and an assistant quoting a price
this business no longer charges is worse than no file at all. Its audit fails the build if
a link in it dies or if the per-vehicle and per-person price basis statements go missing.

**Nineteen AI crawlers are named explicitly in `public/robots.txt` as of 7 Sep 2026**, in a
single shared group. They are in one group deliberately: a named user-agent block REPLACES
the wildcard for that crawler rather than adding to it, so a per-crawler block containing
only `Allow: /` would have opened `/keystatic/` and `/api/` to it. The Disallow lines are
repeated inside the group for that reason.

**Client decision 10 Aug 2026: AI crawlers are allowed.** `public/robots.txt` now carries
`Content-Signal: search=yes, ai-input=yes, ai-train=yes`. That file alone is not enough —
Cloudflare prepends its rules above ours, so the managed block must also be switched off in
the dashboard: **AI Crawl Control → Directives → turn off managed robots.txt**, and per-crawler
switches live on the **Crawlers** tab. If the live `/robots.txt` still shows a
`# BEGIN Cloudflare Managed content` section, that dashboard step has not been done.

### Launch checklist — closed 10 Aug 2026

All five items are done and verified on the live domain:

1. Search Console verified, `/sitemap-index.xml` submitted.
2. GA4 `G-HKVDWC923V` in `Base.astro`, on all 65 pages. Wrapped in `import.meta.env.PROD`
   so local dev and audit runs never appear in the client's reports.

   ~~**GA4 stays hardcoded here. Do not move it into GTM.**~~ **Reversed 5 Sep 2026 at
   the client's direction. GA4 is configured in GTM and nowhere else.** The original
   reasoning stands and is kept rather than deleted, because it names what the reversal
   costs: an audit can assert a property is configured exactly once in the built HTML, and
   cannot see inside a container at all, because the container lives on Google's servers
   and is edited in the GTM UI. Hardcoding made measurement verifiable on every deploy.

   What was traded for it: one place to manage GA4, Ads conversions, Meta and consent
   together, and no deploy needed to change any of them. Given this site is run by an
   agency with a lead-reporting commitment, that is a defensible call, but it is a real
   trade and not a free one.

   **Two guards replaced the one that was given up, and both are new on 5 Sep 2026.** The
   analytics audit now FAILS on any GA4 property found in the built HTML, where it used to
   warn, because a property in the page can now only be a duplicate of the container's tag.
   It also fails when a page carries no container at all. And `src/data/site.ts` falls back
   to a hardcoded container id, so a client clearing the CMS field cannot ship an untracked
   build.

   **What nothing can check: whether the container still holds a GA4 tag.** Deleting that
   tag stops all measurement silently. Confirm in GA4 Realtime after every container
   publish. `docs/GTM-SETUP.md` is the build sheet.

   **CLOSED 4 Sep 2026.** Container `GTM-PP58RGD2` had held a single `__googtag` tag
   configuring the *same* property `G-HKVDWC923V` on the `gtm.init` trigger, so GA4 was
   set up twice on every live page and every figure in the client's reports was doubled
   from 3 Sep 2026, when the container went live. The client deleted and published it.
   Verified against the live container: `"tags":[]`, no `G-` id anywhere, and the file
   shrank from 351,825 to 331,180 bytes. The live homepage now carries exactly one gtag
   loader and one `gtag('config')` call.

   **~~Still open: annotate 3 to 4 Sep 2026 in GA4.~~ Annotated 17 Sep 2026.** Every figure in that window is doubled,
   so the correction will read as a traffic collapse to anyone comparing periods later. It
   needs GA4 account access, which the client has not granted. Do this before the window
   scrolls out of the default reporting range.

   **That bug is now the thing the audit fails on.** From 5 Sep 2026 a GA4 property in
   the built HTML alongside the container is an error rather than a warning, because with
   GA4 living in the container there is no legitimate reason for one to appear in a page.
   The two ways it can still happen are someone restoring the block removed from
   `Base.astro`, and the client pasting a Google-supplied snippet into the head or body
   code fields in Site settings, which is exactly what they did on 3 Sep.

   **The container is no longer empty.** As of 5 Sep 2026 it holds the GA4 configuration
   tag and the lead event tags, so its presence on a page now does mean something is being
   tracked. What it holds is written down in `docs/GTM-SETUP.md`, which is a description of
   the container and not a copy of it: the container itself is the source of truth and it
   can change without touching this repo.
3. buggyrents.com verified at Resend. DKIM sits on the root domain, which is why the From
   address can be any `@buggyrents.com` mailbox. The `send` MX and TXT records are the
   bounce and SPF subdomain, **not** a sending address — `send@buggyrents.com` is a
   misreading of the DNS table and was raised once already.
4. Contact form tested end to end; mail arrives from `bookings@buggyrents.com`, not spam.
   `bookings@` is send-only, so `reply_to` carries the guest's address.
5. Legacy 301s confirmed live with and without a trailing slash.

Keystatic is proven end to end: commit `8b5fe74` was written to `main` by the CMS itself.

### How Keystatic actually writes — verified 4 Sep 2026, do not re-derive

Three behaviours, all confirmed by the client's own saves rather than by reading the
docs. They decide how an adapter must read a CMS-owned file, so they are recorded here
instead of being worked out again from scratch.

| Behaviour | Verified by |
|---|---|
| A `format: { data: 'json' }` singleton writes a **flat file at `src/content/<name>.json`** | Five CMS-authored commits, e.g. `49145f1` for `path: 'src/content/settings'` |
| **Empty strings are dropped**, the key disappears entirely | `f23d19c`, one client save removed `tradeLicence`, `gtmId`, `headCode`, `bodyCode` together, all four empty |
| **Empty arrays are preserved** | `fd2c53a` and `b5a3107`, two round-trip saves on `navigation.json`; `children: []` on Contact and Guides survived both |

Two consequences worth carrying forward:

- **It is NOT `<name>/index.json`.** `docs/buggyrents-nav-cms.md` claimed that and it is
  wrong. Pointing an adapter there gets a missing file, or worse a stale one that keeps
  serving while every client edit silently does nothing.
- **Empty string dropped means any field the client can clear is optional in TypeScript**,
  whether or not it is optional in the schema. That is what broke `site.ts`, and it broke
  quietly: the runtime fallback produced the right value, so only `npm run typecheck`
  could see it, and nothing was running it.

A CMS write is also a **minimal diff**, not a reformat: both navigation saves were 26
insertions and 26 deletions on a 290-line file, a block move, and the file came back
byte-for-byte canonical (`JSON.stringify(value, null, 2)` plus a trailing newline). Seed
a new content file in exactly that form and the first client save will not churn it.

**`nav.ts` reads `children` with `?.` even though empty arrays are preserved.** That is
deliberate belt-and-braces, explained in full at the top of the file. It cannot fire
today. Do not remove it on the grounds that it is unreachable: the guarantee belongs to
Keystatic and a version bump can withdraw it, and the failure it prevents is a build
crash that blocks the client's own next deploy.

### CMS migration — agreed scope, 10 Aug 2026

Client wants **every hand-written word on all 65 pages editable**, organised **page by page**.

What must NOT move into the CMS: copy that is *derived* from vehicle data. Changing one
price today updates 40+ places automatically — pillar page, price table, FAQ answers,
schema Offer, WhatsApp message, blog articles, contact dropdown. Turning those into
separate CMS fields would hand the client 40 places to edit and one page that lies the
moment they miss one. Layout, section order and the 11 template systems stay in code too.

| Phase | Covers | State |
|---|---|---|
| 1 | 6 blog articles → Markdoc collection | **done** |
| 2 | homepage, site settings, reviews, combos and policies | **done** |
| 3 | 10 location + 8 audience pages | **done** |
| 4 | 3 category pillar pages | **done** |
| 5 | 7 support pages, About, 2 FAQ pages | **done** |
| 6 | header and footer menus | **done** 4 Sep 2026, reversing the "nav stays in code" decision |

**Phases 4 and 5 detail.** `pillars.ts`, `support.ts` and `aboutBuild.ts` are adapters over
`src/content/{pillars,support,about}/*.json`. `pillarBuild.ts` is gone; both pillar pages
now import from `pillars.ts`. All 65 pages came out byte-identical.

**`src/data/tokens.ts` is what makes this safe, and it is the piece to understand.**
Moving page copy into the CMS collides with the rule that a price is written once and
derived everywhere. "Self-drive tours from AED 300" is prose the client should be able to
rewrite, but the 300 in it is not. Frozen into a CMS field it goes stale the first time a
price changes, and the page then contradicts the table below it. So the client writes
`from AED {buggyFrom}` and the build fills it in.

Available tokens: `buggyFrom` `quadFrom` `dirtbikeFrom` `safariFrom` · `buggyCount`
`quadCount` `dirtbikeCount` · `rating` `reviewCount` · `phone` `email` `address` `guests`
`fleet` `guides` `founded` · `cancellation` `weather` `deposit` `payment` `paymentFull`
`pickup` (safari) `pickupVehicle` (buggy, quad, dirt bike) `pickupPrice` `pickupOuter`.

A misspelled token throws at build time in `fill()`, and a **token audit** also scans the
built HTML, because a field added to a schema and forgotten in its adapter would print the
raw `{buggyFrom}` onto a live booking page. That failure mode is worse than any build error,
so it fails the build.

**Long-form price ladders are deliberately NOT tokenised.** A paragraph listing
"AED 75 / 140 / 250 / 350 / 450" is a real ladder, not a derived headline, and tokenising
every figure would make it unreadable in the editor for no benefit. Those are covered by
the price audit, which flags any AED figure in copy that matches no current price.

**Dumping code to JSON needs `vite-node`, not `tsx`.** Every data module now uses
`import.meta.glob`, which only exists inside Vite. `npx vite-node -c <config with the @ alias>`
runs them; plain `tsx` fails on the first adapter.

**Phase 1 detail.** `posts.ts` was 502 lines of TypeScript with HTML strings; it is now an
adapter over `src/content/posts/*.mdoc`. The body is a real rich text field so the client
writes prose, not HTML. FAQ pairs stay as fields because they feed `FAQPage` schema and
free text cannot be split back into question and answer reliably. Heading ids come from
`markdoc.config.mjs`, and the table of contents is built from the headings Astro reports
rather than regex over the body. Comparison tables are now markdown tables, so
`.ar__body table` carries its own horizontal scroll.

**Phase 2 detail.** `site.ts`, `home.ts`, `extras.ts` and `reviews.ts` are now adapters over
`src/content/{settings,homepage,policies}.json` and `src/content/reviews/*.json`. Exports are
unchanged, so no template was touched.

- **The JSON is flat and the adapter rebuilds the nested shape.** Keystatic renders a flat
  object as a plain list of labelled inputs; nested objects become collapsible panels that
  hide the field the client is looking for. Flat in the CMS, nested in code.
- **Reviews are a collection, not one field**, because they arrive one at a time and a single
  one may need removing. The 4.9 rating and the count stay in Site settings: they describe the
  Google profile as a whole, and they are printed beside the Google logo on every page.
- **`addOns.price` must stay nullable.** `null` means "quoted individually" and `prices.ts`
  filters those rows out of the comparison table. Converting it to `0` during the migration put
  "Group and corporate bookings" into the safari price table labelled Free. Caught by the byte
  comparison, not by any audit.
- **The price audit reads `policies.json` now.** It used to regex `src/data/extras.ts`; when the
  combos moved, seven prices silently dropped off the known list and began reporting as stale.

**Phase 3 detail.** `locations.ts` and `audiences.ts` are adapters over
`src/content/{locations,audiences}/*.json`, one file per page. Only what is genuinely
specific to a page lives there: name, short name, emirate, drive time, intro, keywords.

The ten location pages are one page with a different place name in it, so the shared
sentences stay in `locationPages.ts` and are built from those values. Putting them in each
file would turn one correction into ten edits with nine chances to miss one, and after a
year the pages would read like ten different companies. **`emirate` is the field to watch:**
anything other than `Dubai` flips the page from the Dubai pickup wording to "transfer quoted",
so a typo there changes what the page promises a guest.

All 18 pages came out byte-identical.

**Navigation moved into the CMS on 4 Sep 2026. This entry used to say the opposite.**

The original decision was that header and footer links stay in code, because they are
structural: a mistyped href renders on all 75 pages, so one typo is 75 broken links
rather than one. That reasoning was correct, and it is kept here because the risk it
describes has not gone away.

What changed is that the risk is now covered, twice, where before it was covered not
at all. The entry claimed a mistyped href "fails the link audit, which fails the build";
there was no link audit, so nothing caught it. Both guards exist as of 4 Sep 2026:

- `scripts/audit-links.mjs` resolves every internal href in the built HTML and fails
  the deploy on anything that does not exist. That covers a wrong slug.
- The URL field in the navigation singleton refuses a malformed path at save time, so
  a missing trailing slash or a bare domain never reaches the repo. That covers the
  one thing the audit cannot see, since `/x` resolves on disk but 301s on Cloudflare.

**Do not reverse this back without replacing both guards.** The reason navigation was
safe to move is not that the risk was overstated; it is that two specific mechanisms now
absorb it.

`src/data/nav.ts` is an adapter over `src/content/navigation.json`. It performs two
conversions that are load-bearing and documented in full at the top of that file: an
empty dropdown array becomes `undefined` (because `[]` is truthy, and `Header.astro`
tests the array rather than its length, so passing it through renders an empty hover
dropdown on Contact and Guides), and the footer column array becomes the object keyed
by heading that `Footer.astro` iterates. `Header.astro` and `Footer.astro` were not
touched, and all 75 pages built byte-identical.

**Every phase is verified by byte-comparing all 65 built pages against the previous build.**
Phase 1 result: 59 identical, 6 changed, and the 6 are exactly the articles. Word counts and
heading counts matched before and after on all six. Do not skip this check — it is the only
thing that catches copy quietly changing during a migration.
