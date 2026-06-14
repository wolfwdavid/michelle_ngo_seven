# Phase 3: Watch & Pages - Context

**Gathered:** 2026-06-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver video playback (the `/watch/[id]` page) and the four standard
filmmaker-portfolio pages — Work, About, Press, Contact — for `michelle_ngo_seven`.

**Critical framing:** All five surfaces already exist in the codebase, inherited
from the `michelle_ngo_four` fork and currently building/passing tests. This phase
is therefore **adapt + complete + verify**, not build-from-zero:

- `/watch/[id]` — already satisfies CONT-03 (direct iframe embed, title, category
  chip, uploader·year, description, "More in {category}" rail). Keep as-is unless
  a decision below changes it.
- `/work` — exists as an unfiltered grid; **the on-page category filter is the one
  genuinely new build** in this phase.
- `/about`, `/press`, `/contact` — exist with `_four`'s editorial styling; this
  phase restyles them to `_seven`'s cinematic look and verifies content.

New capabilities (search, hover-preview, headshots, contact backend) are out of
scope — see Deferred Ideas.

</domain>

<decisions>
## Implementation Decisions

### Work page category filter (the new build)
- **D-01:** Add an on-page filter to `/work` — a horizontal row of category chips/tabs
  at the top of the page that filter the existing grid **client-side** (no navigation,
  no page reload). This is what satisfies the roadmap's "grid with a working category
  filter" criterion.
- **D-02:** Active filter is reflected in the URL as a query param: `?category=<slug>`
  (e.g. `/work?category=documentary-short`). Must be shareable, bookmarkable, survive
  reload, and work with the browser back button. `/work` stays a single prerendered
  static page — the `?category` param is read/applied client-side on mount.
- **D-03:** Chip row order: an **"All" chip first** (default active, shows the full
  56-video grid), followed by the 8 categories in the **same PBS-first order as the
  home carousels**. **No per-category counts** on the chips — keep them clean.
- **D-04:** Keep the existing `/work/[category]` server routes as-is for deep links /
  SEO; the new on-page filter is additive, not a replacement. Reuse the same `VideoCard`
  + 2/3/4 responsive grid the page already uses.

### Page styling alignment (About / Press / Contact → cinematic)
- **D-05:** Restyle `/about`, `/press`, and `/contact` from `_four`'s editorial look
  to match `_seven`'s darker cinematic / YouTube-style aesthetic. Use the **same design
  tokens** (colors, fonts, spacing) as the home/carousel so the site feels like one
  product, not a fork.
- **D-06:** Each of these pages opens with a **large cinematic title band** — big type,
  generous dark space, subtle accent — then content below. **No background imagery** in
  the band (no assets required).
- **D-07:** Body content keeps a **narrow reading column** (~`max-w-2xl`/`max-w-3xl`):
  the title band may go wider, but the bio paragraph and press credit lists stay in a
  comfortable readable measure. Cinematic chrome, readable body.

### Watch & Work structural look
- **D-08:** `/watch/[id]` and `/work`'s grid already share `_seven`'s `VideoCard`/grid
  language and are cohesive with the home — **no cinematic restyle needed** for these
  two beyond the Work filter chips (D-01..D-04). Verify, don't rebuild.

