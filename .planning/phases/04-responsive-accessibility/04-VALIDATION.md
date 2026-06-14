---
phase: 4
slug: responsive-accessibility
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-06-14
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> **Central constraint (from RESEARCH §Pitfall 1):** axe-core's `color-contrast` rule
> does NOT run under jsdom — it returns `incomplete`, never `violation`, so a green axe
> assert does NOT prove AA contrast. Contrast (D-02/D-07/D-08) is proven by a **computed
> OKLCH→WCAG ratio table + the `--color-muted` token**, never by axe. axe covers
> *structural* a11y only. Likewise real reflow (QUAL-01) and LCP (QUAL-03) have no jsdom
> layout — they live in the manual audit checklist. This two-mechanism split is binding.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.1.5 (two inline projects: `data`=node, `ui`=jsdom) |
| **Config file** | `vite.config.ts` (`test.projects`); `ui` setupFile = `./vitest-setup-ui.ts` |
| **Quick run command** | `pnpm test` (`vitest run --passWithNoTests`) |
| **Full suite command** | `pnpm test && pnpm check && pnpm build` |
| **Estimated runtime** | ~25 seconds (unit) / ~90 seconds (full + build) |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test` (fast jsdom unit + axe asserts on touched files)
- **After every plan wave:** Run `pnpm test && pnpm check` (svelte-check catches the matcher-augmentation gap, RESEARCH Pitfall 5)
- **Before `/gsd:verify-work`:** `pnpm test && pnpm check && pnpm build` all green **plus** the manual audit checklist artifact (`04-A11Y-AUDIT.md`) completed and signed off
- **Max feedback latency:** ~25 seconds (quick) / ~90 seconds (full)

---

## Per-Task Verification Map

| Req ID | Behavior | Test Type | Automated Command / Mechanism | File Exists | jsdom proves? |
|--------|----------|-----------|-------------------------------|-------------|---------------|
| QUAL-02 | No structural a11y violations (roles, names, labels, landmarks, list semantics) on each rendered route/component | unit (axe) | `pnpm test` → `axe(host)` `toHaveNoViolations()` in `*.test.ts` | ❌ W0 (vitest-axe) | ✅ YES |
| QUAL-02 | Every interactive element is a focusable native control carrying the shared focus-ring class string | unit | `pnpm test` → assert `<a>`/`<button>` + focus-ring class in rendered output | ✅ extend | ✅ structure |
| QUAL-02 | Skip link is first focusable, targets `#main`; `<main id="main">` landmark exists | unit | `pnpm test` → query `a[href="#main"]` first + `main#main` exists; axe `region` | ❌ W0 (layout edit) | ✅ YES |
| QUAL-02 | Arrow buttons removed from tab order when disabled (`tabindex=-1`, `aria-disabled`) | unit | `pnpm test` → assert attributes at SSR at-start state (extend CarouselRow test) | ✅ extend | ✅ YES |
| QUAL-02 | **AA contrast** (4.5:1 normal / 3:1 large+UI) | **manual table + token** | Computed OKLCH→WCAG table in `04-A11Y-AUDIT.md`; `--color-muted` applied; `text-muted` replaces failing greys | ❌ W0 (artifact) | ❌ NO (Pitfall 1) |
| QUAL-01 | Responsive structural classes present (`w-[70vw] sm:…`, `grid-cols-2 sm:…`, chip-row scroll/wrap) | unit | `pnpm test` → assert responsive class strings in markup (proxy) | ✅ extend | ✅ class-presence |
| QUAL-01 | **Real reflow / no horizontal overflow** at 375 / 768 / 1280px | **manual walk** | Documented responsive-width walk per route in `04-A11Y-AUDIT.md` | ❌ W0 (artifact) | ❌ NO (no layout) |
| QUAL-03 | Watch iframe keeps `loading="lazy"` | unit | `pnpm test` → assert `iframe[loading="lazy"]` (extend watch test) | ✅ extend | ✅ YES |
| QUAL-03 | Carousel cards render zero iframes | unit | `pnpm test` → assert no `<iframe>` in CarouselRow output | ✅ exists | ✅ YES |
| QUAL-03 | Preconnect/dns-prefetch hints present on watch head | unit | `pnpm test` → assert `link[rel=preconnect][href*="player.vimeo.com"]` etc. | ✅ extend | ✅ presence |
| QUAL-03 | **Real LCP unaffected** | **manual / deferred** | Documented note; real measurement deferred (no Lighthouse this phase) | ❌ W0 (artifact) | ❌ NO |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `pnpm add -D vitest-axe@1.0.0-pre.5` — the only new dependency (bundles axe-core ^4.10.2, peer `vitest >=1` ✓ against installed 4.1.5)
- [ ] `vitest-setup-ui.ts` — append `import 'vitest-axe/extend-expect'` (+ optional `declare module 'vitest'` augmentation so `pnpm check` passes — Pitfall 5)
- [ ] `04-A11Y-AUDIT.md` manual checklist artifact scaffolded: per-route contrast table (token + computed ratio), responsive-width walk grid (375/768/1280 × every route), keyboard walk (tab order + visible focus across 8 carousel rows + chips + nav/menu), documented exceptions (disabled/decorative). **First-class deliverable, not optional.**
- [ ] Author/extend axe + structural assertions in existing `*.test.ts`: home `page.test.ts`, `watch/[id]/page.test.ts`, `work/page.test.ts`, `about|press|contact/page.test.ts`, `CarouselRow.test.ts`, `VideoCard.test.ts`, `CategoryChips.test.ts`, `TopNav.test.ts`, `Footer.test.ts`, + new layout/skip-link assertion

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| AA color contrast (4.5:1 / 3:1) | QUAL-02 | axe `color-contrast` is disabled under jsdom (no layout / `document.createRange`) — returns `incomplete`, never fails | Build the per-route contrast table in `04-A11Y-AUDIT.md`: list every text/UI color×bg pair, compute the WCAG ratio, mark PASS/FAIL/documented-exception. `--color-muted` must clear 4.5:1 on neutral-950 |
| Real layout reflow / no horizontal overflow | QUAL-01 | jsdom has no layout engine — class-presence asserts are only a proxy | Walk every route (home, /watch, /work, about, press, contact) at 375 / 768 / 1280px; record no horizontal scrollbar, no clipped/cut content; note any fix applied |
| Visible focus order across carousels/chips/nav | QUAL-02 | jsdom cannot render focus rings or simulate real Tab traversal visually | Keyboard walk: Tab from page top — skip link first, then through nav, 8 carousel rows, chips, footer; confirm visible ring + logical order at each stop |
| Real LCP unaffected by embeds | QUAL-03 | No Lighthouse/real-browser perf gate this phase (deferred) | Document that home renders zero iframes and watch iframe stays `loading="lazy"` + preconnect; real measurement deferred to Phase 5 deploy |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references (vitest-axe install, setup import, audit artifact, test scaffolds)
- [ ] No watch-mode flags (use `vitest run`, not `vitest`)
- [ ] Feedback latency < 90s
- [ ] Manual audit checklist (`04-A11Y-AUDIT.md`) completed with computed contrast ratios — NOT estimates
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
