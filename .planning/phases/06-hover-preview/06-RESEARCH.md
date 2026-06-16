# Phase 6: Hover Preview - Research

**Researched:** 2026-06-16
**Domain:** Svelte 5 runes lifecycle + provider iframe-embed muted-autoplay (Vimeo/YouTube) on a static SvelteKit (adapter-static) site
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** ~500ms hover-intent delay before the preview starts. Same trigger applies to keyboard focus (focus → after delay, preview; blur → restore) so the feature is operable without a mouse (HOVER-01).
- **D-02:** In-place swap — the embed replaces the thumbnail *inside the card's existing `aspect-video` 16:9 box*. NO layout shift, NO card scale/zoom, NO expand/overlay. Keeps the horizontal scroll-snap track and edge fades intact. (Expand/Netflix-style explicitly rejected.)
- **D-03:** Home carousels ONLY. The `/work` grid and the `/watch` related-rail keep fast static thumbnails (no preview).
- **D-03a (integration constraint):** `VideoCard.svelte` is ONE shared component with NO variants (locked Phase 3). Hover preview MUST be **opt-in via an additive prop** passed only by `CarouselRow.svelte` (consistent with existing additive `eager` / `class` props) — NOT a forked card and NOT a global change to VideoCard's default behavior. Surfaces that don't pass the prop render exactly as today.
- **D-04:** Keep the poster thumbnail visible until the embed can actually play (no black/loading flash), THEN reveal the playing embed. On mouse-leave / blur, apply a short (~150ms) grace period before tearing the iframe down.
- **D-05:** Previews are ALWAYS muted; audio is reachable only on `/watch/[id]` (HOVER-04).
- **D-06:** `prefers-reduced-motion: reduce` → no preview ever instantiates; card stays a static poster, click/tap still navigates (HOVER-02). `CarouselRow.svelte` already reads this via `matchMedia` — extend that signal, don't add a second detector.
- **D-07:** Touch / no-hover devices → tap navigates straight to `/watch/[id]`, no preview, no stuck/broken state (HOVER-03). Gate on a hover/pointer-capability signal (`(hover: hover) and (pointer: fine)`), not viewport width.
- **D-08 (non-regression gate):** Initial home render must still ship ZERO eager iframes — previews instantiated only on hover/focus intent (QUAL-03). Hard verification gate.

### Claude's Discretion
- Exact mechanism for muted-autoplay on the source-agnostic `video.embed` URL (query-param augmentation vs player postMessage API) — researcher/planner decides per provider.
- Concurrency handling if focus + pointer could trigger two previews at once (single-active-preview enforcement).
- Whether the delay timer/teardown logic lives in VideoCard vs a small composable/util.
- Exact transition (crossfade vs cut) from poster to playing embed, within the no-layout-shift constraint.

### Deferred Ideas (OUT OF SCOPE)
- "Continue watching" / recently-viewed rail (HOME-V2-02).
- Cinematic ambient video hero (HOME-V2-03).
- Catalog search (DISC-V2-01) and featured/pinned work (DISC-V2-02).
- Per-video dedicated preview clips (mp4/webm) — reuse real embeds only.
- Hover preview on `/work` grid and `/watch` rail — excluded this phase by D-03.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| HOVER-01 | Hover OR keyboard-focus a carousel card lazy-instantiates and muted-autoplays the video's real Vimeo/YouTube embed after a short intent delay; moving away tears it down and restores the poster | §Architecture Pattern 1 (intent timer), Pattern 2 (source-agnostic autoplay URL), Pattern 3 (mount/teardown) |
| HOVER-02 | `prefers-reduced-motion: reduce` → no preview, card stays static poster | §Architecture Pattern 4 (thread reduceMotion prop from CarouselRow); Pitfall 4 |
| HOVER-03 | Touch / no-hover → tap navigates as before, no preview, no stuck state | §Architecture Pattern 5 (capability gate, SSR-safe); Pitfall 2 |
| HOVER-04 | Previews always muted; audio only on watch page | §Pattern 2 (muted=1 / mute=1 always appended); Pitfall 1 |
| D-08 / QUAL-03 | Initial render ships ZERO eager iframes | §Validation Architecture (iframe-absence assertion identical to existing CarouselRow QUAL-03 test) |
</phase_requirements>

## Summary

