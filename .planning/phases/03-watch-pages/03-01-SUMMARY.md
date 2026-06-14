---
phase: 03-watch-pages
plan: 01
subsystem: ui
tags: [svelte5, sveltekit, runes, shallow-routing, replaceState, afterNavigate, tailwind4, client-filter, prerender]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: "$lib/data layer (CATEGORIES, categoryToSlug, slugToCategory, getCategoriesInDisplayOrder, Video), VideoCard, categoryAccent literal map"
  - phase: 02-carousel-home
    provides: "PBS-pinned display order idiom ([PBS, ...getCategoriesInDisplayOrder().filter(...)]); vi.hoisted + mount/unmount test idiom"
provides:
  - "CategoryChips.svelte — reusable presentational chip row (All + PBS-pinned categories), button-based, keyboard-reachable, accent-active via categoryAccent literals"
  - "/work on-page category filter: client-side $derived filter + ?category=<slug> URL sync (shareable / reload-safe / back-safe), single prerendered page preserved"
affects: [04-accessibility, phase-4-qual-hardening]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Prerender-safe client filter: browser-guarded url.searchParams read + afterNavigate restore (no SSR searchParams access)"
    - "URL-as-one-way-mirror: local $state is source of truth, replaceState mirrors, afterNavigate reconciles back/forward (sidesteps page.url shallow-reactivity ambiguity)"

key-files:
  created:
    - src/lib/components/CategoryChips.svelte
    - src/lib/components/CategoryChips.test.ts
  modified:
    - src/routes/work/+page.svelte
    - src/routes/work/page.test.ts

key-decisions:
  - "Restore filter via afterNavigate (fires on hydration + real nav, never on chip click) instead of a page.url $effect — cleanly avoids clobbering local click writes"
  - "Guard url.searchParams behind `browser` so /work stays statically prerenderable (SvelteKit forbids searchParams during prerender)"
  - "flushSync() in mount tests to drain Svelte 5 render queue (await Promise.resolve() is insufficient)"

patterns-established:
  - "Prerender-safe URL-synced client filter: synchronous browser-guarded init + afterNavigate reconcile + replaceState mirror"
  - "CategoryChips order replicates the home PBS-pinned order via getCategoriesInDisplayOrder (single source of truth, no hand-rolled list)"

requirements-completed: [PAGE-02]

# Metrics
duration: 21min
completed: 2026-06-14
---

# Phase 3 Plan 01: Work Category Filter Summary

**Client-side `/work` category-chip filter (Svelte 5 `$state`+`$derived`) with `?category=<slug>` URL sync via `replaceState`/`afterNavigate`, keeping `/work` a single statically prerendered page.**

## Performance

- **Duration:** ~21 min
- **Started:** 2026-06-14T21:59:00Z
- **Completed:** 2026-06-14T22:20:32Z
- **Tasks:** 2 (TDD: RED + GREEN)
- **Files modified:** 4 (2 created, 2 modified)

## Accomplishments
- `CategoryChips.svelte`: horizontal chip row — "All" first, then the 8 categories in the exact PBS-pinned home-carousel order; `<button type="button">` (not links), keyboard-reachable, active chip distinguished by `categoryAccent()` literal + raised surface/ring + `aria-pressed` (not color-only).
- `/work` filters the 56-card grid client-side via `$state selected` + `$derived filtered` — no reload, no navigation; "All" restores the full grid.
- Active filter mirrored into the URL as `?category=<slug>` via `replaceState` (base-path + trailing-slash safe); restored on hydration / shared link / reload / back-forward via `afterNavigate`.
- `/work` remains a single statically prerendered `build/work/index.html`; the 8 `/work/<slug>/` deep-link routes and 56 `/watch/<id>/` pages are unchanged (verified via prerender coverage).
- Empty-state guard renders "No videos in this category yet." + a clear-filter control when a filtered list is empty.

## Task Commits

1. **Task 1: CategoryChips component + unit test + /work filter mount tests (RED)** - `692bda5` (test)
2. **Task 2: wire filter into /work/+page.svelte — $state + $derived + URL sync + empty-state (GREEN)** - `f455f2c` (feat)

_REFACTOR step not needed — GREEN implementation was already clean._

## Files Created/Modified
- `src/lib/components/CategoryChips.svelte` - Presentational chip row; PBS-pinned order from `getCategoriesInDisplayOrder()`; accent-active via `categoryAccent()` literals; `onselect`/`selected` runes contract.
- `src/lib/components/CategoryChips.test.ts` - Unit tests: 9-chip render order, button-not-link, `onselect(category|null)` callback, active marker (accent + `aria-pressed`).
- `src/routes/work/+page.svelte` - Wired CategoryChips above the grid; `$state` selected, `$derived` filtered list, `browser`-guarded `?category` init, `afterNavigate` restore, `replaceState` URL mirror, empty-state guard. `+page.ts` untouched (still returns all 56).
- `src/routes/work/page.test.ts` - Appended "PAGE-02 category filter (mount)" describe block (render, click-filter, `?category` init, `replaceState` call, empty-state); kept the 3 original load tests; added `$app/navigation`/`$app/environment` mocks and `flushSync`.

