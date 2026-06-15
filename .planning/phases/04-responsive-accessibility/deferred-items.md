# Phase 04 — Deferred / Out-of-Scope Items

Discoveries logged during execution that are outside the current plan's scope.

## From Plan 04-03 (skip-link-keyboard-structural)

### 1. Nested `<main>` at production runtime (cross-plan structural concern)
- **Found during:** Task 1 (adding `<main id="main">` to `+layout.svelte`).
- **Issue:** `src/routes/about/+page.svelte`, `press/+page.svelte`, and `contact/+page.svelte`
  render their own `<main class="...">` as the page-root container. With the new layout
  `<main id="main">` wrapping `{@render children()}`, those routes produce **nested `<main>`**
  at runtime — an axe `landmark-unique` / duplicate-main violation in a real browser.
- **Why not fixed here:** Plan 04-03 is scoped to exactly two source files
  (`+layout.svelte`, `CarouselRow.svelte`) and explicitly does not edit page sources.
  Converting those page `<main>` tags to `<div>`/`<section>` would also break the committed
  `main?.className` assertions in `about/press/contact/page.test.ts` (Phase 3 tests).
  The per-route axe tests in this plan never co-mount layout + page, so they stay green.
- **Recommendation:** A follow-up (or the Plan 04-05 manual audit) should convert the
  page-root `<main>` in about/press/contact to a non-landmark wrapper (e.g. `<div>`) and
  update those page tests, leaving the single `<main id="main">` in the layout as the only
  main landmark.

### 2. `pnpm check` errors in parallel-agent-owned test files
- **Found during:** Task 1 verification (`pnpm check`).
- **Issue:** 3 type errors `Property 'toHaveNoViolations' does not exist on type
  'Assertion<AxeResults>'` in `Footer.test.ts`, `VideoCard.test.ts` (Plan 04-02) and
  `watch/[id]/page.test.ts` (Plan 04-04) — files owned by other in-flight parallel plans.
- **Why not fixed here:** Out of scope (other plans' files). Not caused by 04-03 changes —
  `+layout.svelte` and `CarouselRow.svelte` type-check clean. The orchestrator validates
  the full suite once after all parallel agents complete.
