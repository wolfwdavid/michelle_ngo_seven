---
phase: 2
slug: carousel-home
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-06-14
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.1.5 — two projects (`data` = node, `ui` = jsdom) |
| **Config file** | `vite.config.ts` (inline `test.projects`); `vitest-setup-ui.ts` is the `ui` setupFile |
| **Quick run command** | `pnpm test:data` |
| **Full suite command** | `pnpm test` (`vitest run --passWithNoTests`, both projects) |
| **Build command** | `pnpm build` (prerender, adapter-static strict) |
| **Prerender coverage** | `pnpm test:prerender` |
| **Estimated runtime** | ~10–30 seconds |

Test idioms (from existing tests): mount components via `import { mount, unmount } from 'svelte'` into a jsdom host (see `VideoCard.test.ts`, `watch/[id]/page.test.ts`); mock `$app/paths` via `vi.mock('$app/paths', () => ({ base: '' }))` and `$app/state` via `vi.hoisted` + `vi.mock`.

---

## Sampling Rate

- **After every task commit:** `pnpm test:data` (loader work) / `pnpm test` (component work)
- **After every plan wave:** `pnpm test` (full) + `pnpm check` (svelte-check) + `pnpm lint`
- **Before `/gsd:verify-work`:** `pnpm test` green + `pnpm build` green + `pnpm test:prerender` green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| W0 | 0 | 0 | (infra) | author tests | `src/routes/+page.test.ts`, `src/lib/components/CarouselRow.test.ts`, extend `HeroPoster.test.ts` | ❌ Wave 0 | ⬜ pending |
| loader | — | — | CONT-02, HOME-01 | unit (data) | `pnpm test:data` → `+page.test.ts` (PBS index 0, count-desc, featured-first+published-desc within row, empty rows dropped) | ❌ W0 | ⬜ pending |
| row | — | — | HOME-01, CONT-02 | component (ui) | `pnpm test` → `CarouselRow.test.ts` (`<section aria-labelledby>` + `<h2>`=category, accent class) | ❌ W0 | ⬜ pending |
| cards | — | — | HOME-03 | component | `CarouselRow.test.ts` (N cards = videos.length; thumbnail+title+tag via VideoCard) | ❌ W0 | ⬜ pending |
| links | — | — | HOME-04 | component | `CarouselRow.test.ts` (`a[href$="/watch/<id>"]` count = videos.length; no nested `<a>`) | ❌ W0 | ⬜ pending |
| arrows | — | — | HOME-02 | component | `CarouselRow.test.ts` (arrow `<button type=button>`, `aria-label` "Scroll {Category} left/right", left disabled at start) | ❌ W0 | ⬜ pending |
| track | — | — | HOME-02 | component | `CarouselRow.test.ts` (`<ul role="list">` `overflow-x-auto snap-x scrollbar-none` classes) | ❌ W0 | ⬜ pending |
| no-iframe | — | — | QUAL-03 (designed) | component | `CarouselRow.test.ts` (`host.querySelectorAll('iframe').length === 0`) | ❌ W0 | ⬜ pending |
| eager-budget | — | — | QUAL-03 (designed) | component | `CarouselRow.test.ts` (with `eager` prop: `img[loading="eager"]` ≤ 5) | ❌ W0 | ⬜ pending |
| hero | — | — | HOME-05 | component | extend `HeroPoster.test.ts` (capped `min-h-[60vh]`/`70vh` not `dvh`; `#hero-sentinel` retained) | ⚠️ extend | ⬜ pending |
| build | — | — | (phase goal) | build/smoke | `pnpm build` green + `pnpm test:prerender` green | ✅ script | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/routes/+page.test.ts` — CONT-02 / HOME-01 loader (PBS-first, count-desc, within-row sort, empty-row drop). Mock `$app/*`.
- [ ] `src/lib/components/CarouselRow.test.ts` — HOME-01/02/03/04 + QUAL-03(designed): section/h2/accent, card count, single-`<a>` per card, arrow ARIA + disabled-at-start, no `<iframe>`, eager-budget, `<ul role="list">` + `scrollbar-none`/`snap-x` classes. Mount via `mount/unmount`.
- [ ] Extend `src/lib/components/HeroPoster.test.ts` — capped height class + `#hero-sentinel` present (HOME-05).
- [ ] No new framework install — Vitest projects already configured.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Live horizontal scroll, arrow paging, edge-fade updates, snap | HOME-02 | jsdom has no layout — `scrollLeft`/`scrollWidth`/`clientWidth` are 0, `scrollBy`/`matchMedia` unavailable; only SSR-default (at-start) state is unit-testable | `pnpm preview` → scroll a row by wheel/drag, click arrows, confirm fades + snap; verify on touch (swipe) and keyboard (tab through cards) |
| `prefers-reduced-motion` disables smooth scroll | QUAL-02 (designed) | Media query needs a real browser | Toggle OS reduced-motion, click an arrow, confirm instant (non-smooth) jump |

*Live scroll affordance is hardened in Phase 4; unit tests assert structure/ARIA/href/iframe-absence/disabled-at-start only.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references (`+page.test.ts`, `CarouselRow.test.ts`, HeroPoster extension)
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