This is a **layered enhancement** on an already-correct component pair. `VideoCard.svelte` (the single, no-variant card) and `CarouselRow.svelte` (the only opt-in surface) are both already Svelte 5 runes, SSR/prerender-safe, and the codebase already has every primitive this phase needs: the `eager`/`class` additive-prop pattern (D-03a), a `reduceMotion` $state in CarouselRow from `matchMedia` (D-06), a proven source-agnostic `video.embed` lazy iframe on the watch page, and Phase 4 preconnect/dns-prefetch warm-up to mirror. **No new dependency is required** — this is pure Svelte/web-platform code reusing `videos.json`.

The two genuinely new technical pieces are: (1) **muted-autoplay across both providers via a bare iframe URL** — Vimeo wants `autoplay=1&muted=1`, YouTube wants `autoplay=1&mute=1&playsinline=1`; both providers REQUIRE muted for programmatic autoplay (browser policy), which is fortunate because HOVER-04 requires muted anyway; and (2) **hover/focus intent + delay + grace-teardown lifecycle in runes** — handled with `setTimeout`/`clearTimeout` and `$effect` return-cleanup so timers never leak on destroy. The current `videos.json` embed URLs are clean (no query strings) but the URL builder MUST merge defensively (use `URL`/`URLSearchParams`) because the schema permits private-hash/query URLs and future records may add them.

The hard constraint is **D-08 zero-eager-iframe non-regression**: the `<iframe>` element must be created ONLY after intent fires. This is enforced structurally with `{#if active}` gating and is directly testable in jsdom (the existing CarouselRow test already asserts `querySelectorAll('iframe').length === 0` on initial render). jsdom cannot prove real playback, so Validation Architecture targets URL-param correctness, iframe-absence-until-intent, capability/reduced-motion gating, and teardown — not pixel playback.

**Primary recommendation:** Add a single additive boolean prop (`preview`) to `VideoCard`; build the autoplay URL with `URLSearchParams` (provider-detected from `video.source`); manage intent via `setTimeout`(500ms)/grace(150ms) with `$effect` cleanup; gate on a capability `$derived`/prop (`(hover:hover) and (pointer:fine)`) AND the existing `reduceMotion` signal threaded down from CarouselRow; render the `<iframe>` only inside `{#if active}` absolutely positioned over the poster. No new libraries.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Svelte | 5 (runes) | Component reactivity, `$state`/`$derived`/`$effect`, prop API | Already the project stack; runes give clean timer cleanup via `$effect` return |
| SvelteKit | 2.x + `adapter-static` | Static prerender, `$app/paths` base | Already the project stack; base-path-safe links already wired |
| Tailwind v4 | 4.x | `aspect-video`, `absolute inset-0`, transition/opacity utilities for the in-place swap | Already the project stack; D-02 in-place swap uses only existing utilities |

**No new runtime dependency.** Do NOT add `@vimeo/player`, the YouTube IFrame API JS, `lite-youtube`, or any hover-intent npm package. The web-platform primitives (iframe URL params, `setTimeout`, `matchMedia`, `URLSearchParams`) cover every requirement, and adding the provider JS APIs would (a) re-introduce eager third-party script weight that fights D-08/QUAL-03 and (b) require provider-specific code paths the source-agnostic URL approach avoids.

