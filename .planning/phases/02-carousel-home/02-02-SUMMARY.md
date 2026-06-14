---
phase: 02-carousel-home
plan: 02
subsystem: ui
tags: [sveltekit, page-load, data-grouping, carousel, prerender]

# Dependency graph
requires:
  - phase: 01-fork-foundation
    provides: "Zod-validated $lib/data layer (getByCategory, getCategoriesInDisplayOrder, Video, Category)"
  - phase: 02-carousel-home (Plan 02-01)
    provides: "Wave 0 loader contract tests (src/routes/+page.test.ts) — the RED bar this plan turns GREEN"
provides:
  - "Grouped { category, videos }[] home loader (CONT-02): PBS-first, count-desc/ties-alpha, featured-first then published-desc, empty rows dropped"
  - "Exported HomeRow type for the home page component (Plan 02-04) to type its {#each}"
affects: [02-04-home-integration, carousel-home, page-svelte]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Pinned-first ordered grouping: [PBS, ...displayOrder.filter(!=PBS)] then map→sort→filter-empty"
    - "readonly-array spread before .toSorted (getByCategory returns readonly)"
    - "Reuse /watch rail sort idiom (featured-first, then published localeCompare desc) on the home loader"

key-files:
  created: []
  modified:
    - "src/routes/+page.ts"

key-decisions:
  - "Pin PBS American Portrait to index 0 explicitly (UI-02), even though count-desc already ranks it first today — guards against future catalog changes demoting the flagship"
  - "No new data-layer helper — pure composition of existing getCategoriesInDisplayOrder() + getByCategory()"

patterns-established:
  - "Home loader returns { rows: HomeRow[] } (grouped), replacing the inherited { videos } featured-flat shape"

requirements-completed: [CONT-02, HOME-01]

# Metrics
duration: 4min
completed: 2026-06-14
---

# Phase 2 Plan 02: Loader Grouping Summary

**Home loader (`src/routes/+page.ts`) rewritten from a featured-only flat list into a PBS-first, count-desc grouped `{ category, videos }[]` feed — featured-first then published-desc within each row, empty rows dropped — feeding the YouTube-style carousel home (CONT-02 / HOME-01).**

## Performance

- **Duration:** 4 min
- **Started:** 2026-06-14T20:03:57Z
- **Completed:** 2026-06-14T20:08:22Z
- **Tasks:** 1
- **Files modified:** 1

## Accomplishments
- Rewrote `src/routes/+page.ts` to return `{ rows: HomeRow[] }`, grouped by category in PBS-first / count-desc / ties-alpha order.
- Within each row: featured videos sort first, then by published date descending (same idiom as the `/watch/[id]` rail).
- Categories with zero public videos produce no row (empty-row drop).
- Exported the `HomeRow` type so Plan 02-04's `+page.svelte` can type its `{#each}`.
- Loader logic verified against the real catalog: PBS pinned at index 0, all 18 PBS videos present, ordering and within-row sort correct.

## Task Commits

Each task was committed atomically:

1. **Task 1: Rewrite +page.ts to return ordered grouped rows** - `27fc88f` (feat)

**Plan metadata:** (this SUMMARY + STATE/ROADMAP) committed separately as the final docs commit.

_Note: This is a `tdd="true"` task, but the RED test (`src/routes/+page.test.ts`) is owned and authored by Plan 02-01 (Wave 0). This plan supplies the GREEN production code only — a single `feat` commit, no separate `test` commit._

## Files Created/Modified
- `src/routes/+page.ts` - Grouped, ordered home loader returning `{ rows: HomeRow[] }` and the exported `HomeRow` type.

## Decisions Made
- **Pin PBS to index 0 explicitly (UI-02):** `getCategoriesInDisplayOrder()` already ranks PBS first today (18 videos, the most), but the loader still prepends it and filters duplicates so a future catalog edit cannot demote the flagship row.
- **No new data-layer helper:** the loader is pure composition of the existing `getCategoriesInDisplayOrder()` + `getByCategory()`, keeping the data layer untouched.

## Deviations from Plan

None - plan executed exactly as written. The production loader matches 02-RESEARCH.md Pattern 1 / the plan's action block verbatim in shape.

## Issues Encountered

**`pnpm check` blocked by a concurrent plan's reserved test filename (out of scope — deferred, not fixed).**

- The plan's verification calls `pnpm test:data` (PASSED — 35 tests green) and `pnpm check`. `pnpm check` currently fails, but NOT because of this plan's loader: `svelte-kit sync` aborts in `create_manifest_data` with `Files prefixed with + are reserved (saw src/routes/+page.test.ts)`, before svelte-check ever type-checks `+page.ts`.
- Root cause: a concurrent parallel agent executing Plan 02-01 created `src/routes/+page.test.ts`. SvelteKit reserves the `+` filename prefix for route files, so the route scanner rejects it. This is **02-01's file and 02-01's bug** — `src/routes/+page.ts` is the only file 02-02 owns.
- Per the scope boundary, this was NOT fixed here. It is logged in `.planning/phases/02-carousel-home/deferred-items.md` with the recommended fix (rename `src/routes/+page.test.ts` → `src/routes/page.test.ts`, matching the repo's existing non-reserved convention).
- **My loader's correctness was independently verified** out-of-band: a temporary smoke test in the data (node) vitest project exercised the exact `load()` logic against the real catalog and asserted all 6 contract behaviors (PBS pinned at index 0; pinned display order, non-empty; no empty rows; PBS row = all 18; featured-first; non-featured published-desc) — all passed (41 tests green). The smoke test was removed after verification. The `pnpm check` failure is strictly in the reserved-filename route scan, not in `+page.ts`.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- The home loader now provides the grouped, ordered `{ rows }` data that Plan 02-03 (`CarouselRow.svelte`) and Plan 02-04 (`+page.svelte` integration) consume. `HomeRow` is exported for typing.
- **Blocker for the phase verifier (not this plan):** 02-01 must rename `src/routes/+page.test.ts` to a non-reserved name so `pnpm check` / `pnpm build` (route scan) succeed. Until then the full-suite/build gates are red on the reserved filename, independent of this loader. Tracked in `deferred-items.md`.

## Self-Check: PASSED

- FOUND: `src/routes/+page.ts`
- FOUND: `.planning/phases/02-carousel-home/02-02-SUMMARY.md`
- FOUND: commit `27fc88f`

---
*Phase: 02-carousel-home*
*Completed: 2026-06-14*
