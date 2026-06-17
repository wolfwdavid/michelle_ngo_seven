# Requirements: Michelle Ngo — Filmmaker Portfolio (michelle_ngo_seven)

**Defined:** 2026-06-16
**Milestone:** v1.1 Hover Preview
**Core Value:** The front page presents Michelle's body of work as an immediately browsable, cinematic, YouTube-style set of carousel rows.

## v1.1 Requirements

Requirements for the Hover Preview milestone. Each maps to a roadmap phase.

### Hover Preview

- [x] **HOVER-01**: Hovering or keyboard-focusing a carousel card lazy-instantiates and muted-autoplays that video's real Vimeo/YouTube embed after a short intent delay; moving away tears the embed down and restores the poster
- [x] **HOVER-02**: When the user has `prefers-reduced-motion: reduce` set, no preview autoplay or motion occurs — the card stays a static poster
- [x] **HOVER-03**: On touch / no-hover devices, a tap navigates to the watch page as before, with no preview instantiated and no stuck/broken preview state
- [x] **HOVER-04**: Hover previews are always muted; audio plays only on the dedicated watch page

## Future Requirements

Deferred to a later milestone. Tracked but not in this roadmap.

### Home Enhancements

- **HOME-V2-02**: "Continue watching" / recently-viewed rail
- **HOME-V2-03**: Cinematic ambient video hero (borrow `_three`'s `HeroAmbient`/`ReelStage`)

### Discovery

- **DISC-V2-01**: Search across the catalog
- **DISC-V2-02**: Featured / pinned work selection on home

## Out of Scope

Explicitly excluded for v1.1. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Per-video dedicated preview clips (mp4/webm) | Would require sourcing/encoding ~56 clips; breaks the "reuse `videos.json` only" constraint. Preview reuses the real embed instead. |
| Unmuted hover preview | Surprise audio is hostile UX; sound stays on the watch page (HOVER-04) |
| Hover preview on mobile/touch | No hover affordance on touch; tap-to-watch is the correct interaction (HOVER-03) |
| Re-scraping Vimeo/YouTube to rebuild catalog | Reusing curated `videos.json`; can top up later if gaps surface |

## Traceability

Which phases cover which requirements. Populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| HOVER-01 | Phase 6 | Complete |
| HOVER-02 | Phase 6 | Complete |
| HOVER-03 | Phase 6 | Complete |
| HOVER-04 | Phase 6 | Complete |

**Coverage:**
- v1.1 requirements: 4 total
- Mapped to phases: 4 ✓
- Unmapped: 0 ✓

---
*Requirements defined: 2026-06-16*
*Last updated: 2026-06-16 — v1.1 roadmap created (all 4 HOVER reqs mapped to Phase 6)*
