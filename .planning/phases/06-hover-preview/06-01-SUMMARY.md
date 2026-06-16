---
phase: 06-hover-preview
plan: 01
subsystem: testing
tags: [vitest, svelte, tdd, hover-preview, matchMedia, fake-timers, vitest-axe]

# Dependency graph
requires:
  - phase: 02-carousel-home
    provides: CarouselRow + VideoCard components and their existing Vitest suites
  - phase: 03-watch
    provides: source-agnostic embed contract (video.embed) the preview URL builds on
  - phase: 04-accessibility
    provides: vitest-axe setup, { iframes: false } axe idiom, --color-muted token
provides:
  - "previewUrl.test.ts — pins buildPreviewUrl muted-autoplay URL contract (HOVER-01/04)"
  - "VideoCard.test.ts preview describes — D-08 zero-eager-iframe gate + HOVER-01 hover/focus lifecycle + HOVER-02 + a11y"
  - "CarouselRow.test.ts gating describes — HOVER-02 reduced-motion + HOVER-03 no-hover + positive control"
  - "Machine-checkable RED target for implementation plans 06-02 and 06-03"
affects: [06-02-previewUrl-and-VideoCard, 06-03-CarouselRow-gating]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Wave 0 TDD: tests authored before implementation; RED is the deliverable"
    - "Per-query matchMedia stub helper for driving capability gates independently"
    - "Fake timers (vi.useFakeTimers + advanceTimersByTime) to assert hover/focus intent lifecycle"

key-files:
  created:
    - src/lib/components/previewUrl.test.ts
  modified:
    - src/lib/components/VideoCard.test.ts
    - src/lib/components/CarouselRow.test.ts

key-decisions:
  - "Imported buildPreviewUrl into both previewUrl.test.ts and VideoCard.test.ts — the unresolved ./previewUrl import is the intended Wave 0 RED for both files"
  - "Used a per-query matchMedia stub helper (vi.stubGlobal) so HOVER-02 (reduced-motion) and HOVER-03 (hover capability) gates can be driven in isolation"
  - "Drove hover/focus intent via bubbling Event/FocusEvent dispatched on the card <a>, advancing fake timers 500ms (arm) / 150ms (teardown)"

patterns-established:
  - "Positive-control test: assert >=1 iframe under capable+motion-ok so the gate proves a live feature, not a dead one"
  - "Suppression tests may pass trivially pre-implementation; the positive control carries the load-bearing RED"

requirements-completed: []

# Metrics
duration: 4min
completed: 2026-06-16
---

# Phase 6 Plan 01: Hover-Preview Wave 0 Tests Summary

**Authored the full HOVER-01..04 + D-08 test contract (1 new + 2 extended Vitest suites) that executes RED, pinning the muted-autoplay URL, the zero-eager-iframe gate, the hover/focus intent lifecycle, and the reduced-motion/touch gating before any implementation exists.**

## Performance

- **Duration:** 4 min
- **Started:** 2026-06-16T19:46:39Z
- **Completed:** 2026-06-16T19:50:45Z
- **Tasks:** 3
- **Files modified:** 3 (1 created, 2 extended)

## Accomplishments
- `previewUrl.test.ts` pins the muted-autoplay URL contract: Vimeo (autoplay/muted/loop), YouTube (autoplay/mute/playsinline/loop/playlist=<id>), `?h=` merge with exactly one `?`, and a catalog-wide HOVER-04 always-muted loop over `videos`.
- `VideoCard.test.ts` extended with the D-08 zero-eager-iframe gate (no iframe even with `preview={true}` before intent), the HOVER-01 hover + keyboard-focus intent lifecycle via fake timers (500ms arm / 150ms teardown), HOVER-02 (`preview={false}` never arms), and a11y (active iframe `aria-hidden`/`tabindex=-1`, single `<a>`, axe structural pass).
- `CarouselRow.test.ts` extended with HOVER-02 (reduced-motion suppresses preview), HOVER-03 (no-hover/touch suppresses preview, one `/watch/` anchor per card preserved), and a load-bearing positive control proving the gate is a live feature.
- All three files execute under Vitest and are RED exclusively because the implementation (`previewUrl.ts`, the `preview` prop, the gated iframe) does not yet exist.

