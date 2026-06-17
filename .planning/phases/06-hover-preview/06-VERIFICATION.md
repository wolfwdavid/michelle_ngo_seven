---
phase: 06-hover-preview
verified: 2026-06-17T00:00:00Z
status: passed
score: 6/6 must-haves verified
re_verification: false
gaps: []
human_verification:
  - test: "HOVER-01 (mouse): hover a carousel card and hold ~0.5s, verify poster swaps to playing video; move away, verify poster returns"
    expected: "Muted video plays in place after intent delay; poster restores after grace period"
    why_human: "Real browser playback — jsdom cannot prove actual video rendering or autoplay behavior"
    sign_off: "APPROVED — 06-03 human checkpoint (2026-06-17)"
  - test: "HOVER-01 (keyboard): Tab to a card, verify muted preview plays; Tab away, verify poster returns"
    expected: "Preview plays after delay; card stays single focus stop (iframe not tabbable)"
    why_human: "Real focus-event behavior and tab-order require a browser"
    sign_off: "APPROVED — 06-03 human checkpoint (2026-06-17)"
  - test: "HOVER-04 (muted): confirm NO audio during any hover/focus preview"
    expected: "Sound only on /watch/[id], never on hover preview"
    why_human: "Audio playback cannot be detected in jsdom"
    sign_off: "APPROVED — 06-03 human checkpoint (2026-06-17)"
  - test: "D-02/D-04 (no layout shift / no flash): verify no row jump, no card scale, no black flash during swap"
    expected: "Poster holds until video ready, then crossfades; no row reflow"
    why_human: "Layout shift detection requires a real rendering engine"
    sign_off: "APPROVED — 06-03 human checkpoint (2026-06-17)"
  - test: "HOVER-02 (reduced-motion): OS reduce-motion on, reload, hover cards — no preview ever instantiates; click still navigates"
    expected: "Zero iframes, cards remain static; click navigates to watch page"
    why_human: "prefers-reduced-motion OS toggle requires a real browser environment"
    sign_off: "APPROVED — 06-03 human checkpoint (2026-06-17)"
  - test: "HOVER-03 (touch): tap a card (touch emulation), verify straight navigation to watch page, no stuck preview"
    expected: "No preview, navigates to /watch/[id], no stuck overlay"
    why_human: "Touch emulation and tap behavior require a real browser or device"
    sign_off: "APPROVED — 06-03 human checkpoint (2026-06-17)"
  - test: "D-08 (zero eager iframe): fresh home load before any hover — no iframe elements, no player network requests"
    expected: "DevTools shows zero iframes and zero vimeo/youtube player requests on fresh load"
    why_human: "Network request inspection requires a real browser DevTools session"
    sign_off: "APPROVED — 06-03 human checkpoint (2026-06-17)"
---

# Phase 6: Hover Preview Verification Report

**Phase Goal:** Carousel cards come alive — a visitor who hovers (or keyboard-focuses) a card sees that card's real Vimeo/YouTube embed lazy-instantiate and muted-autoplay after a short intent delay, giving the home a YouTube-style preview-on-hover feel — without regressing the v1.0 zero-eager-iframe LCP guarantee, and degrading gracefully for reduced-motion and touch users.

**Verified:** 2026-06-17
**Status:** passed
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Hover-capable device: pointing at a card for ~500ms swaps poster for muted embed; moving away tears it down and restores poster (HOVER-01) | VERIFIED | VideoCard.svelte: `arm()` function, `setTimeout(500)` for mount, `setTimeout(150)` for teardown; `{#if active}` gates the iframe; VideoCard.test.ts 25/25 GREEN including hover lifecycle + keyboard parity; human-verified in browser |
| 2 | Keyboard-focusing a card triggers same muted preview; blurring restores poster (HOVER-01) | VERIFIED | VideoCard.svelte: `onfocusin={arm}` and `onfocusout={disarm}` on the `<a>` element; VideoCard.test.ts HOVER-01 keyboard-focus parity describe confirms focusin→500ms→iframe, focusout→150ms→removed; human-verified |
| 3 | prefers-reduced-motion: reduce — no preview ever instantiates; tap/click still navigates (HOVER-02) | VERIFIED | CarouselRow.svelte: `canPreview = $derived(hoverCapable && !reduceMotion)`, reduceMotion read inside `$effect` via `matchMedia('(prefers-reduced-motion: reduce)')`. VideoCard `arm()` has `if (!preview) return` guard. CarouselRow.test.ts HOVER-02 suite: 0 iframes when reduce=true; human-verified |
| 4 | Touch / no-hover devices: tap navigates to watch page, no preview, no stuck state (HOVER-03) | VERIFIED | CarouselRow.svelte: `hoverCapable = matchMedia('(hover: hover) and (pointer: fine)').matches`; defaults false on SSR/server/touch. CarouselRow.test.ts HOVER-03 suite: 0 iframes when hover-capable=false, one `/watch/` anchor per card preserved; human-verified |
| 5 | Every hover/focus preview is muted — no audio on home (HOVER-04) | VERIFIED | previewUrl.ts: Vimeo → `muted=1`; YouTube → `mute=1`; always muted regardless of source. previewUrl.test.ts HOVER-04 suite iterates every video in catalog asserting correct mute flag; human-verified |
| 6 | Initial home render ships ZERO eager iframes — previews instantiate only on hover/focus intent (D-08 / QUAL-03 non-regression) | VERIFIED | VideoCard.svelte: iframe element lives exclusively inside `{#if active}`; no `display:none` toggling. `build/index.html` grep confirms 0 iframe elements. CarouselRow SSR/prerender default `hoverCapable=false` means `canPreview=false` at first paint; human-verified (DevTools network confirmed no player requests before hover) |

