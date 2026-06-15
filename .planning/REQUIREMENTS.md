# Requirements: Michelle Ngo — Filmmaker Portfolio (michelle_ngo_seven)

**Defined:** 2026-06-14
**Core Value:** The front page presents Michelle's body of work as an immediately browsable, cinematic, YouTube-style set of carousel rows.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Home (Carousel)

- [x] **HOME-01**: Front page renders work as horizontal carousel rows grouped by category (YouTube home style)
- [x] **HOME-02**: Each carousel row scrolls horizontally via pointer drag/wheel and keyboard, with overflow affordances (arrows/gradient edges)
- [x] **HOME-03**: Each carousel card shows poster/thumbnail, title, and category tag
- [x] **HOME-04**: Clicking a carousel card opens the video on its watch page (`/watch/[id]`)
- [x] **HOME-05**: Home has a hero/intro area above the carousels establishing Michelle's filmmaker identity

### Content (Catalog & Playback)

- [x] **CONT-01**: Video catalog sourced from the curated `videos.json` (Vimeo + YouTube embeds, 8 categories), validated by a Zod schema at build
- [x] **CONT-02**: Videos are grouped by category to populate both the home carousel rows and the Work page
- [x] **CONT-03**: Watch page embeds the correct Vimeo/YouTube player for the selected video with title and metadata

### Pages

- [x] **PAGE-01**: About / Bio page presenting Michelle's background
- [x] **PAGE-02**: Work page — full browsable catalog (grid + category filter) beyond the home carousels
- [x] **PAGE-03**: Press page — press mentions, features, and credits
- [x] **PAGE-04**: Contact page with contact info / form
- [x] **PAGE-05**: Global navigation (top nav + mobile menu) and footer present on every page

### Quality

- [x] **QUAL-01**: Responsive layouts (mobile → desktop) for the home carousels and all pages
- [x] **QUAL-02**: Carousels are keyboard-navigable and the UI meets AA color contrast
- [x] **QUAL-03**: Video embeds lazy-load and do not block carousel scroll or harm LCP

### Deploy

- [x] **DEPL-01**: Static prerendered build via `@sveltejs/adapter-static`
- [x] **DEPL-02**: Automated deploy to GitHub Pages via CI workflow on push to main
- [ ] **DEPL-03**: Serves at custom domain `michellengo.net` (CNAME committed, root base path)

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Home Enhancements

- **HOME-V2-01**: Hover-preview autoplay of video clips in carousel cards (YouTube-style)
- **HOME-V2-02**: "Continue watching" / recently-viewed rail
- **HOME-V2-03**: Cinematic ambient video hero (borrow `_three`'s `HeroAmbient`/`ReelStage`)

### Discovery

- **DISC-V2-01**: Search across the catalog
- **DISC-V2-02**: Featured / pinned work selection on home

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Re-scraping Vimeo/YouTube to rebuild catalog | Reusing curated `videos.json`; can top up later if gaps surface |
| CMS / backend | Static portfolio site only |
| User accounts, comments, dynamic server features | Not core to a portfolio |
| Full-bleed scroll-snap reel as primary home | That's `_three`'s model; `_seven` is card-carousel-first |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| HOME-01 | Phase 2 | Complete |
| HOME-02 | Phase 2 | Complete |
| HOME-03 | Phase 2 | Complete |
| HOME-04 | Phase 2 | Complete |
| HOME-05 | Phase 2 | Complete |
| CONT-01 | Phase 1 | Complete |
| CONT-02 | Phase 2 | Complete |
| CONT-03 | Phase 3 | Complete |
| PAGE-01 | Phase 3 | Complete |
| PAGE-02 | Phase 3 | Complete |
| PAGE-03 | Phase 3 | Complete |
| PAGE-04 | Phase 3 | Complete |
| PAGE-05 | Phase 1 | Complete |
| QUAL-01 | Phase 4 | Complete |
| QUAL-02 | Phase 4 | Complete |
| QUAL-03 | Phase 4 | Complete |
| DEPL-01 | Phase 5 | Complete |
| DEPL-02 | Phase 5 | Complete |
| DEPL-03 | Phase 5 | Pending |

**Coverage:**
- v1 requirements: 19 total
- Mapped to phases: 19 ✓
- Unmapped: 0 ✓

---
*Requirements defined: 2026-06-14*
*Last updated: 2026-06-14 after roadmap creation*
