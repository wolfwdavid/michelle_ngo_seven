# Phase 02 — Deferred Items

Out-of-scope discoveries logged during plan execution. Not fixed by the
discovering plan (file-ownership / scope boundary). Tracked for the owning plan
or phase verifier.

## From 02-02 (loader-grouping)

### `pnpm check` blocked by reserved-prefix test filename `src/routes/+page.test.ts`

- **Discovered during:** 02-02 Task 1 verification (`pnpm check`).
- **Owner:** Plan 02-01 (author-tests) — that plan creates `src/routes/+page.test.ts`.
- **Symptom:** `svelte-kit sync` aborts in `create_manifest_data` with
  `Files prefixed with + are reserved (saw src/routes/+page.test.ts)` (exit 1),
  before svelte-check runs. Vitest emits the same warning but still runs.
- **Root cause:** SvelteKit reserves the `+` filename prefix for route files
  (`+page`, `+layout`, `+server`, …). A test file named `+page.test.ts` collides
  with that reserved namespace and fails the route scanner.
- **Why deferred (not fixed here):** 02-02 owns only `src/routes/+page.ts`. The
  offending file belongs to 02-01 and was created by a concurrent parallel agent.
  Fixing it (rename to `src/routes/page.test.ts` — matching the existing
  `page.test.ts` convention already in the repo) is 02-01's responsibility.
- **My loader's correctness independently verified:** all 6 loader-contract
  behaviors (PBS pinned at index 0, count-desc/ties-alpha order, no empty rows,
  PBS row = all 18, featured-first, non-featured published-desc) pass against the
  real catalog via a temporary smoke test in the data (node) vitest project, and
  `pnpm test:data` is green. The `pnpm check` failure is in the route-scan step
  on the reserved filename, not in `+page.ts`.
- **Recommended fix (for 02-01 / verifier):** rename `src/routes/+page.test.ts`
  → `src/routes/page.test.ts` (the repo's existing, non-reserved convention; the
  inherited home test already lives at `src/routes/page.test.ts`). Note this also
  means 02-01 must reconcile with the inherited `page.test.ts` (old featured-grid
  contract), which 02-04 replaces when `+page.svelte` is rewritten.
