---
phase: 06-hover-preview
plan: 03
subsystem: components
tags: [svelte5, hover-preview, matchmedia, reduced-motion, touch-fallback, preconnect, a11y, tdd-green]

# Dependency graph
requires:
  - phase: 06-hover-preview
    plan: 02
    provides: "VideoCard additive `preview` prop (intent timers + {#if active} gated muted iframe, D-08) + buildPreviewUrl"
  - phase: 06-hover-preview
    plan: 01
    provides: "Wave 0 RED CarouselRow capability-gating tests (HOVER-02/03 suppression + load-bearing positive control)"
  - phase: 04-quality
    provides: "watch-page D-10 preconnect/dns-prefetch warm-up markup mirrored here"
  - phase: 02-carousel-home
    provides: "CarouselRow SSR-safe reduced-motion $effect + {#each} VideoCard mount"
provides:
  - "CarouselRow canPreview gate — (hover:hover)and(pointer:fine) && !reduced-motion, threaded as preview={canPreview} per card (HOVER-02/HOVER-03)"
  - "Home +page.svelte provider-origin warm-up (preconnect+crossorigin / dns-prefetch for player.vimeo.com + www.youtube.com), zero iframe"
  - "VideoCard preview prop now safe to flip false->true post-mount (CarouselRow computes canPreview in a $effect)"
affects: []

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Capability gate co-located in CarouselRow's existing reduced-motion $effect (single detector, D-06): hoverCapable = matchMedia('(hover: hover) and (pointer: fine)').matches"
    - "canPreview = $derived(hoverCapable && !reduceMotion) threaded down as the VideoCard preview prop — SSR/prerender/touch default false => no preview wiring, no eager iframe"
    - "VideoCard pointer-capture listener registered unconditionally + reactive data-preview-id marker, so a card that flips preview false->true after mount arms on the next hover while non-preview surfaces stay byte-identical"

key-files:
  created: []
  modified:
    - src/lib/components/CarouselRow.svelte
    - src/lib/components/VideoCard.svelte
    - src/routes/+page.svelte

key-decisions:
  - "Co-locate the hover-capability read in CarouselRow's existing reduced-motion $effect (no second detector, D-06); derive canPreview and pass preview={canPreview} per card"
  - "Make VideoCard's preview opt-in reactive to a post-mount flip: CarouselRow's canPreview is false on the server/first paint and only becomes true once the $effect reads the media queries — so VideoCard cannot lock `preview` at init"
  - "Mirror the watch-page D-10 warm-up on the home route (hints only — zero iframe, D-08 intact) so the first card hover connects fast"

requirements-completed: [HOVER-02, HOVER-03]

# Metrics
duration: 4min
completed: 2026-06-17
---

# Phase 6 Plan 03: CarouselRow preview gating + home warm-up Summary

**Threaded the card-level preview from 06-02 into the only opt-in surface — `CarouselRow` — gated to fire ONLY on hover-capable, fine-pointer, non-reduced-motion devices (`canPreview = hoverCapable && !reduceMotion`, passed as `preview={canPreview}`), warmed the Vimeo/YouTube origins on the home route (hints only, zero iframe), and turned the load-bearing CarouselRow positive-control RED GREEN — full suite 251/251.**

## Status: COMPLETE — HUMAN-VERIFY CHECKPOINT APPROVED

Task 1 (the only autonomous task) is implemented, verified, and committed. Task 2 (`checkpoint:human-verify`, gate="blocking") is **APPROVED** — the human walked all seven real-browser checks jsdom cannot prove and signed off "approved": HOVER-01 (mouse + keyboard intent swap), HOVER-04 (muted), D-02/D-04 (no layout shift / no flash), HOVER-02 (reduced-motion suppression), HOVER-03 (touch tap-navigation), and D-08 (zero eager iframe on fresh load). All checks passed. Requirements HOVER-02/HOVER-03 are marked complete and the plan is finalized.