### Contact page
- **D-09:** Keep Contact **info-only** — the existing `ContactBlock` (email/phone via
  mailto) under the new cinematic title band. **No contact form** (avoids a backend /
  third-party dependency on a static site; the roadmap criterion's "contact info / a
  form" is satisfied by info).

### About page content
- **D-10:** Keep the existing first-person bio **verbatim** (the ~100-word approved copy
  listing PBS American Portrait, HBO Max, HBO, ABC News, U2's Sphere residency, Amazon
  News, Music Box Films). Same Michelle Ngo, already approved — reuse under the new band.
- **D-11:** **No headshot / portrait** on About. Keep it text-only (title band + bio +
  ContactBlock).

### Claude's Discretion
- Exact chip component markup, active/hover/focus states, and how the chip row scrolls
  on narrow screens (it must remain keyboard-navigable per the Phase 4 a11y gate).
- Precise type scale, spacing, and accent treatment of the cinematic title bands, within
  the existing token system.
- Whether the client-side filter is implemented via a Svelte `$derived` over the full
  list + a `$state` selected category synced to `page.url.searchParams`.
- Empty-state copy if a filtered category somehow yields zero (shouldn't happen with the
  curated catalog, but guard it).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external specs/ADRs exist in this project — requirements live in the planning docs
below, and the inherited route files carry inline decision comments that are the de-facto
contracts to preserve.

### Requirements & roadmap
- `.planning/ROADMAP.md` §"Phase 3: Watch & Pages" — goal + 5 success criteria
- `.planning/REQUIREMENTS.md` — CONT-03, PAGE-01..PAGE-04 acceptance language; note
  "contact form" is allowed-not-required, and the catalog reuses curated `videos.json`

### Reference implementations to preserve / adapt (inherited from `_four`)
- `src/routes/watch/[id]/+page.svelte` — watch page; satisfies CONT-03 already (D-08)
- `src/routes/watch/[id]/+page.ts` — watch loader (video + rail)
- `src/routes/work/+page.svelte` + `src/routes/work/+page.ts` — unfiltered grid to add chips to
- `src/routes/work/[category]/+page.svelte` + `+page.ts` — keep as deep-link routes (D-04)
- `src/routes/about/+page.svelte` — bio to keep verbatim (D-10), restyle band (D-05)
- `src/routes/press/+page.svelte` + `src/routes/press/_pressCredits.ts` — credits page to restyle
- `src/routes/contact/+page.svelte` — info-only contact to restyle (D-09)

### Components & data (reuse, don't fork)
- `src/lib/components/VideoCard.svelte` — card used by Work/watch grids
- `src/lib/components/CategoryTag.svelte` + `src/lib/components/categoryAccent.ts` — category color tokens
- `src/lib/components/ContactBlock.svelte` — shared contact info (About/Contact/Footer)
- `src/lib/data` (`index.ts`) — `categoryToSlug` / category ordering helpers; PBS-first order source
- `.planning/phases/02-carousel-home/02-UI-SPEC.md` — `_seven` token/visual contract to match for the cinematic restyle
- `.planning/phases/02-carousel-home/02-UI-REVIEW.md` — known a11y note (`neutral-500` contrast) to avoid repeating

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **VideoCard + 2/3/4 grid**: Work, watch-rail, and category pages all use the same
  `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3` — the filtered Work grid
  reuses this exactly.
- **categoryToSlug() / PBS-first ordering** in `src/lib/data` — drives both the chip
  list order (D-03) and `?category` slug values (D-02). Single source of truth.
- **ContactBlock.svelte** — shared by About, Contact, and Footer; Contact stays this
  (D-09). Note: it has a sister duplication of social URLs in `about/+page.svelte` JSON-LD.
- **CategoryTag + categoryAccent.ts** — OKLCH per-category accent tokens usable for chip
  active states and the cinematic title-band accents.

### Established Patterns
- **Base-path-safe internal links**: pages build hrefs as `` `${base}/...` `` from
  `$app/paths` (Phase 1 BASE_PATH wiring) and disable `svelte/no-navigation-without-resolve`
  per-file. The Work filter's `?category` URL updates must stay base-path safe.
- **Inline decision comments**: every inherited route documents its `_four` decisions at
  the top. When adapting, update these comment blocks to reflect `_seven` Phase 3 decisions.
- **JSON-LD `{@html}` heads**: watch (VideoObject) and about (Person) emit JSON-LD; keep
  intact when restyling.
- **Static prerender**: all routes prerender; the Work filter must not break static output
  (client-side param read, not a server query).

### Integration Points
- `/work/+page.svelte` is where chips get added (above the existing `<ul>` grid).
- Cinematic title band likely becomes a small shared snippet/component reused by
  About/Press/Contact for consistency (Claude's discretion on extraction).
- Tests exist for every page (`page.test.ts` per route) — they must be updated alongside
  the changes (Wave 0 test-authoring pattern from Phase 2 is the precedent).

</code_context>

<specifics>
## Specific Ideas

- The Work filter should feel like YouTube's category chip row at the top of a feed —
  horizontal, "All" first, click-to-filter without a page jump.
- Cinematic pages should read as the *same site* as the home, not a leftover from the
  `_four` fork — unify tokens, don't just leave editorial styling in place.

</specifics>

<deferred>
## Deferred Ideas

- **Contact form with a real backend** (Formspree/Web3Forms) — deferred; info-only ships
  in v1 (D-09). Revisit if Michelle wants inbound forms later.
- **About headshot / portrait & per-page hero imagery** — deferred (D-06, D-11); needs
  curated image assets. Add post-launch if desired.
- **Search across the catalog** (DISC-V2-01) and **featured/pinned work** (DISC-V2-02) —
  already v2 in REQUIREMENTS.md.
- **Hover-preview autoplay on cards** (HOME-V2-01) — v2.
- Responsiveness/keyboard-nav/AA-contrast hardening of the new chip row and restyled
  pages is **Phase 4** (QUAL-01..03), not this phase — but build chips keyboard-friendly
  from the start to avoid rework.

</deferred>

---

*Phase: 03-watch-pages*
*Context gathered: 2026-06-14*
