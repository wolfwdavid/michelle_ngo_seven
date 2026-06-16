# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v1.0 — MVP

**Shipped:** 2026-06-16
**Phases:** 5 | **Plans:** 17 | **Commits:** 87 | **Timeline:** 3 days (2026-06-14 → 2026-06-16)

### What Was Built
- YouTube-style carousel home: PBS-first category rows from a Zod-validated `videos.json`, rendered through a Svelte 5 `CarouselRow` with native scroll-snap, edge fades, and arrow paging.
- Source-agnostic lazy watch page (Vimeo/YouTube) plus About, Work, Press, and Contact pages, including a prerender-safe `/work` category filter with URL sync.
- Accessibility + responsive hardening: one semantic `--color-muted` AA token, global skip-link/`<main>` landmark, keyboard-operable carousels, lazy embeds with resource hints.
- Static `adapter-static` build (56 watch + 8 work + 70-URL sitemap) deployed to GitHub Pages via push-to-`main` CI; live on the github.io project URL.

### What Worked
- **Forking a proven base (`_four`)** meant the stack, embeds, tokens, and deploy config came for free — the home redesign was the only large net-new surface.
- **Test-first waves** (e.g. Phase 2 Wave 0 authoring `*.test.ts` before the loader/component) caught the SvelteKit `+page.test.ts` reserved-prefix trap early and kept phase gates green.
- **Build-time gates** (Zod validation, asset-path test, prerender) turned content/deploy mistakes into failed builds rather than broken production pages.

### What Was Inefficient
- The **apex domain (DEPL-03)** consumed real effort before discovering WordPress.com locks the apex DNS — the blocker was infra-side and only surfaced by querying authoritative nameservers directly. A DNS provenance check up front would have flagged it before the cutover attempt.
- A few **vitest-axe TypeScript typing detours** (the `extend-expect` TS2428 clash) ate time that earlier reading of the matcher's augmentation model would have saved.

### Patterns Established
- **Additive props over rewrites:** the `class?` prop on `VideoCard` extended a forked component with zero behavior change — keep forked components backward-compatible.
- **Prerender-safe interactivity:** `afterNavigate` + browser-guarded `url.searchParams` for the `/work` filter instead of a reactive `page.url` effect — works under static prerender without clobbering clicks.
- **One semantic token beats a sweep of ad-hoc values:** `--color-muted` replaced scattered `text-neutral-500` and made the AA contrast guarantee enforceable in one place.
- **Deploy toggles preserve optionality:** the `BASE_PATH` switch + committed `static/CNAME` keep the apex-vs-github.io decision a one-line change.

### Key Lessons
1. Verify infrastructure assumptions (DNS authority, hosting control) *before* planning a cutover — registrar ≠ DNS operator.
2. When forking, author tests for the new composition first; reserved filename/path conventions (SvelteKit `+` prefix) fail silently at sync/build time.
3. Prove contrast/accessibility with computed values, not just the axe matcher — jsdom returns incomplete results for contrast.

### Cost Observations
- Model mix: predominantly Opus (quality profile).
- Notable: the highest-cost detours were tooling/type-system friction (vitest-axe) and an infra blocker (apex DNS), not the core feature work.

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Phases | Plans | Key Change |
|-----------|--------|-------|------------|
| v1.0 | 5 | 17 | Established fork-and-redesign baseline; test-first waves + build-time gates |

### Cumulative Quality

| Milestone | Tests | Notable |
|-----------|-------|---------|
| v1.0 | 208 (ui project) | Zod build gate, asset-path gate, prerender gate, vitest-axe structural checks |

### Top Lessons (Verified Across Milestones)

1. _(pending a second milestone to cross-validate)_