## Performance

- **Duration (autonomous tasks):** ~4 min
- **Started:** 2026-06-17T05:25:44Z
- **Task 1 committed:** 2026-06-17T05:29Z
- **Human checkpoint approved:** 2026-06-17
- **Tasks:** 2 of 2 (Task 1 autonomous; Task 2 = human-verify, APPROVED)
- **Files modified:** 3

## Accomplishments
- `CarouselRow.svelte`: added `let hoverCapable = $state(false)`; read `matchMedia('(hover: hover) and (pointer: fine)')` INSIDE the existing reduced-motion `$effect` (single detector, D-06); added `let canPreview = $derived(hoverCapable && !reduceMotion)`; passed `preview={canPreview}` on the `{#each}` VideoCard mount. Server/prerender/touch default false → no preview wiring, no eager iframe (HOVER-03 + D-08); reduced-motion forces `canPreview` false → no preview ever (HOVER-02).
- `+page.svelte`: added the four `preconnect`(+`crossorigin=""`)/`dns-prefetch` hints for `player.vimeo.com` and `www.youtube.com` inside `<svelte:head>` (mirrors watch-page D-10; absolute origins, not base-prefixed). Hints only — the built home HTML still ships **0 iframes**.
- Turned the CarouselRow **positive control** GREEN: full suite went 250/251 → **251/251**. HOVER-02 (reduced-motion → 0 iframes), HOVER-03 (no-hover → 0 iframes + one /watch anchor per card), and the positive control (capable → ≥1 iframe on hover) all pass.
- D-08 hard gate re-verified in the built artifact: `grep -c "<iframe" build/index.html` → **0**; the four warm-up hints present (each origin twice = preconnect + dns-prefetch).
- `pnpm check` 0 errors / 0 warnings; `pnpm build` (prerender) green and SSR-safe.

## Task Commits

1. **Task 1: Gate + thread preview into CarouselRow; add home preconnect warm-up** — `24fb456` (feat)

