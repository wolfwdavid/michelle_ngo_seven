# Phase 6: Hover Preview - Context

**Gathered:** 2026-06-16
**Status:** Ready for planning

<domain>
## Phase Boundary

When a visitor hovers (or keyboard-focuses) a carousel card on the home page, that card lazy-instantiates and muted-autoplays the video's real Vimeo/YouTube embed after a short intent delay; leaving restores the static poster. Covers HOVER-01..04. This phase clarifies HOW the preview feels and where it applies — it does NOT add new browse/search/playback capabilities.

</domain>

<decisions>
## Implementation Decisions

### Hover-intent timing
- **D-01:** ~500ms hover-intent delay before the preview starts (YouTube-style). Long enough that scanning across a row doesn't fire previews, short enough to feel responsive. The same trigger applies to keyboard focus (focus → after delay, preview; blur → restore) so the feature is operable without a mouse (HOVER-01).

### Preview presentation
- **D-02:** In-place swap — the embed replaces the thumbnail *inside the card's existing `aspect-video` 16:9 box*. NO layout shift, NO card scale/zoom, NO expand/overlay. This keeps the horizontal scroll-snap track and edge fades intact. (Expand/Netflix-style was explicitly rejected as it fights the carousel layout.)

### Where previews apply
- **D-03:** Home carousels ONLY. The `/work` grid and the `/watch` related-rail keep their fast static thumbnails (no preview, no second video playing beside the watch-page player).
- **D-03a (integration constraint):** `VideoCard.svelte` is ONE shared component with NO variants (locked Phase 3 decision). Hover preview MUST be **opt-in via an additive prop** passed only by `CarouselRow.svelte` (consistent with the existing additive `eager` / `class` props) — NOT a forked card and NOT a global change to VideoCard's default behavior. Surfaces that don't pass the prop render exactly as today.

### Load & teardown feel
- **D-04:** Keep the poster thumbnail visible until the embed can actually play (no black/loading flash), THEN reveal the playing embed. On mouse-leave / blur, apply a short (~150ms) grace period before tearing the iframe down, so quickly sweeping back across a card doesn't reload it.

### Guardrails (carried from milestone requirements — locked, not re-decided)
- **D-05:** Previews are ALWAYS muted; audio is reachable only on the `/watch/[id]` page (HOVER-04).
- **D-06:** `prefers-reduced-motion: reduce` → no preview ever instantiates; the card stays a static poster and click/tap still navigates (HOVER-02). `CarouselRow.svelte` already reads this via `matchMedia` — extend that signal, don't add a second detector.
- **D-07:** Touch / no-hover devices → tap navigates straight to `/watch/[id]`, no preview instantiated, no stuck/broken preview state (HOVER-03). Gate on a hover/pointer-capability signal (e.g. `(hover: hover) and (pointer: fine)`), not on viewport width.
- **D-08 (non-regression gate):** The initial home render must still ship ZERO eager iframes — previews are instantiated only on hover/focus intent (QUAL-03). This is a hard verification gate for the phase.

### Claude's Discretion
- Exact mechanism for muted-autoplay on the source-agnostic `video.embed` URL (query-param augmentation like `autoplay=1&muted=1`/`mute=1` vs player postMessage API) — researcher/planner decides per Vimeo/YouTube.
- Concurrency handling if focus + pointer could trigger two previews at once (single-active-preview enforcement).
- Whether the delay timer/teardown logic lives in VideoCard vs a small composable/util.
- Exact transition (crossfade vs cut) from poster to playing embed, within the no-layout-shift constraint.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external specs/ADRs exist — requirements are captured in the planning docs and the existing component source. The authoritative references for this phase:

### Requirements & milestone scope
- `.planning/REQUIREMENTS.md` — HOVER-01..04 definitions, v1.1 Out-of-Scope (no per-video clips, no unmuted/mobile hover)
- `.planning/PROJECT.md` §"Current Milestone: v1.1 Hover Preview" — goal + non-regression constraint
- `.planning/ROADMAP.md` §"Phase 6: Hover Preview" — goal + 6 success criteria (incl. zero-eager-iframe gate)

### Code to extend (the integration surface)
- `src/lib/components/VideoCard.svelte` — the shared card; has `loaded` rune, `eager`/`class` additive props, single `<a href=/watch/[id]>`, `group-hover` treatment. Preview prop goes here (D-03a).
- `src/lib/components/CarouselRow.svelte` — the only surface that opts in; already detects `prefers-reduced-motion` via `matchMedia` (reuse for D-06).
- `src/routes/watch/[id]/+page.svelte` — reference for the source-agnostic `video.embed` iframe pattern (lazy, `src===video.embed`) and the Phase 4 preconnect/dns-prefetch warm-up to mirror.
- `src/lib/data` (`Video` type) — `video.embed`, `video.thumbnail`, `video.id` fields the preview uses.

### Accessibility baseline to preserve
- `.planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md` — QUAL-02/03 baselines this phase must not regress.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `VideoCard.svelte`: already has `loaded` $state (blur-up) and additive `eager`/`class` props — the established pattern for extending it without variants. Preview opt-in prop follows the same shape.
- `CarouselRow.svelte`: already has a `reduceMotion` $state from `matchMedia('(prefers-reduced-motion: reduce)')` — the reduced-motion signal for D-06 already exists here.
- Watch page (`watch/[id]/+page.svelte`): proven source-agnostic `video.embed` lazy iframe + Vimeo/YouTube preconnect/dns-prefetch warm-up — mirror its embed handling.

### Established Patterns
- "ONE VideoCard, no variants" (Phase 3) — extend via additive props, never fork (drives D-03a).
- Svelte 5 runes, SSR/prerender-safe: no `window`/`document` at module or top-of-`<script>` scope; DOM only inside `$effect`/handlers (CarouselRow is the template).
- Base-path-safe links via `$app/paths` `base` — preview must not break the existing `/watch/[id]` navigation.

### Integration Points
- `CarouselRow.svelte` renders `<VideoCard {video} eager={...} class="snap-start ..."/>` — this is where the new preview opt-in prop is passed.
- Preview lifecycle (hover/focus intent timer, capability gate, muted embed mount, grace teardown) hangs off VideoCard's `<a>`/card root.

</code_context>

<specifics>
## Specific Ideas

- "YouTube-style preview on hover" is the reference feel — in-place, muted, kicks in on settled hover (~500ms), not on a fly-by.
- Must feel like an enhancement layered on the existing carousel, not a redesign — static thumbnails remain the baseline everywhere else.

</specifics>

<deferred>
## Deferred Ideas

- "Continue watching" / recently-viewed rail (HOME-V2-02) — future milestone.
- Cinematic ambient video hero (HOME-V2-03) — future milestone.
- Catalog search (DISC-V2-01) and featured/pinned work (DISC-V2-02) — future milestone.
- Per-video dedicated preview clips (mp4/webm) — out of scope (reuse real embeds only).
- Hover preview on `/work` grid and `/watch` rail — explicitly excluded this phase by D-03; could be reconsidered in a later milestone if desired.

</deferred>

---

*Phase: 06-hover-preview*
*Context gathered: 2026-06-16*