**Score:** 6/6 truths verified

---

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/lib/components/previewUrl.ts` | Pure muted-autoplay URL builder; `export function buildPreviewUrl`; branches on `video.source`; merges query via URLSearchParams | VERIFIED | Exists, 37 lines, substantive. Contains `export function buildPreviewUrl`, branches `video.source === 'vimeo'`, uses `new URL(` + `searchParams.set(`. Imported by VideoCard.svelte and tested by previewUrl.test.ts. |
| `src/lib/components/VideoCard.svelte` | Additive `preview?: boolean` prop (default false); `{#if active}` gated muted iframe; intent timers; arm/disarm; `$effect` timer cleanup | VERIFIED | Exists, 183 lines, fully implemented. Props type contains `preview?: boolean` default false. `{#if active}` at line 154 gates iframe. `arm()` has `if (!preview) return` gate. `$effect` cleanup at lines 87-90. `buildPreviewUrl` imported and used for iframe src. |
| `src/lib/components/CarouselRow.svelte` | `hoverCapable` state; `matchMedia('(hover: hover) and (pointer: fine)')` inside existing `$effect`; `canPreview = $derived(hoverCapable && !reduceMotion)`; `preview={canPreview}` on each VideoCard | VERIFIED | Exists, 178 lines. `let hoverCapable = $state(false)` at line 47. `hoverCapable = window.matchMedia('(hover: hover) and (pointer: fine)').matches` inside existing `$effect` at line 72. `let canPreview = $derived(hoverCapable && !reduceMotion)` at line 59. `preview={canPreview}` at line 171. |
| `src/routes/+page.svelte` | `preconnect` + `dns-prefetch` hints for `player.vimeo.com` and `www.youtube.com` in `<svelte:head>`; no iframe | VERIFIED | Exists. Four hints present in `<svelte:head>` (lines 33-36): preconnect + dns-prefetch for both origins with `crossorigin=""` on preconnects. No iframe element. Confirmed in `build/index.html`. |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `CarouselRow.svelte ($effect matchMedia)` | `VideoCard preview prop` | `canPreview = hoverCapable && !reduceMotion`, passed as `preview={canPreview}` | WIRED | Pattern `preview={canPreview}` confirmed at line 171 of CarouselRow.svelte; `canPreview` derived at line 59; `hoverCapable` read at line 72 |
| `src/routes/+page.svelte <svelte:head>` | `player.vimeo.com / www.youtube.com` | `preconnect crossorigin + dns-prefetch` (hint only, no iframe) | WIRED | `rel="preconnect"` links at lines 33 and 35 of +page.svelte; all four hints confirmed in `build/index.html` |
| `VideoCard.svelte intent handlers` | `active $state → {#if active} <iframe>` | `setTimeout(500) arm / setTimeout(150) grace, cleared in $effect teardown` | WIRED | `arm()` sets active via flushSync inside timeout; `{#if active}` gates iframe at line 154; `$effect` teardown at lines 87-90 |
| `VideoCard.svelte` | `previewUrl.ts (buildPreviewUrl)` | `import { buildPreviewUrl }` — computes iframe src only after active | WIRED | Import at line 35 of VideoCard.svelte; used as `src={buildPreviewUrl(video)}` at line 162 inside `{#if active}` |

---

### Requirements Coverage

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| HOVER-01 | 06-01, 06-02 | Hover/keyboard-focus lazy-instantiates muted-autoplaying embed after short intent delay; moving away tears down and restores poster | SATISFIED | VideoCard arm/disarm timers (500ms/150ms), `{#if active}` gated iframe, document-capture pointer listener, focusin/focusout handlers. Unit tests: VideoCard.test.ts HOVER-01 hover lifecycle + keyboard parity passes (25/25). Human-verified in browser. |
| HOVER-02 | 06-01, 06-02, 06-03 | prefers-reduced-motion: reduce — no preview autoplay or motion | SATISFIED | CarouselRow `reduceMotion` state + `canPreview = hoverCapable && !reduceMotion`; VideoCard `arm()` early-return when `!preview`. CarouselRow.test.ts HOVER-02 suite: 0 iframes when reduce=true. Human-verified. |
| HOVER-03 | 06-01, 06-03 | Touch / no-hover devices: tap navigates to watch page, no preview instantiated | SATISFIED | CarouselRow `hoverCapable = matchMedia('(hover: hover) and (pointer: fine)').matches` defaults false on SSR/touch; `canPreview` false → all cards get `preview=false`. CarouselRow.test.ts HOVER-03 suite: 0 iframes + one /watch/ anchor per card. Human-verified. |
| HOVER-04 | 06-01, 06-02 | Hover previews always muted; audio only on watch page | SATISFIED | `buildPreviewUrl` sets `muted=1` (Vimeo) and `mute=1` (YouTube) unconditionally. previewUrl.test.ts HOVER-04 iterates all catalog videos asserting correct mute flag (all pass). Human-verified (no audio during hover). |

All four requirement IDs are mapped, covered, and marked complete in REQUIREMENTS.md. No orphaned requirements detected — REQUIREMENTS.md Traceability table maps all four to Phase 6 with status "Complete".

---

### Anti-Patterns Found

No anti-patterns found in the phase artifacts. Specific scans performed:

- No TODO/FIXME/PLACEHOLDER comments in VideoCard.svelte, CarouselRow.svelte, previewUrl.ts, or +page.svelte
- No `return null`, `return {}`, `return []` stub returns in previewUrl.ts
- No hardcoded empty state that flows to rendering without a fetch/store populating it
- The `{#if active}` conditional (not `display:none`) is the correct D-08 structural gate
- `hoverCapable = $state(false)` and `reduceMotion = $state(false)` are SSR defaults, not stubs — they are overwritten by the `$effect` media-query reads post-mount

---

### Human Verification

All seven jsdom-blind browser checks were performed and signed off by the human at the 06-03 checkpoint on 2026-06-17. The sign-off is recorded in 06-03-SUMMARY.md ("APPROVED — the human walked all seven real-browser checks"). The checks covered:

1. **HOVER-01 (mouse)** — hover-hold ~0.5s swaps poster to playing video; leaving restores poster; quick sweeps do not fire previews. APPROVED.
2. **HOVER-01 (keyboard)** — Tab to card triggers muted preview after delay; Tab away restores poster; card is single focus stop. APPROVED.
3. **HOVER-04 (muted)** — No audio during any hover/focus preview. APPROVED.
4. **D-02/D-04 (no shift / no flash)** — No row jump, no card scale, no clipping; poster holds until video ready, then reveals. APPROVED.
5. **HOVER-02 (reduced-motion)** — OS reduce-motion enabled: no preview ever; click still navigates to watch. APPROVED.
6. **HOVER-03 (touch)** — Touch emulation: tap navigates straight to watch; no preview, no stuck overlay. APPROVED.
7. **D-08 (zero eager iframe)** — Fresh home load (pre-hover): zero iframe elements, no player network requests until hover. APPROVED.

---

### Commits Verified

| Commit | Description | Files |
|--------|-------------|-------|
| `77607c0` | Wave 0 test: previewUrl URL contract (HOVER-01/04) | previewUrl.test.ts |
| `c7b08a8` | Wave 0 test: VideoCard preview lifecycle + D-08 gate | VideoCard.test.ts |
| `9f3b5ee` | Wave 0 test: CarouselRow preview gating (HOVER-02/03 + positive control) | CarouselRow.test.ts |
| `4a7fbfc` | buildPreviewUrl muted-autoplay URL builder | previewUrl.ts (new) |
| `e9e32dc` | VideoCard additive preview prop + intent timers + gated muted iframe | VideoCard.svelte |
| `24fb456` | CarouselRow preview gating + home preconnect warm-up | CarouselRow.svelte, +page.svelte |

All six commits exist and are reachable in the repo (verified via `git cat-file -t`).

---

### Summary

Phase 6 goal is fully achieved. The implementation delivers:

- A pure `buildPreviewUrl` helper producing muted-autoplay URLs for both Vimeo and YouTube, used as the iframe src only after intent.
- An additive `preview` prop on VideoCard that keeps all existing surfaces byte-identical; when enabled, a ~500ms hover/focus intent mounts a single muted iframe inside `{#if active}` (D-08), with a ~150ms grace teardown.
- CarouselRow threading the preview prop as `canPreview = hoverCapable && !reduceMotion`, computed inside the existing `$effect` post-mount (no second detector, no window at module scope), so SSR/prerender/touch all default to `preview=false`.
- The home route pre-warming Vimeo and YouTube player origins via `preconnect`/`dns-prefetch` hints, with zero iframes shipped.
- Full test suite 251/251 GREEN; `pnpm check` 0 errors; prerender build green; `build/index.html` contains 0 iframe elements and all four warm-up hints.
- All seven real-browser behaviors confirmed by human sign-off.

No gaps, no stubs, no regressions against v1.0 QUAL-03 LCP guarantee.

---

_Verified: 2026-06-17_
_Verifier: Claude (gsd-verifier)_