## Files Created/Modified
- `src/lib/components/CarouselRow.svelte` — `hoverCapable` state + `(hover: hover) and (pointer: fine)` read inside the existing `$effect`; `canPreview` derived; `preview={canPreview}` on each VideoCard.
- `src/lib/components/VideoCard.svelte` — made the `data-preview-id` marker reactive to `preview` and registered the document pointer-capture listener unconditionally, so a card whose `preview` flips false→true after mount (CarouselRow's `$effect`-computed `canPreview`) arms on the next hover. `arm()` still early-returns when `preview` is false, so reduced-motion/touch never arm and `/work` + `/watch` (prop omitted → default false → marker absent) stay byte-identical. (See Deviations — Rule 1.)
- `src/routes/+page.svelte` — four `preconnect`/`dns-prefetch` warm-up hints in `<svelte:head>`.

## Decisions Made
- **Single detector (D-06).** The hover-capability read lives inside CarouselRow's pre-existing reduced-motion `$effect`, not a new effect or a module-scope `window` read — keeps SSR-safety and one source of truth for environment reads.
- **`preview` must tolerate a post-mount flip.** CarouselRow's `canPreview` is `false` on the server and first paint, becoming `true` only after the `$effect` reads the media queries. The 06-02 VideoCard assumed `preview` was fixed for a card's lifetime and locked its pointer plumbing at init; that assumption is false in the real CarouselRow flow, so the plumbing was made tolerant of the flip (Rule 1 below).
- **Warm-up is hints only.** The home route mirrors the watch page's D-10 markup; it ships no iframe and does not touch the D-08 zero-eager-iframe guarantee.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] VideoCard locked `preview` at init, so a post-mount false→true flip never armed**
- **Found during:** Task 1 (the CarouselRow positive-control assertion `iframe >= 1` failed: `expected 0 to be >= 1`).
- **Issue:** 06-02's VideoCard registered the document pointer-capture listener and rendered the `data-preview-id` marker only if `preview` was truthy **at component init** (commented "preview is fixed for a card's lifetime"). But CarouselRow computes `canPreview` inside a post-mount `$effect`, so each card legitimately mounts with `preview=false` and flips to `true` after the media-query read. By then the listener was never registered and the marker was absent, so the positive-control hover armed nothing. (The two suppression tests passed only because they expect zero iframes either way.)
- **Fix:** Register the pointer-capture listener unconditionally whenever `document` exists (it is a no-op while the marker is absent — `closest()` finds nothing), and make `data-preview-id={preview ? previewId : undefined}` reactive so the marker appears the moment `preview` becomes true. `arm()`'s existing `if (!preview) return` remains the behavior gate, reading the CURRENT reactive prop. Net effect: capable cards arm on hover after the flip; reduced-motion/touch cards (preview stays false → marker absent) never arm; `/work` and `/watch` (prop omitted → false → marker absent, listener is an inert no-op) remain byte-identical.
- **Files modified:** src/lib/components/VideoCard.svelte
- **Commit:** 24fb456
- **Verification:** CarouselRow 16/16 GREEN (incl. positive control), VideoCard 25/25 GREEN (no regression — its tests mount with `preview:true` synchronously, which the reactive marker still satisfies), full suite 251/251.

## Issues Encountered
None beyond the Rule 1 deviation above.

## User Setup Required
None — no external service configuration. (The human-verify checkpoint requires a browser session, see below.)

## Human Verification (Task 2 — checkpoint:human-verify, blocking) — APPROVED
A real browser session confirmed the jsdom-blind behaviors against the production build. The human walked all seven checks on the home page and signed off "approved":
1. HOVER-01 (mouse): hover-hold ~0.5s → poster swaps in place to playing video; leave → poster returns after grace; quick sweeps do NOT fire previews. ✅
2. HOVER-01 (keyboard): Tab to a card → same muted preview after the delay; Tab away → poster returns; card is a single focus stop (iframe not separately tabbable). ✅
3. HOVER-04 (muted): NO audio during any hover/focus preview (sound only on /watch/[id]). ✅
4. D-02/D-04 (no shift / no flash): no row jump, no card scale, no clipping; poster holds until the video is ready, then reveals. ✅
5. HOVER-02 (reduced-motion): OS reduce-motion → hover → NO preview ever; click still navigates to watch. ✅
6. HOVER-03 (touch): touch emulation → tap navigates straight to watch; no preview, no stuck overlay. ✅
7. D-08 (zero eager iframe): fresh home load (pre-hover) → NO iframe elements / no player requests until hover. ✅

The `pnpm preview` server (port 4175) has been stopped.

## Known Stubs
None.

## Self-Check: PASSED

- FOUND: src/lib/components/CarouselRow.svelte (canPreview + preview={canPreview})
- FOUND: src/lib/components/VideoCard.svelte (reactive data-preview-id + always-on capture listener)
- FOUND: src/routes/+page.svelte (4 preconnect/dns-prefetch hints)
- FOUND: commit 24fb456 (Task 1)
- CarouselRow.test.ts 16/16 GREEN (positive control now passes); VideoCard.test.ts 25/25 GREEN; full suite 251/251
- pnpm check 0 errors; pnpm build prerender green; build/index.html iframe count = 0 (D-08)

## Next Phase Readiness
- Phase 06 (hover-preview / milestone v1.1) is complete: all three plans executed, HOVER-01..04 and D-02/D-04/D-08 verified in a real browser. The home carousel previews muted on hover/focus intent for hover-capable non-reduced-motion devices, with zero eager iframes and tap-navigation preserved on touch.
- No outstanding blockers. The v1.1 milestone hover-preview surface is shippable.

---
*Phase: 06-hover-preview*
*Status: COMPLETE — human-verify checkpoint approved*
*Recorded: 2026-06-17*
