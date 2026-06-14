---
phase: 02-carousel-home
plan: 04
type: execute
wave: 2
depends_on: ["02-02", "02-03"]
files_modified:
  - src/routes/+page.svelte
autonomous: true
requirements: [HOME-01, HOME-02, HOME-03, HOME-04, HOME-05, CONT-02]
must_haves:
  truths:
    - "The home page renders HeroPoster (capped) above a stack of one CarouselRow per non-empty category"
    - "Rows render in loader order (PBS first), each fed its grouped videos"
    - "Only the first (PBS) row receives eager (above-the-fold LCP); all others lazy"
    - "The page prerenders to static HTML and the full build is green"
  artifacts:
    - path: "src/routes/+page.svelte"
      provides: "Carousel-first home composition (HeroPoster + {#each rows} CarouselRow)"
      contains: "CarouselRow"
  key_links:
    - from: "src/routes/+page.svelte"
      to: "data.rows from +page.ts"
      via: "{#each data.rows}"
      pattern: "#each data.rows"
    - from: "src/routes/+page.svelte"
      to: "CarouselRow component"
      via: "render per row"
      pattern: "<CarouselRow"
---

<objective>
Rewrite `src/routes/+page.svelte` from the inherited "HeroPoster + 8-card featured grid + View All Work" into the carousel-first composition: `<HeroPoster />` (now capped) followed by an `{#each data.rows}` of `<CarouselRow>`, with `eager` only on the first (PBS) row. Then run the phase build/prerender gate. This wires the Plan 02 loader to the Plan 03 component and completes HOME-01..05 + CONT-02 end-to-end.

Purpose: Integration — the only plan that depends on both the loader and the component, producing the runnable carousel home.
Output: rewritten `src/routes/+page.svelte`; green `pnpm test` + `pnpm build` + `pnpm test:prerender`.
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/02-carousel-home/02-UI-SPEC.md
@.planning/phases/02-carousel-home/02-RESEARCH.md
@.planning/phases/02-carousel-home/02-VALIDATION.md

<interfaces>
<!-- Plan 02 loader output (src/routes/+page.ts) -->
```typescript
export type HomeRow = { category: Category; videos: Video[] };
export const load: PageLoad = () => ({ rows: HomeRow[] });   // PBS-first, grouped, empty-dropped
```
<!-- Plan 03 component (src/lib/components/CarouselRow.svelte) -->
```svelte
type Props = { category: Category; videos: Video[]; eager?: boolean };
```
<!-- HeroPoster takes no props; renders its own hero + sentinel. -->
</interfaces>

@src/routes/+page.svelte
@src/routes/+page.ts
@src/lib/components/CarouselRow.svelte
@src/lib/components/HeroPoster.svelte
</context>

<tasks>

<task type="auto">
  <name>Task 1: Rewrite +page.svelte to compose HeroPoster + CarouselRow stack</name>
  <files>src/routes/+page.svelte</files>
  <read_first>
    - src/routes/+page.svelte (current hero+grid composition being replaced; keep the `<svelte:head>` title/description)
    - src/routes/+page.ts (the `{ rows }` / `HomeRow` shape this consumes — read AFTER Plan 02 landed it)
    - src/lib/components/CarouselRow.svelte (the `{ category, videos, eager? }` props — read AFTER Plan 03 landed it)
    - .planning/phases/02-carousel-home/02-RESEARCH.md Pattern 2 (the exact page composition) + 02-UI-SPEC.md §Page Anatomy & Layout (container `mx-auto max-w-7xl px-4 sm:px-6 lg:px-8`, hero then rows, py-12 md:py-16)
  </read_first>
  <action>
    Replace the entire body of `src/routes/+page.svelte` with the carousel-first composition from 02-RESEARCH.md Pattern 2:
    ```svelte
    <script lang="ts">
      import type { PageData } from './$types';
      import HeroPoster from '$lib/components/HeroPoster.svelte';
      import CarouselRow from '$lib/components/CarouselRow.svelte';
      let { data }: { data: PageData } = $props();
    </script>

    <svelte:head>
      <title>Michelle Ngo</title>
      <meta
        name="description"
        content="Filmmaker and producer Michelle Ngo. PBS American Portrait, HBO Max, HBO, Hulu, U2 Sphere broadcast credits. Watch the reel."
      />
    </svelte:head>

    <HeroPoster />

    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      {#each data.rows as row, i (row.category)}
        <CarouselRow category={row.category} videos={row.videos} eager={i === 0} />
      {/each}
    </div>
    ```
    Key points: `eager={i === 0}` flags ONLY the first (PBS) row — CarouselRow internally narrows that to its first ≤5 cards (UI-07/QUAL-03). Remove the old featured grid `<ul>`, the per-card `VideoCard`, and the "View All Work →" link (that overflow path is a Phase 3 /work concern, not the carousel home). Keep the `<svelte:head>` title + description verbatim. Drop the now-unused `base`/`VideoCard` imports and the `/* eslint-disable svelte/no-navigation-without-resolve */` (no raw anchors remain in this file → the disable comment would itself become an unused-directive lint error; remove it).
  </action>
  <verify>
    <automated>pnpm test && pnpm check && pnpm lint</automated>
  </verify>
  <acceptance_criteria>
    - `grep -q "#each data.rows as row" src/routes/+page.svelte`.
    - `grep -q "<CarouselRow" src/routes/+page.svelte` and `grep -q "eager={i === 0}" src/routes/+page.svelte`.
    - `grep -q "<HeroPoster />" src/routes/+page.svelte`.
    - `! grep -q "View All Work" src/routes/+page.svelte` (old overflow link removed).
    - `! grep -q "VideoCard" src/routes/+page.svelte` (grid removed; cards live inside CarouselRow now).
    - `grep -q "max-w-7xl" src/routes/+page.svelte` (container gutter retained).
    - `pnpm test` exits 0, `pnpm check` exits 0, `pnpm lint` exits 0 (no unused-directive / unused-import errors).
  </acceptance_criteria>
  <done>+page.svelte composes HeroPoster + a stack of CarouselRow from data.rows with PBS eager; test/check/lint all green.</done>
