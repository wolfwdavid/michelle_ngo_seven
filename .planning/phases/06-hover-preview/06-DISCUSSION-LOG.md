# Phase 6: Hover Preview - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-16
**Phase:** 06-hover-preview
**Areas discussed:** Hover-intent delay, Preview presentation, Where previews apply, Load & teardown feel

---

## Hover-intent delay

| Option | Description | Selected |
|--------|-------------|----------|
| ~500ms | YouTube-style intent delay; ignores fly-by scanning, still responsive | ✓ |
| ~250ms snappy | Near-immediate; can fire previews unintentionally while moving across cards | |
| ~800ms deliberate | Only on settled hover; calmest but can feel unresponsive | |

**User's choice:** ~500ms (recommended)
**Notes:** Same trigger applies to keyboard focus/blur for mouse-free operability.

---

## Preview presentation

| Option | Description | Selected |
|--------|-------------|----------|
| In-place swap | Embed replaces thumbnail inside the card's 16:9 box; no layout shift | ✓ |
| In-place + subtle zoom | Same swap plus slight card scale-up (suppressed under reduced-motion) | |
| Expand / overlay | Netflix-style growing preview; fights scroll-snap layout | |

**User's choice:** In-place swap (recommended)
**Notes:** No layout shift; keeps scroll-snap track + edge fades intact.

---

## Where previews apply

| Option | Description | Selected |
|--------|-------------|----------|
| Home carousels only | Signature surface; /work + /watch rail stay static | ✓ |
| Home + /work grid | Both browse surfaces preview; watch rail stays static | |
| Everywhere VideoCard appears | Home + /work + /watch rail; risks two videos at once | |

**User's choice:** Home carousels only (recommended)
**Notes:** Drives D-03a — preview must be opt-in via an additive prop from CarouselRow, preserving the shared "no-variants" VideoCard.

---

## Load & teardown feel

| Option | Description | Selected |
|--------|-------------|----------|
| Poster until playable + grace | No black flash; ~150ms leave grace to avoid reload thrash | ✓ |
| Immediate swap + grace | Swap right away (may flash black/loading), same leave grace | |
| Instant teardown | Poster until playable, but tear down the instant pointer leaves | |

**User's choice:** Poster until playable + ~150ms grace (recommended)

---

## Claude's Discretion

- Muted-autoplay mechanism on the source-agnostic `video.embed` (query params vs player API)
- Single-active-preview concurrency (focus + pointer)
- Where the timer/teardown logic lives (VideoCard vs composable)
- Poster→embed transition style (crossfade vs cut) within the no-layout-shift constraint

## Deferred Ideas

- "Continue watching" rail, ambient video hero, catalog search, featured/pinned work — future milestone (v2 backlog)
- Per-video preview clips — out of scope (reuse real embeds)
- Hover preview on /work grid and /watch rail — excluded by D-03 this phase
