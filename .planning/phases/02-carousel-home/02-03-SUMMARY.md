---
phase: 02-carousel-home
plan: 03
subsystem: ui
tags: [svelte5, runes, tailwind-v4, scroll-snap, carousel, accessibility, ssr-safe]

# Dependency graph
requires:
  - phase: 01-fork-foundation
    provides: VideoCard, HeroPoster, TopNav, categoryAccent, $lib/data (getByCategory, categoryToSlug)
  - phase: 02-carousel-home (Plan 02-01)
    provides: Wave 0 CarouselRow.test.ts + HeroPoster HOME-05 tests (RED bar this plan turns GREEN)
provides:
  - CarouselRow.svelte — the net-new YouTube-style horizontal carousel row (heading + snap track + edge fades + arrows)
  - VideoCard additive class? prop (fixed-width snap track items, valid <ul>/<li>)
  - Height-capped HeroPoster (min-h-[60vh] md:min-h-[70vh]) for carousel-first home
affects: [02-04-home-integration, phase-3-watch, phase-4-hardening]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "SSR/prerender-safe carousel: scroll-affordance $state initialized to safe defaults; DOM read only inside $effect/handlers"
    - "Native CSS scroll-snap (overflow-x-auto snap-x snap-mandatory scrollbar-none) + scrollBy() paging — no JS scroll engine"
    - "Additive component prop pattern: optional class? on VideoCard keeps reuse-unchanged contract while enabling track-item styling"
    - "jsdom-guarded browser APIs (matchMedia, scrollBy) via typeof === 'function' checks"

key-files:
  created:
    - src/lib/components/CarouselRow.svelte
    - src/lib/components/CarouselRow.test.ts
  modified:
    - src/lib/components/VideoCard.svelte
    - src/lib/components/VideoCard.test.ts
    - src/lib/components/HeroPoster.svelte

key-decisions:
  - "Additive class? prop on VideoCard (aliased className, default '') applied to its <li> — resolves Pitfall 3 (double-<li>) with valid HTML and zero behavior change"
  - "CarouselRow uses pure Svelte 5 runes (no stores); scroll state from $state + $derived, mirroring TopNav"
  - "matchMedia and scrollBy guarded with typeof === 'function' for jsdom test environment (no layout)"
  - "slug computed via $derived (not const) to clear Svelte state_referenced_locally warning and stay reactive to category prop"

patterns-established:
  - "SSR-safe scroll affordance: hasOverflow/atStart/atEnd $derived from measured widths; arrows + fades gated on hasOverflow to avoid first-paint flash"
  - "prefers-reduced-motion honored on programmatic scroll: behavior reduceMotion ? 'auto' : 'smooth' + motion-reduce:scroll-auto on track"

requirements-completed: [HOME-01, HOME-02, HOME-03, HOME-04, HOME-05]

# Metrics
duration: 11min
completed: 2026-06-14
---

# Phase 2 Plan 03: Carousel Row Component Summary

**Net-new `CarouselRow.svelte` — a Svelte 5 runes horizontal scroll-snap carousel (accent heading + `<ul role=list>` track + neutral edge fades + 44px md+ arrow buttons), plus an additive `class?` prop on VideoCard and a height-capped HeroPoster — delivering the presentation half of HOME-01..05.**

## Performance

- **Duration:** ~11 min
- **Started:** 2026-06-14T16:03:00Z
- **Completed:** 2026-06-14T16:13:00Z
- **Tasks:** 3 (all TDD)
- **Files modified:** 5 (2 created, 3 modified)

## Accomplishments
- Built the project's signature component `CarouselRow.svelte`: `<section aria-labelledby>` with accent-tinted `<h2>`, a `<ul role="list">` flex snap track (`overflow-x-auto snap-x snap-mandatory scrollbar-none`), neutral edge-fade gradients gated on overflow, and two `≥md` arrow buttons (`h-11 w-11`, "Scroll {Category} left/right" aria-labels, disabled at scroll extremes).
- Added a minimal additive `class?` prop to VideoCard so each card is a valid fixed-width `<li>` track item — resolving the double-`<li>` Pitfall 3 with zero behavior change (all 17 VideoCard tests stay green).
- Height-capped HeroPoster to `min-h-[60vh] md:min-h-[70vh]` (both section + content flex), keeping `#hero-sentinel`, PLAY REEL CTA, name, tagline, and scroll cue intact (HOME-05) — the first carousel row now peeks above the fold.
- SSR/prerender-safe by construction: no `window`/`document` at module scope; DOM read only inside `$effect`/handlers; `matchMedia`/`scrollBy` jsdom-guarded; `prefers-reduced-motion` honored.

## Task Commits

Each task was committed atomically (TDD: test → feat):

1. **Task 1: Additive class? prop on VideoCard** - `1b00532` (feat — RED+GREEN combined: added class-prop tests then the additive prop)
2. **Task 2: Build CarouselRow.svelte** - component `dcc2f9b` (feat), Wave 0 contract tests `b8b47a6` (test)
3. **Task 3: Height-cap HeroPoster (HOME-05)** - `ec4a030` (feat)