### Supporting (already present — reuse, do not re-add)
| Asset | Location | Purpose | Reuse For |
|-------|----------|---------|-----------|
| `reduceMotion` $state | `CarouselRow.svelte` (matchMedia) | reduced-motion signal | D-06 — thread DOWN to VideoCard as a prop (don't re-detect) |
| preconnect/dns-prefetch hints | `watch/[id]/+page.svelte` `<svelte:head>` | warm Vimeo+YouTube connections | mirror onto the home page `<svelte:head>` so first hover connects fast |
| source-agnostic `video.embed` lazy iframe | `watch/[id]/+page.svelte` | proven iframe pattern | base for the preview iframe (add autoplay/mute params + absolute positioning) |
| `eager` / `class` additive props | `VideoCard.svelte` | the no-variant extension pattern | template for the new `preview` prop (D-03a) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| URL query-param autoplay | `@vimeo/player` + YouTube IFrame API postMessage | Provider-specific code, eager script weight, more state to track "playable"; rejected — fights D-08 and the source-agnostic design |
| `<iframe>` real embed | Pre-encoded mp4/webm preview clips | Explicitly OUT OF SCOPE (would require encoding ~56 clips; breaks "reuse videos.json only") |
| Thread `reduceMotion` as prop | Re-run `matchMedia` inside VideoCard | Duplicate detector contradicts D-06 ("extend that signal, don't add a second detector") |

**Installation:** None. No `pnpm add`.

## Architecture Patterns

### Recommended Structure (additive — no new files required, one optional util)
```
src/lib/components/
├── VideoCard.svelte      # add additive `preview` boolean prop + intent/teardown + gated <iframe>
├── CarouselRow.svelte    # pass preview={canPreview} (capability && !reduceMotion) to each card
└── previewUrl.ts         # OPTIONAL small util: buildPreviewUrl(video) → autoplay/mute URL (testable in isolation)
```
Putting the URL builder in a tiny pure module (`previewUrl.ts`) is recommended: it makes the Vimeo-vs-YouTube param logic unit-testable without mounting a component (mirrors `_pressCredits.test.ts` / `_pbsCollectionUrl.test.ts` pure-helper test idiom already in the repo). The intent-timer logic is small enough to live inline in VideoCard (Claude's Discretion D — inline is fine; a composable is optional).

### Pattern 1: Hover/Focus Intent Timer with `$effect` Cleanup (D-01, D-04)
**What:** A single `setTimeout` (≈500ms) arms on `pointerenter`/`focusin`; a separate short grace `setTimeout` (≈150ms) arms on `pointerleave`/`focusout` before teardown. Entering during the grace window cancels teardown.
**When to use:** On the card root (the `<a>` or its wrapping element) inside CarouselRow-driven cards only (gated by `preview`).
**Key rule:** Store timer IDs in a `$effect`-scoped or component-scoped variable and ALWAYS clear them in the `$effect` return cleanup so a component destroyed mid-delay (e.g., row re-render, navigation) leaves no dangling timer or orphaned iframe.
```svelte
<!-- Source: Svelte docs $effect (svelte.dev/docs/svelte/$effect) — return = teardown on destroy/re-run -->
<script lang="ts">
  let { video, preview = false }: Props = $props();
  let active = $state(false);          // true = show the iframe
  let enterTimer: ReturnType<typeof setTimeout> | undefined;
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;

  function arm() {                      // pointerenter / focusin
    if (!preview) return;              // gate: never even arm when disabled
    clearTimeout(leaveTimer);
    enterTimer = setTimeout(() => (active = true), 500);   // D-01
  }
  function disarm() {                   // pointerleave / focusout
    clearTimeout(enterTimer);
    leaveTimer = setTimeout(() => (active = false), 150);  // D-04 grace
  }

  $effect(() => () => {                 // teardown on destroy — no leaks
    clearTimeout(enterTimer);
    clearTimeout(leaveTimer);
  });
</script>
```
**Note (Claude's Discretion — concurrency):** Because `arm`/`disarm` toggle a single boolean and clear the opposite timer, a focus+pointer double-trigger on the SAME card converges to one `active`. Single-active-preview ACROSS cards (only one row card playing at a time) is OPTIONAL — pointer can only hover one card at a time; keyboard focus is single by definition. A module-level "current active card" is not required for v1.1; the per-card boolean is sufficient.

### Pattern 2: Source-Agnostic Muted-Autoplay URL (HOVER-01, HOVER-04, D-05)
**What:** Build the preview `src` by merging autoplay/mute params into `video.embed`, choosing params by `video.source`. Use `URL`/`URLSearchParams` so existing query strings/private hashes are preserved (merge, not blind append).
**When to use:** Only to compute the iframe `src` AFTER `active` is true.
**Provider params (verified against provider docs/help center, 2025):**
- **Vimeo** (`player.vimeo.com/video/...`): `autoplay=1&muted=1` (and recommended `loop=1`; optional `controls=0`). "Autoplaying videos must be muted." Background mode (`background=1`) auto-mutes + auto-loops + hides controls — a clean single-param option, but it also strips controls entirely; prefer explicit `autoplay=1&muted=1&loop=1` for predictability unless a fully chromeless preview is desired.
- **YouTube** (`youtube.com/embed/VIDEO_ID`): `autoplay=1&mute=1&playsinline=1`. For looping a single video YouTube requires BOTH `loop=1` AND `playlist=VIDEO_ID` (the same id). `controls=0` optional. `rel=0` no longer fully disables related videos (post-2018) — acceptable for a short hover preview.
- **Both providers REQUIRE muted for programmatic autoplay** (Chrome/Safari/Firefox autoplay policy). This aligns perfectly with HOVER-04 — muted is mandatory anyway.
```ts
// Source: developers.google.com/youtube/player_parameters ; help.vimeo.com About Player Parameters
// previewUrl.ts
import type { Video } from '$lib/data';

export function buildPreviewUrl(video: Video): string {
  const url = new URL(video.embed);                 // preserves existing query / private hash
  const p = url.searchParams;
  p.set('autoplay', '1');
  if (video.source === 'vimeo') {
    p.set('muted', '1');                            // Vimeo: muted (HOVER-04)
    p.set('loop', '1');
    // p.set('controls', '0');                      // optional chromeless
  } else {                                          // 'youtube'
    p.set('mute', '1');                             // YouTube: mute (HOVER-04)
    p.set('playsinline', '1');
    p.set('loop', '1');
    const id = url.pathname.split('/').pop();       // /embed/<id>
    if (id) p.set('playlist', id);                  // required for loop=1 on single video
  }
  return url.toString();
}
```
**Why `video.source` not URL sniffing:** the schema is a `discriminatedUnion('source', ...)` (`schema.ts`), so `video.source` is `'vimeo' | 'youtube'` with HIGH reliability — branch on it directly rather than regex-matching the host.

### Pattern 3: In-Place Swap, Poster-Until-Playable, Zero Layout Shift (D-02, D-04, D-08)
**What:** The poster `<img>` stays in the existing `aspect-video` box. When `active`, render an absolutely-positioned `<iframe>` over it inside the SAME box. Keep the poster underneath until the iframe signals readiness, then crossfade/reveal. The `<iframe>` element exists ONLY inside `{#if active}` (D-08).
**"Can it play" signal for a bare iframe:** There is **no reliable cross-provider playable event without the player JS APIs** (which we are deliberately not loading). The practical, verified fallback for D-04 is the **iframe `load` event** (fires when the player document has loaded) optionally + a small fixed delay, then fade the poster out. This is a pragmatic approximation, not a true "first frame painted" signal — document it as such. It satisfies "no black/loading flash" because the poster remains visible (opacity 1) until `load`, and the iframe sits behind it (or at opacity 0) until then.
```svelte
<div class="relative aspect-video overflow-hidden bg-neutral-900">
  <img src={video.thumbnail} alt={video.title} loading={eager ? 'eager' : 'lazy'}
       decoding="async"
       class="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
       class:opacity-0={loaded}        <!-- existing blur-up unchanged when not previewing -->
       class:opacity-100={loaded}
       onload={() => (loaded = true)} />
  {#if active}
    <!-- D-08: iframe element exists ONLY after intent -->
    <iframe
      src={buildPreviewUrl(video)}
      title={video.title}
      tabindex="-1"                      
      aria-hidden="true"                 <!-- preview is decorative; <a> remains the a11y target -->
      allow="autoplay; muted; encrypted-media; picture-in-picture"
      class="absolute inset-0 h-full w-full border-0 transition-opacity duration-300"
      class:opacity-0={!playable}
      class:opacity-100={playable}
      onload={() => (playable = true)}   <!-- D-04 practical readiness signal -->
    ></iframe>
  {/if}
</div>
```
**Layout-shift proof:** both `<img>` and `<iframe>` are `absolute inset-0` inside the fixed `aspect-video` box — the box's intrinsic size is unchanged whether or not the iframe exists, so adding/removing the iframe causes NO reflow (CLS = 0). No card scale, no overlay (D-02).
**A11y:** the iframe is `aria-hidden="true"` + `tabindex="-1"` so the card's single `<a href=/watch/[id]>` remains the sole interactive/focusable element (preserves Phase 3 single-link + Phase 4 axe-clean structure). The preview adds no new tab stop.

### Pattern 4: Threading reduced-motion DOWN (D-06, HOVER-02)
**What:** CarouselRow ALREADY computes `reduceMotion` via `matchMedia`. Compute the per-card enable flag in CarouselRow and pass it as the `preview` prop value — VideoCard does NOT detect reduced-motion itself.
```svelte
<!-- CarouselRow.svelte -->
<VideoCard {video} eager={eager && idx < 5} preview={canPreview}
           class="snap-start shrink-0 w-[70vw] sm:w-64 md:w-72 lg:w-80" />
```
where `canPreview = $derived(hoverCapable && !reduceMotion)`. When `reduceMotion` is true, `preview` is false for every card → VideoCard never arms a timer, never mounts an iframe (HOVER-02 satisfied at the source). Click/tap navigation is the existing `<a>` and is untouched.

### Pattern 5: Capability Gate, SSR/Prerender-Safe (D-07, HOVER-03)
**What:** Detect `(hover: hover) and (pointer: fine)` via `matchMedia` INSIDE an `$effect` (browser-only), exactly like CarouselRow's existing reduced-motion detection — never at module/top-of-`<script>` scope (no `window` on the server/prerender).
```svelte
<!-- CarouselRow.svelte — extend the EXISTING $effect that already reads matchMedia -->
let hoverCapable = $state(false);
$effect(() => {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    reduceMotion  = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    hoverCapable  = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }
  measure();
});
let canPreview = $derived(hoverCapable && !reduceMotion);
```
**SSR/prerender default is `false`** → the prerendered HTML and first paint contain NO iframe and NO preview wiring (touch devices that never run the effect, or that report `hover: none`, stay at `false`). Tap still hits the `<a>` and navigates (HOVER-03). No stuck state is possible because the iframe is never created when `preview` is false.

### Anti-Patterns to Avoid
- **Re-detecting reduced-motion or hover capability inside VideoCard** — violates D-06; duplicates state; risk of drift. Thread props down from CarouselRow.
- **Forking VideoCard or adding a default-on behavior** — violates D-03a; `/work` and `/watch` rail must render byte-identical to today. The `preview` prop MUST default to `false`.
- **Eagerly rendering the iframe with `hidden`/`display:none` and toggling visibility** — violates D-08 (the iframe ELEMENT would exist on initial render and would start network/playback). Use `{#if active}` so the element does not exist until intent.
- **Blind string concat `video.embed + '?autoplay=1'`** — breaks any URL that already has a `?` (private hash, future params). Use `URL`/`URLSearchParams` (merge).
- **`window.matchMedia` at top of `<script>`** — crashes prerender (no `window`). Always inside `$effect`/handlers (project convention, see CarouselRow header comment).
- **Adding the provider player JS (`@vimeo/player`, YT IFrame API)** — reintroduces eager third-party script, contradicts the zero-eager-weight spirit of QUAL-03; the URL-param approach needs none.
- **Unmuted autoplay** — both browser policy AND HOVER-04 forbid it; muted is mandatory, not optional.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Merge autoplay params into an embed URL | Manual `indexOf('?')` / string concat | `new URL()` + `URLSearchParams.set()` | Correctly handles existing query strings, private hashes, encoding; idempotent (`set` overwrites) |
| Timer cleanup on destroy | Manual `onMount`/`onDestroy` bookkeeping | `$effect(() => () => clearTimeout(...))` | Svelte 5 runs the returned teardown on destroy AND re-run; one place, no leaks |
| Reduced-motion / hover detection | New detector in VideoCard | Reuse CarouselRow's existing `matchMedia` $effect | D-06 mandates one signal; less code, no drift |
| Provider "playable" detection | YT/Vimeo postMessage player API | iframe `load` event (documented approximation) | Avoids loading provider JS; sufficient for poster-until-load reveal (D-04) |

**Key insight:** Every hard part of this phase already has a proven in-repo answer (additive prop, matchMedia $effect, source-agnostic lazy iframe, preconnect warm-up). The only net-new code is a ~15-line URL builder and a ~20-line intent-timer block. Resist pulling in any library or provider SDK.

## Runtime State Inventory

> Greenfield-feature phase (no rename/refactor/migration). Inventory not applicable. No stored data, live-service config, OS-registered state, secrets, or build artifacts are renamed or migrated by this phase. The embed URLs in `videos.json` are READ unchanged; nothing is written or migrated. Verified by: this phase only adds an opt-in prop + client-side preview behavior; `videos.json`, deploy config, and CNAME/BASE_PATH are untouched.

## Common Pitfalls

### Pitfall 1: Autoplay silently fails when not muted
**What goes wrong:** Preview iframe loads but never plays.
**Why it happens:** Chrome/Safari/Firefox block programmatic autoplay with sound; both Vimeo (`muted=1`) and YouTube (`mute=1`) require the mute flag.
**How to avoid:** ALWAYS append the provider mute param (Pattern 2). This is required by browser policy AND by HOVER-04 — they coincide.
**Warning signs:** Preview shows a play button / stays paused; works only after a user gesture.

### Pitfall 2: `window`/`matchMedia` at module or top-of-`<script>` scope crashes prerender
**What goes wrong:** `adapter-static` prerender throws `window is not defined` / `matchMedia is not a function`.
**Why it happens:** Prerender runs in Node; the capability/reduced-motion detection touches `window`.
**How to avoid:** Detect only inside `$effect` (CarouselRow already does this — extend the SAME effect). SSR default `false` ships an iframe-free, preview-free first paint.
**Warning signs:** `pnpm build` fails during prerender; CarouselRow.test.ts already guards matchMedia under jsdom — mirror that guard.

### Pitfall 3: iframe element rendered (hidden) on initial paint → D-08 regression
**What goes wrong:** Initial home render ships an iframe (even `display:none`), failing the zero-eager-iframe gate and starting a network/player connection.
**Why it happens:** Using CSS visibility toggling instead of conditional rendering.
**How to avoid:** `{#if active}` around the `<iframe>` — the element does not exist until intent fires. The existing `CarouselRow.test.ts` `iframe.length === 0` assertion is the regression tripwire; extend it to assert iframe-absence even when `preview` is passed but no hover has occurred.
**Warning signs:** `querySelectorAll('iframe').length > 0` on a freshly mounted row.

### Pitfall 4: Reduced-motion still arms a timer / brief preview flash
**What goes wrong:** A preview briefly mounts before reduced-motion is checked.
**Why it happens:** Checking reduced-motion inside the timer callback instead of gating arming.
**How to avoid:** Thread `preview` (already `hoverCapable && !reduceMotion`) from CarouselRow; `arm()` returns immediately when `!preview`. The timer never starts.
**Warning signs:** Any iframe appears under `prefers-reduced-motion: reduce`.

### Pitfall 5: Timer leak / orphaned iframe on row re-render or navigation
**What goes wrong:** Card destroyed during the 500ms delay leaves a pending timeout that sets `active=true` on a dead component, or an iframe keeps a player connection alive.
**Why it happens:** No teardown.
**How to avoid:** `$effect(() => () => { clearTimeout(enterTimer); clearTimeout(leaveTimer); })`. `{#if active}` removal also tears the iframe out of the DOM, dropping the player connection.
**Warning signs:** Console warnings about state set after unmount; lingering Vimeo/YouTube network activity after leaving home.

### Pitfall 6: YouTube `loop=1` does nothing without `playlist`
**What goes wrong:** YouTube preview plays once and stops.
**Why it happens:** Single-video loop requires `playlist=<same id>` alongside `loop=1`.
**How to avoid:** Pattern 2 sets `playlist` to the path-extracted id for YouTube. (Vimeo loops with just `loop=1`.)
**Warning signs:** YouTube preview ends and shows the end screen during a long hover.

## Code Examples

### Source-agnostic preview URL (verified params)
See Pattern 2 `buildPreviewUrl` — Vimeo `autoplay=1&muted=1&loop=1`; YouTube `autoplay=1&mute=1&playsinline=1&loop=1&playlist=<id>`. Merged via `URL`/`URLSearchParams`.

### Intent timer with guaranteed cleanup
See Pattern 1 — `setTimeout(500)` arm, `setTimeout(150)` grace, `$effect` return clears both.

### Zero-layout-shift in-place swap
See Pattern 3 — poster + iframe both `absolute inset-0` in the existing `aspect-video` box; iframe gated by `{#if active}`.

### Preconnect warm-up (mirror Phase 4 watch page onto home)
```svelte
<!-- Source: src/routes/watch/[id]/+page.svelte D-10 — same two origins, crossorigin required -->
<svelte:head>
  <link rel="preconnect" href="https://player.vimeo.com" crossorigin="" />
  <link rel="dns-prefetch" href="https://player.vimeo.com" />
  <link rel="preconnect" href="https://www.youtube.com" crossorigin="" />
  <link rel="dns-prefetch" href="https://www.youtube.com" />
</svelte:head>
```
Add to the home route's `+page.svelte` `<svelte:head>` so the first hover's iframe connects fast. Absolute origins are NOT base-path affected (do not prefix with `base`). This is a hint only — it ships NO iframe and does not violate D-08.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Provider JS player SDKs for autoplay control | Plain iframe URL params (`autoplay`/`mute(d)`/`playsinline`) | Long stable | No JS dependency; works for source-agnostic embeds |
| YouTube `modestbranding=1` | Deprecated, no effect | ~2023 | Don't rely on it; omit |
| YouTube `rel=0` fully hides related | Only restricts to same channel post-2018 | Sep 2018 | Acceptable for short hover preview; don't depend on it |
| Svelte 4 `onMount`/`onDestroy` timer cleanup | `$effect` return-function teardown | Svelte 5 | One-place cleanup, runs on destroy and re-run |

**Deprecated/outdated:**
- YouTube `modestbranding` — has no effect; omit.
- Manual onMount/onDestroy for timers — use `$effect` cleanup (project is already Svelte 5 runes throughout).

## Open Questions

1. **True "playable" frame signal for a bare iframe**
   - What we know: no cross-provider event exists without the player JS APIs (which we're not loading).
   - What's unclear: exact moment the first video frame paints.
   - Recommendation: use the iframe `load` event (+ optional small fixed delay) to fade the poster out (D-04). Document it as a pragmatic approximation; it satisfies "no black/loading flash" because the poster stays visible until `load`. Acceptable for v1.1.

2. **Vimeo `background=1` vs explicit `autoplay=1&muted=1&loop=1`**
   - What we know: `background=1` auto-mutes, auto-loops, and hides ALL controls/chrome (cleanest visual) but removes any control affordance.
   - What's unclear: design preference (chromeless vs minimal controls) — this is Claude's Discretion (transition/feel).
   - Recommendation: default to explicit `autoplay=1&muted=1&loop=1` for predictable parity with YouTube; planner/designer may switch Vimeo to `background=1` if a fully chromeless hover is preferred. Either is fine for HOVER-01/04.

3. **Single-active-preview across cards**
   - What we know: pointer can hover only one card; keyboard focus is singular.
   - What's unclear: whether a row re-render edge case could leave two `active`.
   - Recommendation: per-card boolean is sufficient for v1.1 (Claude's Discretion); a module-level active-card guard is optional polish, not required.

## Validation Architecture

> Nyquist validation is ENABLED (`workflow.nyquist_validation: true`). This section lets a VALIDATION.md be derived.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest + @testing-library/svelte (`mount`/`unmount` from `svelte`) + vitest-axe |
| Config file | `vitest-setup-ui.ts` (single ui-project setup; registers vitest-axe) |
| Quick run command | `pnpm test src/lib/components/VideoCard.test.ts` (or `... CarouselRow.test.ts`) |
| Full suite command | `pnpm test` |

### jsdom Limits (what we CANNOT assert)
jsdom has no layout and no real media: it cannot prove the video actually plays, cannot measure scroll geometry, and does not paint frames. Validation therefore targets **structure, attributes, URL correctness, conditional presence, and gating logic** — NOT pixel playback. (Same posture as the existing CarouselRow/VideoCard tests, which already document this.)

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| D-08/QUAL-03 | No `<iframe>` on initial render — even when `preview={true}` is passed but no hover/focus has fired | component | `pnpm test src/lib/components/VideoCard.test.ts` — assert `host.querySelectorAll('iframe').length === 0` after mount with `preview:true` | ✅ extend VideoCard.test.ts (mirror existing CarouselRow iframe-absence test) |
| HOVER-01 | `buildPreviewUrl(vimeo)` → has `autoplay=1` & `muted=1` & `loop=1`; `buildPreviewUrl(youtube)` → `autoplay=1` & `mute=1` & `playsinline=1` & `loop=1` & `playlist=<id>` | unit | `pnpm test src/lib/components/previewUrl.test.ts` | ❌ Wave 0 — new `previewUrl.test.ts` (pure-helper idiom, no mount) |
| HOVER-01 | URL builder MERGES (preserves existing query/private hash, doesn't double `?`) | unit | same as above — assert against an embed URL seeded with `?h=abc` | ❌ Wave 0 — `previewUrl.test.ts` |
| HOVER-01 | After arm + fake-timer advance ≥500ms, an `<iframe>` exists with `src` = built preview URL; after disarm + ≥150ms it is removed | component | `pnpm test ...VideoCard.test.ts` using `vi.useFakeTimers()` + dispatch `pointerenter`/`pointerleave` (+ `focusin`/`focusout`) | ❌ Wave 0 — extend VideoCard.test.ts |
| HOVER-02 | `preview={false}` (reduced-motion path) → arming does NOTHING; no iframe ever after pointerenter + timer advance | component | `pnpm test ...VideoCard.test.ts` mount `preview:false`, fire pointerenter, advance timers, assert 0 iframes | ❌ Wave 0 — extend VideoCard.test.ts |
| HOVER-02 | CarouselRow passes `preview=false` to all cards when `reduceMotion` true | component | `pnpm test ...CarouselRow.test.ts` — stub `matchMedia` reduced-motion=true, assert no card arms (0 iframes after simulated hover) | ❌ Wave 0 — extend CarouselRow.test.ts (matchMedia already stubbed there) |
| HOVER-03 | Capability gate: when `(hover:hover) and (pointer:fine)` is false, CarouselRow passes `preview=false`; the card `<a href=/watch/[id]>` is unchanged and is the sole anchor | component | `pnpm test ...CarouselRow.test.ts` — stub matchMedia hover=false; assert 0 iframes after hover + single `<a>` per card still present | ❌ Wave 0 — extend CarouselRow.test.ts |
| HOVER-03 | SSR/prerender-safe: no `window` access at module/script scope (build doesn't break) | smoke | `pnpm build` (prerender) green | ✅ existing build pipeline |
| HOVER-04 | Preview URL is ALWAYS muted — `muted=1` (vimeo) / `mute=1` (youtube) present for every video | unit | `previewUrl.test.ts` — iterate fixtures, assert mute flag present for all | ❌ Wave 0 — `previewUrl.test.ts` |
| A11y non-regression | Preview iframe is `aria-hidden` + `tabindex=-1`; card still single `<a>`; axe structural pass (contrast disabled, iframes:false on the active state) | component | `pnpm test ...VideoCard.test.ts` — axe on active-preview state | ❌ Wave 0 — extend VideoCard.test.ts (reuse existing axe idiom) |

### Sampling Rate
- **Per task commit:** `pnpm test src/lib/components/previewUrl.test.ts src/lib/components/VideoCard.test.ts` (quick — the two most-touched files)
- **Per wave merge:** `pnpm test` (full suite — catches CarouselRow + watch-page non-regression)
- **Phase gate:** Full suite green AND `pnpm build` (prerender) green before `/gsd:verify-work`. The D-08 iframe-absence assertion is the hard gate.

### Wave 0 Gaps
- [ ] `src/lib/components/previewUrl.test.ts` — covers HOVER-01 (param correctness + merge) and HOVER-04 (always muted); pure helper, no mount (mirror `_pressCredits.test.ts`)
- [ ] Extend `src/lib/components/VideoCard.test.ts` — covers D-08 (iframe absent until intent, even with `preview:true`), HOVER-01 (intent→iframe with fake timers), HOVER-02 (preview:false never arms), a11y (aria-hidden/tabindex/single-anchor)
- [ ] Extend `src/lib/components/CarouselRow.test.ts` — covers HOVER-02 (reduceMotion→preview false) and HOVER-03 (hover-capability false→preview false); matchMedia is already stubbed in this file
- [ ] Framework install: none — Vitest + testing-library + vitest-axe already present

*(`previewUrl.ts` recommended so HOVER-01/04 URL logic is unit-testable without a component mount. If the planner keeps the URL builder inline in VideoCard, the param assertions move into VideoCard.test.ts against the rendered iframe `src`.)*

## Sources

### Primary (HIGH confidence)
- In-repo source (read directly): `VideoCard.svelte`, `CarouselRow.svelte`, `watch/[id]/+page.svelte`, `schema.ts`, `index.ts`, `videos.json` (embed formats), `VideoCard.test.ts`, `CarouselRow.test.ts`, `config.json` — established patterns, prop API, test idioms, embed URL shapes.
- developers.google.com/youtube/player_parameters — YouTube embed params (autoplay, playsinline, controls, loop+playlist, rel/modestbranding status).
- help.vimeo.com "About Player Parameters" / "About embedding background and Chromeless videos" — Vimeo `autoplay=1&muted=1`, `background=1`, "autoplaying videos must be muted", browser autoplay restrictions.
- svelte.dev/docs/svelte/$effect — `$effect` return-function teardown runs on destroy and before re-run (timer cleanup pattern).

### Secondary (MEDIUM confidence)
- Vimeo Help Center autoplay-restrictions article + studiok40 (Chrome param-conflict) — corroborate muted-required-for-autoplay across Chrome/Safari/Firefox.

### Tertiary (LOW confidence)
- None relied upon for load-bearing claims.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — no new deps; all primitives already in repo.
- Architecture: HIGH — every pattern maps to an existing in-repo precedent (additive prop, matchMedia $effect, source-agnostic iframe, preconnect).
- Provider autoplay params: HIGH — verified against YouTube + Vimeo official docs/help center; embed URL shapes confirmed from `videos.json`.
- Pitfalls: HIGH — derived from browser autoplay policy, SSR/prerender constraints already documented in CarouselRow, and the existing D-08 test.
- "Playable" signal: MEDIUM — iframe `load` is a documented pragmatic approximation, not a true first-frame event (Open Question 1).

**Research date:** 2026-06-16
**Valid until:** ~2026-07-16 (stable domain; YouTube/Vimeo embed params change rarely — re-verify only if a provider deprecates a param).
