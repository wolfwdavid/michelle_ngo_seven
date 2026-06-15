---
phase: 04-responsive-accessibility
plan: 02
subsystem: ui
tags: [tailwind-v4, oklch, wcag-aa, contrast, design-tokens, vitest-axe, accessibility]

# Dependency graph
requires:
  - phase: 04-01
    provides: vitest-axe registered in vitest-setup-ui.ts (structural a11y matcher) + the QUAL-02 audit harness
provides:
  - "Single semantic --color-muted token (oklch(0.72 0 0) ~7.82:1 on bg-neutral-950) in app.css @theme"
  - "Sweep of all six failing text-neutral-500 muted-text instances to the AA-safe text-muted utility"
  - "Paired VideoCard/Footer tests asserting text-muted presence, text-neutral-500 absence, and axe structure"
affects: [04-05-a11y-audit, 05-deploy]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Semantic Tailwind v4 --color-* token for cross-cutting UI roles (muted text) instead of scattered numeric neutrals"
    - "Contrast proven by computed OKLCH ratio (audit table), NOT by axe — axe asserts STRUCTURE only under jsdom"

key-files:
  created:
    - .planning/phases/04-responsive-accessibility/04-02-SUMMARY.md
  modified:
    - src/app.css
    - src/lib/components/VideoCard.svelte
    - src/lib/components/Footer.svelte
    - src/lib/components/TopNav.svelte
    - src/routes/pbs-american-portrait/+page.svelte
    - src/lib/components/VideoCard.test.ts
    - src/lib/components/Footer.test.ts

key-decisions:
  - "Single --color-muted = oklch(0.72 0 0) (~7.82:1), chroma 0 to keep the cinematic monochrome aesthetic (D-07/D-08)"
  - "Swept only the FAILING text-neutral-500 (~4.0:1); left text-neutral-400 (~6.95:1) and -300 (~12:1) untouched — surgical, not blanket"
  - "VideoCard axe test mounts the card inside a real <ul> so axe's listitem rule reflects production nesting, not the isolated-mount artifact"

patterns-established:
  - "Muted/secondary text uses one semantic token (text-muted), giving a single consistent AA-safe tone site-wide"
  - "TDD on a CSS-token change: RED asserts the class/token contract on rendered output, GREEN applies token + class swap"

requirements-completed: [QUAL-02]

# Metrics
duration: 15min
completed: 2026-06-14
---

# Phase 4 Plan 02: Muted Token Contrast Sweep Summary

**Added one semantic `--color-muted` token (oklch(0.72 0 0) ≈ 7.82:1 on bg-neutral-950) and swept all six failing `text-neutral-500` muted-text instances site-wide to the AA-safe `text-muted` utility, closing the QUAL-02 contrast gate.**

## Performance

- **Duration:** 15 min
- **Started:** 2026-06-14T23:55:39Z
- **Completed:** 2026-06-15T00:10:04Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments

- Added a single durable `--color-muted: oklch(0.72 0 0)` token (~7.82:1, chroma 0) to the existing `@theme` block in `src/app.css`, alongside the 8 `--color-cat-*` tokens. Tailwind v4 auto-generates the `text-muted` utility from it.
- Swept all six failing `text-neutral-500` (~4.0:1, below AA 4.5:1) instances to `text-muted`: VideoCard uploader meta, Footer's three section headings + copyright strip, TopNav's About/Press/Contact nav-link wrapper, and the PBS caption.
- Left every already-passing `text-neutral-400` (~6.95:1) and `text-neutral-300` (~12:1) instance untouched — a surgical sweep, verified by grep that `-400` still has matches.
- Extended VideoCard + Footer tests with paired assertions: `text-muted` present, zero `text-neutral-500` in rendered output, plus a vitest-axe structural assertion. Full suite green (237 tests).

## Task Commits

Each task was committed atomically (TDD for Task 1):

1. **Task 1 (RED): assert text-muted / no text-neutral-500 on VideoCard + Footer** — `bcfeb85` (test)
2. **Task 1 (GREEN): add --color-muted token; sweep VideoCard + Footer** — `f19caca` (feat)
3. **Task 2: finish sweep — TopNav nav-links + PBS caption to text-muted** — `070e4b8` (feat)

_TDD Task 1 has two commits (test → feat); no refactor was needed._

## Files Created/Modified