_Note: the Wave 0 CarouselRow.test.ts and the HeroPoster HOME-05 test cases were co-authored by the parallel Plan 02-01 agent; this plan's TDD RED bar was satisfied against those canonical contracts._

## Files Created/Modified
- `src/lib/components/CarouselRow.svelte` - NEW. The horizontal carousel row: heading + snap track + edge fades + arrow affordances; pure runes, SSR-safe.
- `src/lib/components/CarouselRow.test.ts` - NEW. 9 Wave 0 contract tests (section/h2/accent, ul role + scroll classes, one watch-link per card, arrow aria-labels, left-disabled-at-start, zero iframe, eager budget ≤5, button type).
- `src/lib/components/VideoCard.svelte` - Added optional `class?` prop (aliased `className`, default `''`) applied to root `<li>`. No other change.
- `src/lib/components/VideoCard.test.ts` - Added 3 tests for the additive `class` prop (empty default, applied to `<li>`, still single `<a>`).
- `src/lib/components/HeroPoster.svelte` - Replaced both `min-h-dvh` with `min-h-[60vh] md:min-h-[70vh]`; refreshed the layer comment.

## Decisions Made
- **Additive `class?` prop on VideoCard** (Open Question 1 / Pitfall 3 resolution): the cleanest valid-HTML path. VideoCard owns its `<li>`, so the snap/width classes (`snap-start shrink-0 w-[70vw] sm:w-64 md:w-72 lg:w-80`) land on that `<li>` via the prop. `class` is a reserved word → aliased to `className` in destructuring. Existing behavior unchanged.
- **`slug` as `$derived`** instead of `const`: clears the Svelte `state_referenced_locally` warning and keeps the heading id reactive to the `category` prop (defensive; category is effectively static per row).
- **jsdom guards on `matchMedia`/`scrollBy`** (`typeof … === 'function'`): jsdom has no layout and stubs these; guards keep the component mountable in the `ui` test project (VALIDATION.md note).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `state_referenced_locally` warning on `const slug = categoryToSlug(category)`**
- **Found during:** Task 2 (CarouselRow build)
- **Issue:** Reading the `category` prop into a top-level `const` triggered Svelte 5's `state_referenced_locally` warning (captures only the initial value).
- **Fix:** Changed `const slug` to `let slug = $derived(categoryToSlug(category))`.
- **Files modified:** src/lib/components/CarouselRow.svelte
- **Verification:** Warning gone; `pnpm exec svelte-check` reports 0 errors/warnings on the file; all 9 CarouselRow tests pass.
- **Committed in:** `dcc2f9b` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 bug/warning).
**Impact on plan:** Trivial reactive-correctness fix within the owned component. No scope creep.

## Issues Encountered

- **`pnpm check` reports 1 error in `src/routes/+page.svelte`** (`Property 'videos' does not exist on type '{ rows: HomeRow[]; }'`). This is **out of this plan's file ownership** — `+page.svelte`/`+page.ts` belong to Plan 02-04 (home-integration). The inherited `_four` featured-grid page still reads `data.videos` while the 02-02 loader now returns `{ rows }`; 02-04's `+page.svelte` rewrite closes this. Logged in `deferred-items.md` (From 02-03). My three component files independently report **0 svelte-check errors and 0 ESLint errors**, and `pnpm test` is green (185/185).
- Parallel-execution note: the earlier `src/routes/+page.test.ts` reserved-prefix collision (from 02-02) is now resolved — the loader test lives at `src/routes/page.test.ts` and `svelte-kit sync` completes.

## Verification

- `pnpm test` — **185/185 pass** (21 files), including 9 CarouselRow + 8 HeroPoster (with HOME-05) + 17 VideoCard.
- `pnpm exec svelte-check` — **0 errors in CarouselRow.svelte / VideoCard.svelte / HeroPoster.svelte** (the only repo-wide error is 02-04's `+page.svelte`, deferred).
- `pnpm exec eslint` on the 5 owned files — **exit 0**.
- No `<iframe>`/embed element mounted in any card (QUAL-03 designed); confirmed by test (`iframe count === 0`).

## Known Stubs
None — all three components are full implementations. CarouselRow renders real cards from the passed `videos`; no placeholder/empty data sources, no TODO/FIXME, no hardcoded empty arrays flowing to UI.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The presentation half of the carousel home is complete and tested. `CarouselRow` is ready to be consumed by **Plan 02-04** (home integration), which rewrites `src/routes/+page.svelte` to render `<HeroPoster />` (now capped) + an `{#each data.rows}` of `<CarouselRow category videos eager={i===0} />`.
- One open cross-plan item (deferred): 02-04's `+page.svelte` rewrite must consume `data.rows` to clear the last `pnpm check` error.

## Self-Check: PASSED

- Files: CarouselRow.svelte, CarouselRow.test.ts, VideoCard.svelte, HeroPoster.svelte, 02-03-SUMMARY.md — all FOUND.
- Commits: `1b00532` (Task 1), `dcc2f9b` + `b8b47a6` (Task 2), `ec4a030` (Task 3) — all FOUND.

---
*Phase: 02-carousel-home*
*Completed: 2026-06-14*
