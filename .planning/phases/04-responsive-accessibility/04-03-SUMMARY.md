---
phase: 04-responsive-accessibility
plan: 03
subsystem: accessibility
tags: [a11y, skip-link, landmark, axe, keyboard, responsive, vitest]
requires:
  - vitest-axe registered in vitest-setup-ui.ts (Plan 04-01)
  - shared focus-ring class string (Phases 1-3)
provides:
  - global "Skip to main content" link (first focusable, targets #main)
  - <main id="main"> landmark in +layout.svelte (skip target)
  - CarouselRow scroll-px-4 (replaces arbitrary scroll-padding)
  - structural axe (toHaveNoViolations) sweep across 9 surfaces
  - QUAL-01 responsive-class proxies + QUAL-02 keyboard/focus proxies
affects:
  - src/routes/+layout.svelte
  - src/lib/components/CarouselRow.svelte
tech-stack:
  added: []
  patterns:
    - "axe(host, { rules: { 'color-contrast': { enabled: false } } }) — self-documents contrast is proven elsewhere"
    - "createRawSnippet to feed a children snippet when mounting +layout.svelte under test"
key-files:
  created:
    - src/routes/layout.test.ts
  modified:
    - src/routes/+layout.svelte
    - src/lib/components/CarouselRow.svelte
    - src/lib/components/CarouselRow.test.ts
    - src/lib/components/CategoryChips.test.ts
    - src/lib/components/TopNav.test.ts
    - src/routes/page.test.ts
    - src/routes/work/page.test.ts
    - src/routes/about/page.test.ts
    - src/routes/press/page.test.ts
    - src/routes/contact/page.test.ts
decisions:
  - "Skip link reuses the EXACT shared focus-ring string + Tailwind sr-only/focus:not-sr-only (no second focus style; D-05)"
  - "axe asserts STRUCTURE only with color-contrast rule explicitly disabled — contrast lives in the computed table (RESEARCH Pitfall 1)"
  - "Removed the `import 'vitest-axe/extend-expect'` from src/vitest-axe.d.ts: it ships a zero-param `interface Assertion` that triggers TS2428 and breaks svelte-check; type-only `Matchers<T>` augment + runtime import in setup file is the working split"
  - "Nested-<main> at production runtime (about/press/contact render their own <main>) logged to deferred-items.md — fixing it is out of this plan's two-file scope and would break committed Phase 3 page tests"
metrics:
  duration_min: 17
  tasks: 2
  files_changed: 11
  completed: 2026-06-15
---

# Phase 4 Plan 03: Skip Link, Keyboard & Structural A11y Sweep Summary

Added the single global "Skip to main content" link as the first focusable element targeting a new `<main id="main">` landmark in `+layout.svelte` (D-05), replaced CarouselRow's arbitrary `[scroll-padding-inline:1rem]` with the `scroll-px-4` scale utility (02-UI-REVIEW cleanup), and ran a structural `vitest-axe` `toHaveNoViolations` sweep plus keyboard/focus-class and responsive-class proxy assertions across 9 surfaces — proving QUAL-02 keyboard/landmark conformance and the QUAL-01 responsive-class proxies, with contrast and real reflow deliberately deferred to the manual audit (Plan 04-05).

## What Was Built

### Task 1 — Skip link + main landmark + scroll-px-4 (commit 8ceb723)
- `+layout.svelte`: `<a href="#main">Skip to main content</a>` as the FIRST child (before `<TopNav />`), visually-hidden-until-focus via `sr-only`/`focus:not-sr-only`, carrying the exact shared focus-ring string. `{@render children()}` is now wrapped in `<main id="main">` — the previously-absent skip target and an axe landmark/region win. Decision-comment header updated (Phase 4 D-05).
- `CarouselRow.svelte:150`: `[scroll-padding-inline:1rem]` → `scroll-px-4` (identical 16px logical scroll padding; matches CategoryChips' precedent). Decision-comment header updated.

### Task 2 — Structural-a11y assertion sweep (commit 70156ca, TDD)
- `layout.test.ts` (NEW): mounts `+layout.svelte` with a `createRawSnippet` children snippet; asserts the skip link is `querySelectorAll('a,button,[tabindex]')[0]`, targets `#main`, carries `sr-only`/`focus:not-sr-only` + the shared focus ring, that `main#main` wraps the routed content, and `axe` reports 0 structural violations.
- `CarouselRow.test.ts`: axe 0 violations; each card `<a>` carries the shared focus-ring class; cards carry `w-[70vw] sm:w-64 md:w-72 lg:w-80` (QUAL-01 proxy); track uses `scroll-px-4` and zero `scroll-padding-inline`. All prior assertions kept.
- `CategoryChips.test.ts`: axe 0 violations; every chip carries the shared focus-ring class; chip `<ul>` has `overflow-x-auto` + `scroll-px-4`.
- `TopNav.test.ts`: axe 0 violations (nav landmark, link names) — STRUCTURE only, independent of Plan 04-02's color edits.
- Home / work / about / press / contact `page.test.ts`: axe 0 structural violations on each page mounted with its real `data`.
- All axe calls pass `{ rules: { 'color-contrast': { enabled: false } } }` to self-document that contrast is proven by the computed table, not jsdom.

## Verification

- `pnpm test` — 24 files, 237 tests pass.
- `pnpm check` — 474 files, 0 errors, 0 warnings.
- Acceptance criteria confirmed: 9 plan-required test files contain `toHaveNoViolations`; CarouselRow asserts `w-[70vw]`/`sm:w-64`; CategoryChips asserts `overflow-x-auto`/`scroll-px-4`; layout asserts `href="#main"` + `main#main`; `+layout.svelte` contains `href="#main"` AND `<main id="main"`; CarouselRow contains `scroll-px-4` with ZERO `scroll-padding-inline`.
- D-04 honored: no roving-tabindex / arrow-key card traversal introduced — native tabbing only.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Removed `import 'vitest-axe/extend-expect'` from `src/vitest-axe.d.ts`**
- **Found during:** Task 2 (`pnpm check` reported 14 `Property 'toHaveNoViolations' does not exist on type 'Assertion<AxeResults>'` errors across every axe test file — mine and parallel agents').
- **Issue:** vitest-axe's `extend-expect.d.ts` ships `declare module "vitest" { interface Assertion extends AxeMatchers }` with ZERO type parameters, conflicting with vitest's `interface Assertion<T = any>` → TS2428 ("All declarations of 'Assertion' must have identical type parameters"), which poisons the whole matcher merge.
- **Fix:** Keep the type-only `Matchers<T = any>` augment (vitest's `Assertion<T>` extends `Matchers<T>`, so the matcher flows through); drop the side-effect import — runtime registration already lives in `vitest-setup-ui.ts`. `pnpm check` went from 14 errors to 0.
- **Files modified:** `src/vitest-axe.d.ts` (shared infra; a parallel plan committed an identical fix concurrently).
- **Commit:** committed by the concurrent parallel agent (identical content); my edits to it are not in 04-03's commits.

**2. [Rule 1 - Bug] Cast home loader `data` to `PageData` for the mount prop**
- **Found during:** Task 2 (`pnpm check`): home `page.test.ts` `callLoad()` narrows `category` to `string`, but `Page`'s `PageData` expects the `Category` union → type error at `mount(Page, { props: { data } })`.
- **Fix:** `(await callLoad()) as unknown as PageData` (runtime shape is identical; same cast idiom as work/page.test.ts). Imported `PageData` from `./$types`.
- **Files modified:** `src/routes/page.test.ts`.
- **Commit:** 70156ca.

## Deferred Issues

Logged to `.planning/phases/04-responsive-accessibility/deferred-items.md`:
- **Nested `<main>` at production runtime:** about/press/contact `+page.svelte` render their own root `<main>`; with the new layout `<main id="main">` they produce nested mains (axe `landmark-unique` in a real browser). Out of this plan's two-file source scope and would break committed Phase 3 page tests — recommend a follow-up (or Plan 04-05 manual audit) converts those page-root `<main>` to `<div>`. The per-route axe tests here never co-mount layout+page, so they stay green.
- **Parallel-agent `pnpm check` errors** seen mid-execution in Footer/VideoCard/watch test files (Plans 04-02/04-04) — resolved by the shared `.d.ts` fix above.

## Authentication Gates

None.

## Known Stubs

None.

## Self-Check: PASSED

- Files exist: `src/routes/layout.test.ts`, `src/routes/+layout.svelte`, `src/lib/components/CarouselRow.svelte`, `04-03-SUMMARY.md` — all FOUND.
- Commits exist: `8ceb723` (Task 1), `70156ca` (Task 2) — both FOUND.
