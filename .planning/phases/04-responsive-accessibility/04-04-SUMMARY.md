---
phase: 04-responsive-accessibility
plan: 04
subsystem: ui
tags: [svelte5, sveltekit, preconnect, dns-prefetch, resource-hints, vimeo, youtube, vitest-axe, lcp]

# Dependency graph
requires:
  - phase: 03-watch-and-pages
    provides: "the /watch/[id] page with a source-agnostic lazy iframe (CONT-03, D-33)"
  - phase: 04-responsive-accessibility (plan 01)
    provides: "vitest-axe wiring + ui-project setup file (toHaveNoViolations matcher)"
provides:
  - "preconnect (+crossorigin) + dns-prefetch resource hints for the two confirmed embed origins on the watch head (D-10)"
  - "regression test locking the hints + preserved loading=lazy iframe + 0 axe structural violations on /watch"
  - "src/vitest-axe.d.ts: type augmentation so svelte-check sees toHaveNoViolations (shared infra fix for all wave-2 axe tests)"
affects: [04-05-manual-audit, deploy, lcp-performance]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Static resource hints in <svelte:head> for third-party embed origins (preconnect+crossorigin paired with dns-prefetch fallback)"
    - "axe assertions on iframe-bearing routes must pass { iframes: false } so axe-core doesn't postMessage into the cross-origin embed frame under jsdom"
    - "vitest custom-matcher typing for svelte-check: augment vitest's re-exported Matchers<T = any> in a src/**-included .d.ts (Assertion augmentation does not merge / triggers TS2428)"

key-files:
  created:
    - src/vitest-axe.d.ts
  modified:
    - src/routes/watch/[id]/+page.svelte
    - src/routes/watch/[id]/page.test.ts

key-decisions:
  - "Emit both static hint pairs (Vimeo + YouTube) unconditionally rather than per-video scoping — prerender-safe and the cost of an unused preconnect is negligible (RESEARCH Q3)"
  - "Use crossorigin=\"\" (anonymous) not a bare crossorigin attribute — Svelte types crossorigin as string-or-null, a bare attribute resolves to boolean true and fails pnpm check"
  - "Scope the watch-route axe assertion with { iframes: false } — the real <iframe> otherwise makes axe-core attempt a frame postMessage jsdom can't service"
  - "Put the toHaveNoViolations type augmentation in src/vitest-axe.d.ts (augmenting vitest Matchers<T=any>) because the root vitest-setup-ui.ts is outside svelte-check's include globs"

patterns-established:
  - "Pattern 1: third-party embed connection warm-up via paired preconnect+crossorigin / dns-prefetch links in <svelte:head>"
  - "Pattern 2: axe structural assertions on routes containing iframes use { iframes: false }"

requirements-completed: [QUAL-03]

# Metrics
duration: 17min
completed: 2026-06-15
---

# Phase 4 Plan 04: Watch Embed Resource Hints Summary

**Warmed the /watch player connection with preconnect (+crossorigin) and dns-prefetch hints for player.vimeo.com and www.youtube.com, while preserving the lazy facade-free iframe — and unblocked svelte-check's `toHaveNoViolations` typing across the wave.**

## Performance

- **Duration:** 17 min
- **Started:** 2026-06-14T23:54:39Z
- **Completed:** 2026-06-15T00:12:03Z
- **Tasks:** 1 (TDD)
- **Files modified:** 3 (1 created, 2 modified)

## Accomplishments
- Added the four D-10 resource-hint links (Vimeo + YouTube preconnect with crossorigin + dns-prefetch fallback) to the watch page `<svelte:head>`, alongside the existing JSON-LD.
- Upheld D-09/D-33: the embed iframe still uses `loading="lazy"` with `src === video.embed` — no click-to-play facade introduced.
- Extended `page.test.ts` with a QUAL-03 block asserting both hint pairs, that ONLY the two confirmed origins are emitted, the preserved lazy iframe, and 0 axe structural violations.
- Created `src/vitest-axe.d.ts` to make svelte-check resolve `toHaveNoViolations` — a shared-infra type fix that turned `pnpm check` green for every wave-2 axe test file.

## Task Commits

1. **Task 1: Add preconnect/dns-prefetch hints; verify lazy iframe preserved (TDD)** - `98d592b` (feat)

_Single squashed commit covering RED (extended test) + GREEN (hints) + the blocking type-infra fix._

## Files Created/Modified
- `src/routes/watch/[id]/+page.svelte` - Appended 4 resource-hint links to `<svelte:head>` (preconnect+crossorigin + dns-prefetch for Vimeo & YouTube); updated decision-comment header with Phase 4 D-09/D-10; iframe untouched.
- `src/routes/watch/[id]/page.test.ts` - Added a QUAL-03 describe block: Vimeo/YouTube hint presence, only-two-origins guard, preserved lazy iframe, axe structural assertion (`{ iframes: false }`); imports `axe` from vitest-axe.
- `src/vitest-axe.d.ts` - Type augmentation of vitest's `Matchers<T = any>` so svelte-check surfaces `toHaveNoViolations` (root setup file is outside the check include globs).

