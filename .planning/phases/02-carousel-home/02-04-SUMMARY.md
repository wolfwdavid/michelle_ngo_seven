---
phase: 02-carousel-home
plan: 04
subsystem: ui
tags: [svelte5, sveltekit, adapter-static, prerender, carousel, lcp]

# Dependency graph
requires:
  - phase: 02-carousel-home (Plan 02-02)
    provides: "+page.ts loader returning { rows: HomeRow[] } (PBS-first, grouped, empty-dropped)"
  - phase: 02-carousel-home (Plan 02-03)
    provides: "CarouselRow.svelte ({ category, videos, eager? }) + height-capped HeroPoster (HOME-05)"
provides:
  - "Carousel-first home composition: capped HeroPoster + {#each data.rows} of CarouselRow"
  - "PBS row eager (above-the-fold LCP); all other rows lazy"
  - "Green phase gate: pnpm test + pnpm check + pnpm lint + pnpm build + pnpm test:prerender"
  - "Statically prerendered /index.html with all 8 category rows server-rendered and zero iframes (QUAL-03)"
affects: [03-watch-and-pages, 05-deploy]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Loader-to-component wiring via {#each data.rows as row (row.category)} keyed each"
    - "First-row LCP flag: eager={i === 0} (CarouselRow narrows to its first ≤5 cards)"

key-files:
  created: []
  modified:
    - src/routes/+page.svelte

key-decisions:
  - "eager flag scoped to first (PBS) row only via index check (i === 0); rest lazy for LCP"
  - "Catalog-wide /work overflow link is a Phase 3 concern — removed from carousel home, not reintroduced"

patterns-established:
  - "Home page is pure composition: HeroPoster + keyed each of CarouselRow, no per-page card logic"

requirements-completed: [HOME-01, HOME-02, HOME-03, HOME-04, HOME-05, CONT-02]

# Metrics
duration: 4min
completed: 2026-06-14
---

# Phase 2 Plan 04: Home Integration Summary

**Rewrote `+page.svelte` into the carousel-first composition (capped HeroPoster + keyed `{#each data.rows}` of CarouselRow, PBS row eager), wiring the Plan 02 loader to the Plan 03 component and turning the full Phase 2 gate green (test + check + lint + build + prerender).**

## Performance

- **Duration:** 4 min
- **Started:** 2026-06-14T20:19:37Z
- **Completed:** 2026-06-14T20:23:41Z
- **Tasks:** 2 (1 code rewrite + 1 verification gate)
- **Files modified:** 1

## Accomplishments

- Replaced the inherited `_four` featured-grid home (8-card `<ul>` + "View All Work →" link) with the YouTube-style carousel composition: `<HeroPoster />` above a `max-w-7xl` container of one `<CarouselRow>` per non-empty category.
- Rows render in loader order (PBS pinned at index 0, then count-desc/ties-alpha); only the PBS first row is flagged `eager` for above-the-fold LCP, with CarouselRow internally narrowing eager to its first ≤5 cards.
- Resolved the deferred cross-plan type mismatch (`data.videos` vs `{ rows: HomeRow[] }`) — `pnpm check` now reports 0 errors across 465 files.
- Proved the carousel home prerenders statically: `pnpm build` (adapter-static strict prerender of `/`) and `pnpm test:prerender` both green; `build/index.html` server-renders all 8 category row headings (PBS first) with zero `<iframe>` (QUAL-03 contract holds in static output).

## Task Commits

Each task was committed atomically:

1. **Task 1: Rewrite +page.svelte to compose HeroPoster + CarouselRow stack** - `5145f88` (feat)
2. **Task 2: Phase build + prerender gate** - no commit (verification-only; `build/` is gitignored generated output, no code change)

**Plan metadata:** committed separately with SUMMARY/STATE/ROADMAP.

## Files Created/Modified

- `src/routes/+page.svelte` - Carousel-first home: `<HeroPoster />` + `<div class="mx-auto max-w-7xl …">{#each data.rows as row, i (row.category)}<CarouselRow … eager={i === 0} />{/each}</div>`. Removed the old featured `<ul>` grid, `VideoCard`/`base` imports, the View-All overflow anchor, and the now-unused `svelte/no-navigation-without-resolve` eslint-disable. `<svelte:head>` title + description kept verbatim.

## Decisions Made

- Kept the LCP `eager` flag scoped to the first row only (`eager={i === 0}`); CarouselRow already narrows that to its first ≤5 cards (UI-07/QUAL-03), so no additional per-card gating was needed at the page level.
- Did not reintroduce a catalog-wide overflow link on the carousel home — the full browsable `/work` catalog is a Phase 3 concern per the plan.

## Deviations from Plan

None - plan executed exactly as written.

(One micro-adjustment, not a behavioral deviation: the explanatory comment originally contained the literal string "View All Work →", which would trip the `! grep -q "View All Work"` acceptance check. Reworded the comment to "the old grid's overflow link" so the acceptance grep is unambiguous. No effect on rendered output or behavior.)

## Issues Encountered

None. Both wave-1 deferred items targeting this plan are now closed:
- The `Property 'videos' does not exist` svelte-check error (deferred from 02-03) is resolved by the rewrite — `pnpm check` is clean.
- The reserved-prefix test filename (deferred from 02-02) was already resolved during 02-03; confirmed `svelte-kit sync` completes.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- The carousel home is runnable, prerendered, and green across the full Phase 2 gate. HOME-01..05 and CONT-02 are satisfied end-to-end.
- Phase 2 (carousel-home) is functionally complete pending the phase verifier. Phase 3 (watch + remaining pages) can proceed; the `/work` overflow catalog and `/watch/[id]` playback are the natural next surfaces.
- Manual UAT items (live horizontal scroll, arrow paging, edge-fade updates, snap, reduced-motion) remain Phase 4 / manual per 02-VALIDATION.md — jsdom has no layout, so these are intentionally not gated here.

## Self-Check: PASSED

- FOUND: src/routes/+page.svelte
- FOUND commit: 5145f88

---
*Phase: 02-carousel-home*
*Completed: 2026-06-14*
