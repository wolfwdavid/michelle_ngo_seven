---
phase: 03-watch-pages
plan: 02
subsystem: editorial-pages
tags: [svelte5, tailwind4, ui-restyle, title-band, about, press, contact]
dependency_graph:
  requires:
    - "_four fork About/Press/Contact pages + their page.test.ts (Phase 1)"
    - "ContactBlock.svelte (shared contact single source of truth)"
  provides:
    - "src/lib/components/PageTitleBand.svelte — shared cinematic title band (uppercase h1 + generous dark py + subtle neutral accent rule, no imagery, no new tokens)"
    - "About/Press/Contact restyled to read as one product under the band"
  affects:
    - "Any future page that wants the cinematic title-band treatment can import PageTitleBand"
tech_stack:
  added: []
  patterns:
    - "Shared presentational Svelte 5 component with a single $props() string — title-only band, page owns its own reading column below"
    - "Test parity: each restyled route gains an additive band assertion (header h1 + single accent rule) without weakening any inherited assertion"
key_files:
  created:
    - src/lib/components/PageTitleBand.svelte
    - src/lib/components/PageTitleBand.test.ts
  modified:
    - src/routes/about/+page.svelte
    - src/routes/about/page.test.ts
    - src/routes/contact/+page.svelte
    - src/routes/contact/page.test.ts
    - src/routes/press/+page.svelte
    - src/routes/press/page.test.ts
decisions:
  - "Accent rule kept neutral bg-white/20 (UI default), NOT per-page tinted — reads as consistent chrome, not a category signal"
  - "PageTitleBand is title-only; each page keeps its own <main> reading column (About/Contact max-w-2xl, Press max-w-3xl) so max-w assertions and the narrow-body contract (D-07) hold unchanged"
metrics:
  duration_min: 7
  completed: 2026-06-14
---

# Phase 3 Plan 02: Cinematic Title Bands Summary

Extracted a shared `PageTitleBand.svelte` (uppercase h1 over generous dark `py-12 md:py-16` space + a subtle neutral `w-12 h-0.5 bg-white/20` accent rule, no imagery, no new tokens) and restyled `/about`, `/press`, and `/contact` to open with it — unifying the fork's three editorial pages into `_seven`'s cinematic system while preserving every content, link, JSON-LD, and no-form contract.

## What Was Built

- **`PageTitleBand.svelte`** — a presentational Svelte 5 component taking a single `title` string. Renders `<header class="py-12 md:py-16"><h1 class="text-3xl md:text-4xl font-bold uppercase tracking-wider">{title}</h1><div class="mt-4 w-12 h-0.5 bg-white/20"></div></header>`. No new color/type/font token introduced (UI-12).
- **`PageTitleBand.test.ts`** — locks the h1 text, the display-title type tokens, exactly one accent rule, and the `<header>` wrapper py.
- **About** — header swapped to `<PageTitleBand title="About" />`. Verbatim first-person bio (D-10), Person JSON-LD `<svelte:head>` block, `<ContactBlock />`, and the `max-w-2xl` reading column all unchanged.
- **Contact** — header swapped to `<PageTitleBand title="Contact" />`. Info-only `<ContactBlock />`, no `<form>` (D-09), `max-w-2xl` column unchanged.
- **Press** — header swapped to `<PageTitleBand title="Press" />`. The 13 network-grouped credit sections in prestige order, `/watch/[id]` links with `data-sveltekit-preload-data="hover"`, `space-y-12 md:space-y-16` rhythm, `eslint-disable svelte/no-navigation-without-resolve` header, and `max-w-3xl` column all unchanged.
- Each restyled route's `page.test.ts` gained one additive band assertion (`header h1` text + exactly one accent rule). No inherited assertion was weakened.
- Stale `_four` Phase-6 decision comments on all three pages were rewritten to reference `_seven` Phase 3 (D-05/D-06) while keeping the still-in-force inherited decisions.

## Verification

- `vitest run` scoped to all four plan files: **21/21 pass** (PageTitleBand 4, about 5, press 7, contact 5).
- Acceptance greps confirmed: PageTitleBand contains `py-12 md:py-16` + `w-12 h-0.5 bg-white/20`; About contains `PageTitleBand title="About"` + `max-w-2xl` + `Music Box Films` + `application/ld+json`; Contact contains `PageTitleBand title="Contact"` + `ContactBlock` with no `<form>` element (only a comment mentions the word); Press contains `PageTitleBand title="Press"` + `max-w-3xl` + `data.groups` + `data-sveltekit-preload-data="hover"` + `${base}/watch/${video.id}` + the eslint-disable header.

## Deviations from Plan

None — plan executed as written.

## Concurrency Note (not a deviation)

This plan executed as a parallel agent in a shared working tree alongside plan 03-01 (Work category-chip filter). At verification time the unscoped `pnpm test` / `pnpm check` surfaced 5 test failures and 4 type errors, all isolated to `src/routes/work/page.test.ts` and the uncommitted `CategoryChips.*` files owned by the in-flight 03-01 agent — out of this plan's scope (SCOPE BOUNDARY). Verification for 03-02 was therefore run scoped to this plan's four files, all green. The orchestrator runs the full hook/check pass once after all parallel agents complete.

## Self-Check: PASSED

- FOUND: src/lib/components/PageTitleBand.svelte
- FOUND: src/lib/components/PageTitleBand.test.ts
- FOUND: src/routes/about/+page.svelte (PageTitleBand)
- FOUND: src/routes/contact/+page.svelte (PageTitleBand)
- FOUND: src/routes/press/+page.svelte (PageTitleBand)
- FOUND commit cc4367d (Task 1)
- FOUND commit 9d41598 (Task 2)
