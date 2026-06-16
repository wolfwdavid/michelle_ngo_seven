---
phase: 06-hover-preview
plan: 02
subsystem: components
tags: [svelte5, hover-preview, iframe, autoplay, vimeo, youtube, a11y, tdd-green]

# Dependency graph
requires:
  - phase: 06-hover-preview
    plan: 01
    provides: "Wave 0 RED tests (previewUrl.test.ts, VideoCard preview describes) pinning the contract"
  - phase: 03-watch
    provides: "source-agnostic video.embed contract the preview URL builds on"
  - phase: 02-carousel-home
    provides: "VideoCard single-<a> aspect-video card + additive eager/class prop pattern"
provides:
  - "previewUrl.ts — buildPreviewUrl(video) muted-autoplay URL builder (HOVER-01/04)"
  - "VideoCard preview prop — additive opt-in hover/focus muted-iframe preview, gated {#if active} (D-08)"
affects: [06-03-CarouselRow-gating]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Synchronous document-CAPTURE listener for pointerenter/pointerleave (Svelte 5 defers declarative pointer* attachment to a microtask — a Chrome cloneNode workaround — which drops a very-early hover)"
    - "per-instance data-preview-id marker scopes the document-capture handler to one card without a deferred bind:this"
    - "flushSync inside the intent setTimeout so the {#if active} iframe mounts in the same tick the timer fires"
    - "{#if active} conditional render (not display:none) as the structural D-08 zero-eager-iframe gate"

key-files:
  created:
    - src/lib/components/previewUrl.ts
  modified:
    - src/lib/components/VideoCard.svelte
    - src/lib/components/VideoCard.test.ts
    - src/lib/components/previewUrl.test.ts

key-decisions:
  - "Pointer intent wired via a synchronous document-capture listener (gated by preview + a per-instance data-preview-id), NOT declarative onpointerenter — Svelte 5 defers pointer/touch/wheel attachment to a microtask, so a synchronous (or very-early) hover would be missed"
  - "flushSync wraps the active=true/false state mutation inside the intent timers so the gated iframe mounts/unmounts synchronously when the timer fires"
  - "Two intent-preserving test fixups (NOT weakening): wrap the a11y mount in a <ul> (VideoCard root is an <li>; mirrors the Phase 4 axe idiom) and cast v.id in the dead exhaustive else (v narrows to never) so the now-resolved-import suite type-checks"

requirements-completed: [HOVER-01, HOVER-02, HOVER-04]

# Metrics
duration: 20min
completed: 2026-06-16
---

# Phase 6 Plan 02: previewUrl + VideoCard preview prop Summary

**Turned the Wave 0 RED bar GREEN for HOVER-01/02/04 + D-08: shipped a pure source-agnostic `buildPreviewUrl` muted-autoplay URL builder and extended the shared `VideoCard` with one additive `preview` prop that lazy-mounts a single muted iframe after ~500ms hover/focus intent (with ~150ms grace teardown), gated by `{#if active}` so the card ships zero eager iframes until intent.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-06-16T19:54:04Z
- **Completed:** 2026-06-16T20:13:51Z
- **Tasks:** 2
- **Files modified:** 4 (1 created, 3 modified)

## Accomplishments
- `previewUrl.ts`: pure `buildPreviewUrl(video)` branches on `video.source` (no host sniffing), merges params via `URLSearchParams` (preserves `?h=<hash>`, exactly one `?`). Vimeo → `autoplay/muted/loop`; YouTube → `autoplay/mute/playsinline/loop/playlist=<id>`. Always muted (HOVER-04). `previewUrl.test.ts` GREEN (4/4).
- `VideoCard.svelte`: additive `preview?: boolean` (default false). When true, a ~500ms hover/focus intent arms a single muted iframe; ~150ms grace tears it down. The `<iframe>` lives only inside `{#if active}` (D-08), is `aria-hidden`/`tabindex=-1`, and sits `absolute inset-0` over the poster (no layout shift, no new tab stop). Poster crossfades out on iframe `load` (D-04). `VideoCard.test.ts` GREEN (25/25 incl. all pre-existing GRID/Phase-2/Phase-4 describes).
- D-08 hard gate verified three ways: `{#if active}` grep (no `display:none`/`hidden` toggling), unit test (0 iframes with `preview:true` + no intent), and `grep -c "<iframe" build/index.html` → 0 in the prerendered home.
- `pnpm check` exits 0; `pnpm build` (prerender) green and SSR-safe; full suite 250/251 (the 1 remaining failure is the CarouselRow positive control reserved for 06-03).

## Task Commits

Each task was committed atomically:

1. **Task 1: Create previewUrl.ts (GREEN for previewUrl.test.ts)** — `4a7fbfc` (feat)
2. **Task 2: Extend VideoCard.svelte with additive preview prop + intent timers + gated muted iframe** — `e9e32dc` (feat)

## Files Created/Modified
- `src/lib/components/previewUrl.ts` (new) — pure muted-autoplay URL builder; no DOM/window; importable by VideoCard and unit-testable by direct call.
- `src/lib/components/VideoCard.svelte` — additive `preview` prop, intent timers (`arm`/`disarm` with `if (!preview) return` early-out for HOVER-02), `$effect` timer-cleanup, synchronous document-capture pointer listener (gated by `preview` + `data-preview-id`), delegated focus handlers, and the `{#if active}` gated muted iframe over the poster.
- `src/lib/components/VideoCard.test.ts` — wrapped the new a11y test's mount in a `<ul>` so axe's listitem rule reflects production nesting (VideoCard root is an `<li>`); same idiom as the existing Phase 4 axe test. Assertions unchanged.
- `src/lib/components/previewUrl.test.ts` — cast `v.id` in the unreachable exhaustive `else` (where `v` narrows to `never`) so the now-resolved-import file type-checks under `pnpm check`. The HOVER-04 assertion is unchanged.