## Decisions Made
- **Restore filter via `afterNavigate`, not a `page.url` `$effect`.** A `page.url`-reading `$effect` re-ran on render flush and clobbered local chip-click state back to the (mock/un-updated) URL value. `afterNavigate` fires only on real navigation + initial hydration, never on a `replaceState`-only chip click — eliminating the clobber and sidestepping the page.url shallow-reactivity ambiguity (Research Open Question 1 / Pitfall 2).
- **Guard the `url.searchParams` read behind `browser`.** SvelteKit throws "Cannot access url.searchParams on a page with prerendering enabled" during static prerender; the prerendered HTML is the unfiltered grid, and the client applies `?category` on hydration.
- **`flushSync()` in mount tests.** Svelte 5's render queue isn't drained by `await Promise.resolve()`; the repo's TopNav tests already use `flushSync()`.

## Deviations from Plan

The plan's recommended pattern (a `page.url`-reading `$effect` for init + back/forward) was adjusted during GREEN to keep the implementation both test-correct and prerender-safe. These are correctness fixes, not scope changes.

### Auto-fixed Issues

**1. [Rule 1 - Bug] `$effect` URL-read clobbered local chip-click state**
- **Found during:** Task 2 (GREEN)
- **Issue:** The planned `$effect(() => { selected = slugToCategory(...) })` re-ran on render flush after a chip click and reset `selected` to the URL value (which the mocked, no-op `replaceState` never updated), so the grid never filtered (Test B failed: 56 instead of 4).
- **Fix:** Replaced the init/reconcile `$effect` with (a) synchronous `browser`-guarded init at `$state` declaration and (b) `afterNavigate(() => selected = categoryFromUrl())` for hydration + back/forward restore. `afterNavigate` never fires on a chip click, so local writes are never clobbered.
- **Files modified:** src/routes/work/+page.svelte
- **Verification:** All 5 mount tests (A-E) + 4 CategoryChips tests green.
- **Committed in:** f455f2c

**2. [Rule 3 - Blocking] Prerender failed on `url.searchParams` access**
- **Found during:** Task 2 (GREEN, build verification)
- **Issue:** `pnpm build` failed: "Cannot access url.searchParams on a page with prerendering enabled" — the synchronous init read `page.url.searchParams` during SSR/prerender of the static `/work` page.
- **Fix:** Guarded `categoryFromUrl()` with `if (!browser) return null;` (`$app/environment`); the client restores `?category` on the first `afterNavigate`. Added `vi.mock('$app/environment', () => ({ browser: true }))` to the mount tests so the jsdom client reads the URL.
- **Files modified:** src/routes/work/+page.svelte, src/routes/work/page.test.ts
- **Verification:** `pnpm build` green; `pnpm test:prerender` PASS (1 `/work/index.html`, 8 `/work/<slug>`, 56 `/watch/<id>`).
- **Committed in:** f455f2c

**3. [Rule 1 - Bug] Test type mismatch on mount props**
- **Found during:** Task 2 (GREEN, `pnpm check`)
- **Issue:** `callLoad`'s narrowed `{ videos: {featured; published}[] }` return wasn't assignable to the page's `data` prop (full `Video[]`) when feeding `mount(... props: { data })` — 4 type errors.
- **Fix:** Widened `callLoad` to return `{ videos: Video[] }` (imported `Video` from `$lib/data`); the real runtime shape is already full Video records.
- **Files modified:** src/routes/work/page.test.ts
- **Verification:** `pnpm check` — 0 errors.
- **Committed in:** f455f2c

---

**Total deviations:** 3 auto-fixed (2 bugs, 1 blocking)
**Impact on plan:** All three were necessary for correctness (filter actually filters), static prerender (Pitfall 1 guard), and type safety. No scope creep — the public behavior matches the plan's success criteria exactly; only the internal init/sync mechanism shifted from `$effect` to `afterNavigate`/`browser`-guard.

## Issues Encountered
- Svelte 5 render-queue flushing in mount tests required `flushSync()` (resolved by matching the repo's TopNav test idiom).
- A transient editor/linter state briefly showed the test file reverted to its original 3-load-test form; the appended mount tests were intact and verified on the next read.

## Known Stubs
None. The filter is wired to the real 56-video dataset via the existing `$lib/data` layer; no placeholder/empty data paths feed the UI.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- PAGE-02 satisfied: `/work` ships the full 56-card grid plus a working, URL-synced, prerender-safe category filter.
- `CategoryChips` is reusable and keyboard-reachable; Phase 4 (QUAL a11y hardening) can build on it directly.
- Full verification chain green: `pnpm test` (208), `pnpm check` (0 errors), `pnpm build` (done), `pnpm test:prerender` (PASS).

---
*Phase: 03-watch-pages*
*Completed: 2026-06-14*

## Self-Check: PASSED

- Files verified present: CategoryChips.svelte, CategoryChips.test.ts, work/+page.svelte, work/page.test.ts, 03-01-SUMMARY.md
- Commits verified present: 692bda5 (RED), f455f2c (GREEN)