## Task Commits

Each task was committed atomically:

1. **Task 1: Author previewUrl.test.ts (HOVER-01 params+merge, HOVER-04 always-muted)** - `77607c0` (test)
2. **Task 2: Extend VideoCard.test.ts (D-08 gate, HOVER-01 lifecycle, HOVER-02, a11y)** - `c7b08a8` (test)
3. **Task 3: Extend CarouselRow.test.ts (HOVER-02 reduceMotion, HOVER-03 hover-capability + positive control)** - `9f3b5ee` (test)

_Note: Wave 0 is RED-only (no GREEN/REFACTOR) — the implementation lands in 06-02/06-03._

## Files Created/Modified
- `src/lib/components/previewUrl.test.ts` - New pure-helper suite pinning buildPreviewUrl's per-provider param set, the existing-query merge, and the catalog-wide always-muted invariant.
- `src/lib/components/VideoCard.test.ts` - Appended preview describes (D-08, HOVER-01 hover+focus lifecycle, HOVER-02, a11y); added `vi`/`beforeEach`, the `yt()` YouTube fixture, and the `buildPreviewUrl` import. Pre-existing GRID/Phase-2/Phase-4 describes untouched.
- `src/lib/components/CarouselRow.test.ts` - Appended gating describes (HOVER-02, HOVER-03, positive control); added `beforeEach`/`tick`, a per-query `stubMatchMedia` helper, and `unstubAllGlobals` teardown. Pre-existing 13 describes untouched.

## Decisions Made
- Imported `buildPreviewUrl` from `./previewUrl` into both `previewUrl.test.ts` and `VideoCard.test.ts`; the unresolved import is the intended Wave 0 RED for those two files (the whole file is reported RED, which the plan's acceptance criteria explicitly permit).
- Used a per-query `stubMatchMedia` map helper so the reduced-motion and hover-capability gates can be driven independently per test, with `vi.unstubAllGlobals()` cleanup.
- Modeled hover/focus intent with bubbling `Event`/`FocusEvent` on the card `<a>` plus fake-timer advances (500ms arm, 150ms teardown) — matching the intent-timer contract the implementation must satisfy.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None. The RED bar is exactly where the plan specified:
- `previewUrl.test.ts` — unresolved `./previewUrl` import (module not found).
- `VideoCard.test.ts` — unresolved `./previewUrl` import + missing `preview` prop.
- `CarouselRow.test.ts` — executes; positive control fails (`expected 0 to be >= 1`, no preview wiring), suppression tests pass trivially, all 13 pre-existing tests pass.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Plan 06-02 has a precise, machine-checkable target: create `src/lib/components/previewUrl.ts` (`buildPreviewUrl`) and add the `preview` prop + gated `{#if active}` iframe with the hover/focus intent timers to `VideoCard.svelte`. Turning `previewUrl.test.ts` and the VideoCard preview describes GREEN is the done condition.
- Plan 06-03 must thread the reduced-motion + `(hover: hover) and (pointer: fine)` reads through CarouselRow as `preview` per card; turning the CarouselRow positive control GREEN (while keeping HOVER-02/03 GREEN) is the done condition.
- Non-regression guard intact: the existing VideoCard/CarouselRow describes remain untouched, so `preview` defaulting to off must keep them passing (QUAL-03 zero-eager-iframe).

## Known Stubs
None. This plan ships test code only; the `stubMatchMedia` helper is a test fixture, not a production stub.

## Self-Check: PASSED

All created/modified files exist on disk and all three task commits are present in git history:
- FOUND: src/lib/components/previewUrl.test.ts
- FOUND: src/lib/components/VideoCard.test.ts
- FOUND: src/lib/components/CarouselRow.test.ts
- FOUND: .planning/phases/06-hover-preview/06-01-SUMMARY.md
- FOUND: commits 77607c0, c7b08a8, 9f3b5ee

---
*Phase: 06-hover-preview*
*Completed: 2026-06-16*
