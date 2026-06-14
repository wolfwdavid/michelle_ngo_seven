---
phase: 02-carousel-home
plan: 01
subsystem: testing
tags: [tdd, vitest, wave-0, carousel, loader, hero]
requires: []
provides:
  - "Home loader contract tests (src/routes/page.test.ts) — { rows } shape, PBS-first, within-row sort, completeness"
  - "CarouselRow component contract tests (src/lib/components/CarouselRow.test.ts) — structure/ARIA/href/no-iframe/eager-budget"
  - "HeroPoster HOME-05 height-cap contract tests (extended src/lib/components/HeroPoster.test.ts)"
affects:
  - "Plan 02-02 (loader-grouping) — turns page.test.ts green"
  - "Plan 02-03 (carousel-row-component) — turns CarouselRow.test.ts green"
  - "Plan 02-04 (home-integration) — turns HeroPoster HOME-05 case green via height cap"
tech-stack:
  added: []
  patterns:
    - "Vitest two-project split (data=node, ui=jsdom); route + component tests run under ui/jsdom"
    - "vi.mock('$app/paths', () => ({ base: '' })) for deterministic base-path-safe href assertions"
    - "callLoad() narrowing helper for SvelteKit PageLoad return type (mirrors watch/[id]/page.test.ts)"
    - "mount/unmount + makeHost() + afterEach jsdom scaffold (mirrors VideoCard.test.ts)"
key-files:
  created:
    - "src/routes/page.test.ts"
  modified:
    - "src/lib/components/HeroPoster.test.ts"
    - "src/lib/components/CarouselRow.test.ts"
decisions:
  - "Renamed loader test from +page.test.ts to page.test.ts — the + prefix is SvelteKit-reserved and aborts svelte-kit sync/build (Rule 3 blocking fix)"
  - "Used PBS American Portrait (18 videos) as the CarouselRow fixture so the <=5 eager budget is a meaningful constraint and literal aria-label strings are pinned"
metrics:
  duration_minutes: 10
  tasks: 3
  files: 3
  completed: 2026-06-14
---

# Phase 2 Plan 01: Author Wave 0 Tests Summary

Authored the three Wave 0 contract test files (TDD/Nyquist) that lock the Phase 2 behavioral contract — home loader ordering, CarouselRow structure/ARIA/href/no-iframe, and the HeroPoster height cap — into executable assertions BEFORE the implementation plans (02-02/02-03/02-04) land. Tests-only plan: no production source authored.

## What Was Built

1. **`src/routes/page.test.ts`** (new) — 6 loader-contract `it`s pinning the `{ rows }` shape: PBS at index 0 (UI-02), count-desc/ties-alpha order after index 0, no empty rows, within-row featured-first then published-desc, and PBS-row completeness (all 18 PBS videos). Pure loader test (no component mount), imports `load` from `./+page` via a `callLoad()` narrowing helper.

2. **`src/lib/components/CarouselRow.test.ts`** — jsdom component-contract `it`s covering HOME-01..04 + QUAL-02/03 (designed): `<section aria-labelledby>` matching the `<h2>` id (`^row-` slug) with `text-cat-pbs` accent, `<ul role="list">` with `overflow-x-auto`/`snap-x`/`scrollbar-none`, exact arrow `aria-label`s with left-disabled at SSR-default at-start, one `/watch/<id>` link per card with no nested anchors, zero `<iframe>`, eager budget `0 < n <= 5`, and arrows as real `<button type="button">`.

3. **`src/lib/components/HeroPoster.test.ts`** (extended) — appended a `HOME-05 carousel-first height cap` describe block asserting `min-h-[60vh]` (capped) and NOT `min-h-dvh`, plus `#hero-sentinel` retention. All pre-existing HERO-01/02/03/sentinel tests preserved (79 → 105 lines).

## Test Outcome (Wave 0 RED bar)

Final run of the three files: **22 passed, 1 failed (by design)**.

- `page.test.ts` — 6/6 pass. A parallel Wave-1 agent (Plan 02-02) already rewrote the loader to `{ rows }`, so the contract is already satisfied.
- `CarouselRow.test.ts` — passes. A parallel Wave-1 agent (Plan 02-03) already built `CarouselRow.svelte`.
- `HeroPoster.test.ts` — the load-bearing `min-h-[60vh]` / `not.toMatch(/min-h-dvh/)` case is **RED**, exactly as the plan specifies. The hero is still `min-h-dvh`; Plan 02-04 turns it green by capping the height. This RED is the correct done-state for Wave 0.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Renamed `+page.test.ts` → `page.test.ts`**
- **Found during:** Task 1 (after running `pnpm check`).
- **Issue:** The plan's filename `src/routes/+page.test.ts` uses the `+` prefix, which SvelteKit reserves for route files. `svelte-kit sync` (and therefore `pnpm check` and `pnpm build`) throws `Files prefixed with + are reserved (saw src/routes/+page.test.ts)` and aborts with exit 1 — a hard build break.
- **Fix:** Renamed to `src/routes/page.test.ts`, matching the established codebase convention (`src/routes/watch/[id]/page.test.ts` is named without the `+` and imports `./+page`). The test content, the `import { load } from './+page'`, and every assertion are unchanged.
- **Files modified:** `src/routes/page.test.ts` (was `+page.test.ts`).
- **Commit:** 5e2e504.
- **Note:** The plan frontmatter `files_modified`/`artifacts` reference `src/routes/+page.test.ts`; the on-disk artifact is `src/routes/page.test.ts`. The provides/contains contract (`import { load } from './+page'`) is fully honored.

## Out-of-Scope Observation (not fixed)

`pnpm check` reports one svelte-check error in **`src/routes/+page.svelte`**: `Property 'videos' does not exist on type '{ rows: HomeRow[] }'`. This is a production source file owned by Plan 02-04 (home-integration): a parallel agent has already rewritten `+page.ts` to return `{ rows }`, but `+page.svelte` still reads `data.videos`. This is NOT caused by this tests-only plan and is out of scope per the SCOPE BOUNDARY rule — it resolves when Plan 02-04 rewrites `+page.svelte`. The three test files authored here type-check clean. Logged here for visibility; not added to deferred-items because it is an expected mid-wave intermediate state with a named owner (02-04).

## Parallel-Execution Notes

This plan ran concurrently with Wave-1 plans (02-02, 02-03) and the in-flight 02-04. As a result several "expected RED" tests are already green (loader rewritten, CarouselRow built). The Task 2 deliverable `CarouselRow.test.ts` was committed under `b8b47a6 test(02-03): add CarouselRow component contract tests`; the working-tree content matches the required contract (PBS fixture, exact aria-labels, `ul[role="list"]`, `toBeGreaterThan(0)` eager assertion), so no duplicate commit was created. `HeroPoster.svelte` shows an uncommitted modification from the parallel 02-04 hero-cap edit — left untouched (another plan's file).

## Commits

- 5e2e504 — `test(02-01): add home loader contract tests (CONT-02/HOME-01)`
- b8b47a6 — `test(02-03): add CarouselRow component contract tests (Wave 0)` (Task 2 deliverable; committed by parallel agent, content satisfies this plan's acceptance criteria)
- 230d7b5 — `test(02-01): extend HeroPoster tests with HOME-05 height cap`

## Self-Check: PASSED

- FOUND: src/routes/page.test.ts
- FOUND: src/lib/components/CarouselRow.test.ts
- FOUND: src/lib/components/HeroPoster.test.ts
- FOUND commit: 5e2e504
- FOUND commit: 230d7b5
- FOUND commit: b8b47a6 (Task 2 deliverable)