</task>

<task type="auto">
  <name>Task 2: Phase build + prerender gate</name>
  <files>src/routes/+page.svelte</files>
  <read_first>
    - .planning/phases/02-carousel-home/02-VALIDATION.md §Sampling Rate (phase gate: `pnpm test` green + `pnpm build` green + `pnpm test:prerender` green) + §Manual-Only Verifications (live scroll is Phase 4/manual)
    - .planning/phases/02-carousel-home/02-RESEARCH.md Pitfall 1 (SSR/prerender crash from DOM at module scope) + Runtime State Inventory (test-prerender-coverage.mjs does NOT gate on the home file — no script edit needed)
  </read_first>
  <action>
    Run the Phase 2 gate to prove the carousel home prerenders statically with no SSR/DOM crash (Pitfall 1) and the existing prerender-coverage script still passes:
    1. `pnpm build` — adapter-static strict prerender of all routes including `/`. Must complete with no `window is not defined` / prerender abort (CarouselRow's SSR-safe runs validate here for real, beyond jsdom).
    2. `pnpm test:prerender` — the existing `scripts/test-prerender-coverage.mjs` (does not assert on the home file specifically, but must still pass green).
    If `pnpm build` aborts in prerender, the cause is almost certainly DOM access outside `$effect`/handlers in CarouselRow (Pitfall 1) — fix there is Plan 03's responsibility; flag it back rather than band-aiding in +page.svelte. This task makes no code change unless the build surfaces a home-page-specific prerender issue; it is the phase verification gate.
  </action>
  <verify>
    <automated>pnpm build && pnpm test:prerender</automated>
  </verify>
  <acceptance_criteria>
    - `pnpm build` exits 0 (static prerender of `/` succeeds; no `window is not defined`).
    - `pnpm test:prerender` exits 0.
    - The prerendered home output `build/index.html` exists and contains the PBS heading text "PBS American Portrait" (`grep -q "PBS American Portrait" build/index.html`) — proving the rows server-rendered.
    - The prerendered home contains zero `<iframe` (`! grep -q "<iframe" build/index.html` for the home file) — QUAL-03 designed contract holds in static output.
  </acceptance_criteria>
  <done>`pnpm build` + `pnpm test:prerender` both exit 0; home prerenders with PBS row heading and no iframes in static HTML.</done>
</task>

</tasks>

<verification>
- `pnpm test` exits 0 (loader + all component tests green).
- `pnpm check` exits 0, `pnpm lint` exits 0.
- `pnpm build` exits 0 (static prerender of the carousel home).
- `pnpm test:prerender` exits 0.
- Manual (Phase 4 / UAT, per VALIDATION.md): live horizontal scroll, arrow paging, edge-fade updates, snap, reduced-motion — NOT gated here (jsdom has no layout); noted as manual.
</verification>

<success_criteria>
- The home page is the carousel-first composition: capped HeroPoster + one CarouselRow per non-empty category in PBS-first order, PBS row eager.
- Full phase gate green: `pnpm test` + `pnpm build` + `pnpm test:prerender`.
- HOME-01..05 and CONT-02 are satisfied end-to-end (rows grouped from the loader, scrollable rows with arrows/fades, cards with thumb/title/tag linking to /watch/[id], hero intro above).
</success_criteria>

<output>
After completion, create `.planning/phases/02-carousel-home/02-04-SUMMARY.md`
</output>
