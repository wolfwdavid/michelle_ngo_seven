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
- **Status (observed during 02-03):** resolved — the reserved-prefix file is gone;
  the loader test now lives at `src/routes/page.test.ts` and `svelte-kit sync`
  completes. `pnpm check` proceeds past the route scan.

## From 02-03 (carousel-row-component)

### `pnpm check` reports `Property 'videos' does not exist` in `src/routes/+page.svelte`

- **Discovered during:** 02-03 final verification (`pnpm check`).
- **Owner:** Plan 02-04 (home-integration) — that plan rewrites `src/routes/+page.svelte`
  and `src/routes/+page.ts` to render `<HeroPoster />` + an `{#each data.rows}` of
  `<CarouselRow>`.
- **Symptom:** `svelte-check` emits 1 error:
  `src/routes/+page.svelte 37:17 "Property 'videos' does not exist on type '{ rows: HomeRow[]; }'."`
- **Root cause:** The loader (`+page.ts`, owned by 02-02) now returns `{ rows: HomeRow[] }`,
  but `+page.svelte` (owned by 02-04) is still the inherited `_four` featured-grid page
  that reads `data.videos`. The mismatch is expected until 02-04 rewrites `+page.svelte`.
- **Why deferred (not fixed here):** 02-03 owns ONLY the three component files
  (`CarouselRow.svelte`, `VideoCard.svelte`, `HeroPoster.svelte`). `+page.svelte`/`+page.ts`
  are explicitly out of 02-03's file ownership (plan §File ownership).
- **My components independently verified:** `pnpm exec svelte-check` reports ZERO errors
  in `CarouselRow.svelte`, `VideoCard.svelte`, `HeroPoster.svelte`, and their tests;
  `pnpm exec eslint` on all five files exits 0; `pnpm test` is green (185/185).
- **Recommended fix (for 02-04 / verifier):** rewrite `src/routes/+page.svelte` to consume
  `data.rows` (per 02-RESEARCH Pattern 2) and render `<CarouselRow>` rows. This clears the
  last `pnpm check` error and closes the carousel-home integration.