## Decisions Made
- Both static hint pairs emitted unconditionally (no per-source scoping) — simplest prerender-safe form.
- `crossorigin=""` rather than a bare `crossorigin` to satisfy Svelte's attribute typing while keeping anonymous mode.
- Watch-route axe scoped with `{ iframes: false }` to avoid axe-core's cross-frame postMessage under jsdom.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] `crossorigin` typed as boolean broke `pnpm check`**
- **Found during:** Task 1 (GREEN — pnpm check)
- **Issue:** A bare `crossorigin` attribute in Svelte resolves to `true`, but the attribute is typed `"" | "anonymous" | "use-credentials" | null` → TS error on both preconnect links.
- **Fix:** Changed to `crossorigin=""` (anonymous mode — semantically identical for these origins). Still matches the plan's `crossorigin` grep and the test's `hasAttribute('crossorigin')` assertion.
- **Files modified:** src/routes/watch/[id]/+page.svelte
- **Verification:** `pnpm check` 0 errors; grep acceptance criteria pass.
- **Committed in:** 98d592b

**2. [Rule 3 - Blocking] `toHaveNoViolations` not visible to svelte-check**
- **Found during:** Task 1 (GREEN — pnpm check)
- **Issue:** The vitest-axe matcher augmentation lived only in the repo-root `vitest-setup-ui.ts`, which is OUTSIDE svelte-check's include globs (`.svelte-kit/tsconfig.json` only includes `src/**`, `test/**`, `tests/**`, `vite.config.ts`). svelte-check reported "Property 'toHaveNoViolations' does not exist on type 'Assertion<AxeResults>'" for this plan's test AND every sibling wave-2 axe test. (RESEARCH §Pitfall 5.)
- **Fix:** Added `src/vitest-axe.d.ts` augmenting vitest's re-exported `Matchers<T = any>` (NOT `Assertion`, which fails to merge and triggers TS2428). The matcher flows into every `expect(...).toHaveNoViolations()` chain via `Assertion<T> extends Matchers<T>`.
- **Files modified:** src/vitest-axe.d.ts (created)
- **Verification:** `pnpm check` 475 files, 0 errors, 0 warnings.
- **Committed in:** 98d592b

**3. [Rule 1 - Bug] axe crashed on the watch route's iframe**
- **Found during:** Task 1 (RED)
- **Issue:** `axe(host)` on the watch page threw "Respondable target must be a frame in the current window" — axe-core tried to postMessage into the embed `<iframe>`, which jsdom cannot service.
- **Fix:** Passed `{ iframes: false }` so axe scans only the host document's structure, not inside the cross-origin embed.
- **Files modified:** src/routes/watch/[id]/page.test.ts
- **Verification:** axe assertion passes (21/21 watch tests green).
- **Committed in:** 98d592b

---

**Total deviations:** 3 auto-fixed (2 blocking, 1 bug)
**Impact on plan:** All three were required to land the plan's own acceptance criteria (`pnpm check` green) and the axe regression guard. The `src/vitest-axe.d.ts` fix additionally unblocked sibling wave-2 plans' axe tests — a positive cross-cutting effect, not scope creep.

## Issues Encountered
- This plan ran as a parallel wave-2 executor; sibling agents were actively modifying shared files (`vitest-setup-ui.ts`-adjacent type wiring, `+layout.svelte`, several `*.test.ts`). The `src/vitest-axe.d.ts` content briefly oscillated between an `Assertion`-based draft and the working `Matchers<T = any>` form under contention; the converged file (committed) uses the `Matchers<T = any>` augmentation, which is the empirically-verified working version (`pnpm check` 0 errors). Only this plan's three files were staged/committed; sibling-owned modifications were left for their own agents/the orchestrator merge.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- QUAL-03 embed/LCP wiring complete: hints present, lazy preserved, regression-tested.
- Real LCP measurement remains deferred to the manual audit (Plan 04-05) per the plan's BINDING note — NOT claimed here.
- `pnpm test src/routes/watch` (21/21) and `pnpm check` (0 errors) both green at commit time.

---
*Phase: 04-responsive-accessibility*
*Completed: 2026-06-15*

## Self-Check: PASSED

- FOUND: src/routes/watch/[id]/+page.svelte
- FOUND: src/routes/watch/[id]/page.test.ts
- FOUND: src/vitest-axe.d.ts
- FOUND: .planning/phases/04-responsive-accessibility/04-04-SUMMARY.md
- FOUND: commit 98d592b
