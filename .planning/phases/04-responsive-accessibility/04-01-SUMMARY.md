---
phase: 04-responsive-accessibility
plan: 01
subsystem: testing
tags: [vitest-axe, axe-core, accessibility, a11y, audit, vitest, jsdom]

# Dependency graph
requires:
  - phase: 02-carousel-home
    provides: "ui Vitest project + vitest-setup-ui.ts (IntersectionObserver stub), CarouselRow arrow buttons + edge fades to audit"
  - phase: 03-watch-pages
    provides: "the 8 routes the responsive walk + axe assertions will cover"
provides:
  - "vitest-axe installed (pnpm) with toHaveNoViolations matcher registered in the ui project"
  - "TS module augmentation so pnpm check sees the matcher (declare module 'vitest')"
  - "04-A11Y-AUDIT.md scaffolded manual checklist (contrast, responsive, keyboard, exceptions)"
affects: [04-02-contrast-tokens, 04-03-keyboard-carousels, 04-04-responsive-reflow, 04-05-audit-signoff]

# Tech tracking
tech-stack:
  added: [vitest-axe@1.0.0-pre.5 (bundles axe-core ^4.10.2)]
  patterns:
    - "Wave-0-first: stand up the test mechanism (axe) + manual deliverable (audit doc) before any fix lands"
    - "Two-mechanism a11y split: axe proves STRUCTURE only; contrast proven by computed table, never axe (jsdom returns incomplete)"

key-files:
  created:
    - .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md
  modified:
    - vitest-setup-ui.ts
    - package.json
    - pnpm-lock.yaml

key-decisions:
  - "Registered axe matcher in the EXISTING vitest-setup-ui.ts (single ui-project registration point) — IO stub preserved"
  - "Augmented the 'vitest' module Assertion interface (globals:false project imports from 'vitest') so pnpm check stays green"
  - "Contrast ratio cells left ⬜ — Plan 04-05 computes canonical numbers; no estimate shipped as audited value"

patterns-established:
  - "axe = structure only; contrast = computed table + --color-muted token; reflow/LCP = manual walk"

requirements-completed: [QUAL-01, QUAL-02, QUAL-03]

# Metrics
duration: 5min
completed: 2026-06-14
---

# Phase 4 Plan 01: Test Infra + A11y Audit Scaffold Summary

**vitest-axe wired into the ui Vitest project (matcher + TS augmentation, pnpm check & 208 tests green) plus a scaffolded 04-A11Y-AUDIT.md manual checklist (contrast / responsive / keyboard / exceptions).**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-06-14T23:48:00Z
- **Completed:** 2026-06-14T23:51:11Z
- **Tasks:** 2
- **Files modified:** 4 (3 code/config, 1 doc created)

## Accomplishments
- Installed `vitest-axe@1.0.0-pre.5` via pnpm (verified `pre` dist-tag still current; bundles axe-core ^4.10.2 — no second axe-core pin).
- Registered `toHaveNoViolations` via `import 'vitest-axe/extend-expect'` appended to the existing `vitest-setup-ui.ts`, IntersectionObserver stub preserved intact.
- Added `declare module 'vitest'` augmentation (extending `AxeMatchers` from `vitest-axe/matchers`) so `pnpm check` (svelte-check) sees the matcher — green tests / green check.
- Scaffolded `04-A11Y-AUDIT.md` as a first-class deliverable with the four required sections, all result cells left unfilled (⬜), `status: scaffolded`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Install vitest-axe + register matcher in ui setup** - `aff6df2` (chore)
2. **Task 2: Scaffold 04-A11Y-AUDIT.md manual checklist** - `d479333` (docs)

## Files Created/Modified
- `package.json` - added `vitest-axe` devDependency (pinned `1.0.0-pre.5`)
- `pnpm-lock.yaml` - locked vitest-axe + transitive axe-core
- `vitest-setup-ui.ts` - appended `vitest-axe/extend-expect` import + `declare module 'vitest'` augmentation (IO stub untouched)
- `.planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md` - new manual audit checklist: Contrast Ratio Table, Responsive Width Walk (8 routes × 375/768/1280), Keyboard Walk, Documented Exceptions (D-02), two-mechanism split note, `status: scaffolded`

## Decisions Made
- Used the exact `AxeMatchers`-based augmentation form from the plan; `vitest-axe/matchers` does export `AxeMatchers`, so no fallback was needed. Typed `Assertion<T = unknown>` (instead of `any`) and `pnpm check` stayed at 0 errors.
- Left every contrast ratio cell `⬜` with parenthetical "expected" hints only — the audited numbers are Plan 04-05's job (canonical node script).

## Deviations from Plan
None - plan executed exactly as written. (No source component file was modified — infra-only, as required.)

## Issues Encountered
None. `pnpm view` confirmed `pre: 1.0.0-pre.5` still current; install, check, and test all succeeded first try.

## Known Stubs
None. The `⬜ pending` cells in 04-A11Y-AUDIT.md are intentional scaffold placeholders (a first-class deliverable per VALIDATION §Wave 0), explicitly to be filled by Plans 04-02 through 04-05 — not data stubs blocking this plan's goal.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `toHaveNoViolations` is now available to every ui-project `*.test.ts` — Wave 1 fix plans (04-02..04-04) can add axe structural assertions immediately.
- `04-A11Y-AUDIT.md` is ready for Plan 04-05 to compute contrast ratios and flip `status: scaffolded → signed-off`.
- No blockers.

## Self-Check: PASSED

All claimed files exist (vitest-setup-ui.ts, package.json, pnpm-lock.yaml, 04-A11Y-AUDIT.md, 04-01-SUMMARY.md) and both task commits (aff6df2, d479333) are present in history.

---
*Phase: 04-responsive-accessibility*
*Completed: 2026-06-14*
