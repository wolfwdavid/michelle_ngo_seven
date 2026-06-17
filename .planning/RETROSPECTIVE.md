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

## Milestone: v1.1 — Hover Preview

**Shipped:** 2026-06-17
**Phases:** 1 | **Plans:** 3 | **Commits:** 19 | **Timeline:** 2 days (2026-06-16 → 2026-06-17)

### What Was Built
- YouTube-style hover-to-preview on the carousel home: hovering or keyboard-focusing a card lazy-instantiates that video's real, muted-autoplaying Vimeo/YouTube embed after a ~500ms intent delay, with a ~150ms grace teardown back to the poster.
- A pure, source-agnostic `buildPreviewUrl` helper (Vimeo `muted=1` / YouTube `mute=1`) and one additive `preview` prop on the shared `VideoCard` that gates a single iframe behind `{#if active}` — zero eager iframes until intent.
- `CarouselRow` capability gating (`canPreview = hoverCapable && !reduceMotion`, read inside the existing `$effect`) so SSR/prerender/touch/reduced-motion all default to no preview; home route warms Vimeo/YouTube origins with preconnect/dns-prefetch hints only.

### What Worked
- **Test-first waves again paid off:** Wave 0 authored 1 new + 2 extended Vitest suites pinning HOVER-01..04 + the D-08 zero-iframe gate RED before any implementation — the GREEN bar *was* the spec.
- **Additive-prop discipline (carried from v1.0):** extending `VideoCard` with one optional `preview` prop kept every existing surface byte-identical, so the watch page, `/work`, and Press links were untouched and non-regression was structural rather than hoped-for.
- **Single capability detector co-located in the existing `$effect`** avoided a second media-query listener and kept the reduced-motion + hover-capability reads in one SSR-safe place.

### What Was Inefficient
- **Svelte 5 pointer-event timing** cost iteration: declarative `pointer*` attachment is deferred to a microtask, so intent had to move to a synchronous document-capture listener with `flushSync` in the timers to make `{#if active}` mount in-tick. This was discovered through test flakiness rather than anticipated.
- **jsdom can't prove the feature** — 7 of the acceptance behaviors (real autoplay, audio-muting, layout-shift, touch, reduced-motion OS toggle, zero player network requests) required a human browser checkpoint, so the unit suite alone could never close the phase.

### Patterns Established
- **Gate interactivity at the container, not the leaf:** capability/preference decisions (`hoverCapable`, `reduceMotion`) live in `CarouselRow` and flow down as a boolean prop; the leaf `VideoCard` stays dumb and reusable.
- **Structural gate over visibility toggle:** `{#if active}` (mount/unmount) — not `display:none` — is what makes the zero-eager-iframe guarantee provable in `build/index.html`.
- **Resource hints without payload:** preconnect/dns-prefetch warm the embed origins at first paint while still shipping zero iframes — perf hint and non-regression coexist.

### Key Lessons
1. In Svelte 5, when event timing matters (intent delays, focus parity), reach for synchronous capture listeners + `flushSync` rather than declarative handlers — and pin the timing in fake-timer tests.
2. For any "lazy on intent" feature, make the gate a mount/unmount conditional so the absence of the heavy resource is assertable in the built output, not just visually.
3. Plan the human checkpoint up front for browser-only truths (autoplay, audio, layout shift, OS preferences) — jsdom verification is necessary but never sufficient for media-playback features.

### Cost Observations
- Model mix: predominantly Opus (quality profile).
- Sessions: ~2 days of focused single-phase work; 19 commits, 7 src files touched (+502/−4).
- Notable: a tight, well-scoped single-phase milestone — the only real friction was framework event-timing nuance, not feature scope.

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Phases | Plans | Key Change |
|-----------|--------|-------|------------|
| v1.0 | 5 | 17 | Established fork-and-redesign baseline; test-first waves + build-time gates |
| v1.1 | 1 | 3 | Tight single-phase feature milestone; container-gated interactivity + structural (mount/unmount) non-regression gate |

### Cumulative Quality

| Milestone | Tests | Notable |
|-----------|-------|---------|
| v1.0 | 208 (ui project) | Zod build gate, asset-path gate, prerender gate, vitest-axe structural checks |
| v1.1 | 251 (ui project) | Added muted-autoplay URL contract, hover/focus intent lifecycle, capability-gating, and D-08 zero-eager-iframe gate (asserted in `build/index.html`) |

### Top Lessons (Verified Across Milestones)

1. **Test-first waves before implementation** — authoring the failing suite as the spec caught traps early in both v1.0 (SvelteKit `+` reserved prefix) and v1.1 (Svelte 5 pointer-event microtask timing). The GREEN bar is the contract.
2. **Additive props over rewrites** — extending forked components with optional props (`class?` in v1.0, `preview?` in v1.1) kept every existing surface byte-identical and made non-regression structural rather than hoped-for.
3. **Some truths are browser-only** — DNS authority (v1.0) and media playback/audio/layout-shift/OS-preference behaviors (v1.1) cannot be proven in jsdom; verify infra and media assumptions in the real environment, and plan the human checkpoint up front.