- `src/app.css` — added `--color-muted: oklch(0.72 0 0)` (~7.82:1) inside `@theme` with a D-07/D-08 rationale comment
- `src/lib/components/VideoCard.svelte` — uploader meta `text-neutral-500` → `text-muted` (text-xs preserved); header records the change
- `src/lib/components/Footer.svelte` — 3 section headings + copyright strip `text-neutral-500` → `text-muted`; header records the change
- `src/lib/components/TopNav.svelte` — About/Press/Contact wrapper `<li>` `text-neutral-500` → `text-muted` (ml-2 flex gap-3 + per-anchor hover:text-white preserved)
- `src/routes/pbs-american-portrait/+page.svelte` — caption `text-neutral-500` → `text-muted` (mt-2 text-xs preserved)
- `src/lib/components/VideoCard.test.ts` — text-muted/no-neutral-500 assertions + axe structural check (mounted in a `<ul>`)
- `src/lib/components/Footer.test.ts` — text-muted/no-neutral-500 assertions + axe structural check

## Decisions Made

- **`--color-muted` = `oklch(0.72 0 0)` (default, not the 0.68 fallback).** ~7.82:1 clears AA 4.5:1 with margin; chroma 0 keeps the monochrome cinematic look. The documented 0.68 (~6.74:1) fallback stays available if the Plan 04-05 manual walk finds 0.72 too light.
- **Surgical sweep, not a blanket rename.** Only `text-neutral-500` (the sole failing token) moved; `-400`/`-300` were left because they already pass AA. Grep confirms `-400` still present.
- **VideoCard axe test wraps the card in a `<ul>`.** Mounting the `<li>`-rooted card standalone tripped axe's `listitem` rule (a jsdom isolated-mount artifact, not a real bug — in production the card always sits inside a CarouselRow/page `<ul>`). Wrapping the mount target reflects real nesting.

## Deviations from Plan

None to the source sweep — all six target instances were swept exactly as planned, and the `-400`/`-300` instances were correctly left alone.

One test-harness adjustment (not a source/plan deviation): the VideoCard vitest-axe assertion mounts the card inside a `<ul>` to satisfy axe's `listitem` rule, because a bare `<li>` mounted in isolation is invalid HTML structure. This is faithful to production usage and does not change any acceptance criterion.

## Issues Encountered

**`pnpm check` (svelte-check) is red project-wide due to a shared vitest-axe type-augmentation conflict owned by parallel Plan 04-03.** All 14 errors trace to a single root cause: `interface Assertion` is augmented with mismatched type parameters across `src/vitest-axe.d.ts` (a sibling-owned file, mid-edit during this parallel wave) and `vitest-axe/dist/extend-expect.d.ts`, producing TS2428 ("All declarations of 'Assertion' must have identical type parameters") and cascading `Property 'toHaveNoViolations' does not exist` errors in every axe test file (mine included).

- **None of the 14 errors originate from this plan's source files** (app.css, VideoCard.svelte, Footer.svelte, TopNav.svelte, pbs +page.svelte) — those type-check clean.
- This is documented parallel-execution contention (see `04-responsive-accessibility/deferred-items.md` item 2). The shared `src/vitest-axe.d.ts` is owned by Plan 04-03; resolving it here would collide with that agent's concurrent edits.
- The **runtime** `pnpm test` suite is fully green (237 tests, 24 files), including this plan's new assertions. The orchestrator validates `pnpm check` once after all parallel agents complete (per the parallel-execution protocol).

## Known Stubs

None. No placeholder data, empty bindings, or TODO markers introduced — this plan only swaps a CSS color class and adds one design token.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- QUAL-02 contrast gate closed for muted/secondary text: one semantic `--color-muted` token, zero applied `text-neutral-500` classes remaining in `src/`.
- **Plan 04-05** (A11Y audit) must (a) record the canonical computed AA ratio table in `04-A11Y-AUDIT.md` as the numeric proof of contrast, and (b) optionally validate the 0.72 vs 0.68 lightness choice in the manual visual walk.
- **Blocker (shared, cross-plan):** the vitest-axe `Assertion` type-augmentation conflict must be resolved by Plan 04-03 (which owns `src/vitest-axe.d.ts`) before `pnpm check` goes green project-wide. Tracked in `deferred-items.md` item 2.

## Self-Check: PASSED

- All 6 source/summary files verified present on disk.
- `--color-muted:` token confirmed in `src/app.css`.
- All 3 task commits verified in git history (`bcfeb85`, `f19caca`, `070e4b8`).
- Runtime test suite green (237/237). The only red gate (`pnpm check`) is a shared
  vitest-axe type-augmentation conflict owned by parallel Plan 04-03 — no errors
  in this plan's source files. See deferred-items.md item 2.

---
*Phase: 04-responsive-accessibility*
*Completed: 2026-06-14*