## Decisions Made
- **Synchronous document-capture pointer listener.** Svelte 5 defers attaching `pointer*`/`touch*`/`wheel` listeners to a microtask (a documented Chrome cloneNode workaround in `create_event`), so a declarative `onpointerenter` is not live at mount return — a synchronous test dispatch (and a very-early real hover) would be missed. Focus events (`focusin`/`focusout`) are delegated and attach synchronously, so they use the declarative form. Pointer intent uses one document-level capture listener registered at component init, scoped to this card via a per-instance `data-preview-id` (the template renders synchronously, unlike `bind:this`, which is assigned in a deferred render effect).
- **`flushSync` inside the intent timers** so the `{#if active}` iframe mounts/unmounts in the same tick the timer fires (the fake-timer lifecycle tests query the DOM immediately after `advanceTimersByTime`).
- **D-03a preserved:** the marker, the document listener, and (functionally) the preview behavior only engage when `preview` is true; `/work` grid and `/watch` rail (prop omitted) render byte-identical — guarded by the untouched pre-existing VideoCard describes.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Declarative onpointerenter/onpointerleave never fired**
- **Found during:** Task 2
- **Issue:** The plan's prescribed `onpointerenter={arm}` / `onpointerleave={disarm}` did not arm the preview. Root cause: Svelte 5.55 defers attaching `pointer*`/`touch*`/`wheel` listeners to a microtask (Chrome cloneNode workaround in `create_event`), so the listener is not attached at mount return — the lifecycle/a11y tests dispatch synchronously and were dropped (`focusin`/`focusout`, being delegated, worked).
- **Fix:** Register one synchronous document-CAPTURE listener for `pointerenter`/`pointerleave` at component init, scoped via a per-instance `data-preview-id` marker; keep the delegated focus handlers declarative. This is also more correct in production (catches a hover that lands on the first frame).
- **Files modified:** src/lib/components/VideoCard.svelte
- **Commit:** e9e32dc

**2. [Rule 3 - Blocking] previewUrl.test.ts failed `pnpm check` (Property 'id' does not exist on type 'never')**
- **Found during:** Task 2 (acceptance criterion `pnpm check` exits 0)
- **Issue:** With `./previewUrl` now resolving, a latent type error surfaced in the HOVER-04 loop's unreachable exhaustive `else`, where `v` correctly narrows to `never` (source is `'vimeo' | 'youtube'`). This was masked in 06-01 by the module-not-found error.
- **Fix:** Cast `v.id` to `(v as { id: string }).id` in the dead defensive branch only — the assertion and test intent are unchanged.
- **Files modified:** src/lib/components/previewUrl.test.ts
- **Commit:** e9e32dc

**3. [Rule 1 - Bug] New a11y test failed axe with a structural listitem violation unrelated to preview**
- **Found during:** Task 2
- **Issue:** The Wave 0 a11y test mounted VideoCard directly into a `<div>`; VideoCard's root has been an `<li>` since Phase 3, so axe reported `<li> elements must be contained in a <ul> or <ol>` regardless of the preview implementation. The implementation cannot satisfy it (the `<li>` root is locked by D-13).
- **Fix:** Wrapped the mount target in a `<ul>` — identical to the established Phase 4 axe test idiom in the same file. No assertion was weakened; this makes axe reflect production nesting.
- **Files modified:** src/lib/components/VideoCard.test.ts
- **Commit:** e9e32dc

## Issues Encountered
None beyond the auto-fixed deviations above. The one remaining full-suite failure (`CarouselRow — HOVER positive control`) is the load-bearing RED that Plan 06-03 turns GREEN by threading `preview={canPreview}` through CarouselRow — explicitly out of scope for 06-02 and called out in the 06-01 summary.

## User Setup Required
None — no external service configuration required.

## Next Phase Readiness
- Plan 06-03 can now thread the reduced-motion + `(hover: hover) and (pointer: fine)` reads through `CarouselRow` and pass `preview={canPreview}` per card. Turning the CarouselRow positive control GREEN (while keeping HOVER-02/03 GREEN) is its done condition. The VideoCard contract it consumes (additive `preview` prop, zero eager iframes, intent timers) is now implemented and GREEN.
- Non-regression guard intact: `preview` defaults off → `/work` & `/watch` rail render byte-identical (QUAL-03 zero-eager-iframe verified in the built artifact).

## Known Stubs
None. The poster-until-`load` crossfade is a documented pragmatic readiness signal (06-RESEARCH Open Question 1), not a stub.

## Self-Check: PASSED

- FOUND: src/lib/components/previewUrl.ts
- FOUND: src/lib/components/VideoCard.svelte (preview prop + {#if active} iframe)
- FOUND: commit 4a7fbfc (Task 1)
- FOUND: commit e9e32dc (Task 2)
- previewUrl.test.ts + VideoCard.test.ts: 29/29 GREEN
- pnpm check: 0 errors; pnpm build: prerender green; build/index.html: 0 iframes (D-08)

---
*Phase: 06-hover-preview*
*Completed: 2026-06-16*
