# Roadmap: Michelle Ngo — Filmmaker Portfolio (michelle_ngo_seven)

## Milestones

- ✅ **v1.0 MVP** — Phases 1-5 (shipped 2026-06-16) — see [milestones/v1.0-ROADMAP.md](milestones/v1.0-ROADMAP.md)
- 🟡 **v1.1 Hover Preview** — Phase 6 (in progress) — YouTube-style hover-to-preview on carousel cards

## Phases

<details>
<summary>✅ v1.0 MVP (Phases 1-5) — SHIPPED 2026-06-16</summary>

- [x] Phase 1: Fork & Foundation (2/2 plans) — clean `_four`→`_seven` fork, Zod data layer, global chrome
- [x] Phase 2: Carousel Home (4/4 plans) — YouTube-style PBS-first category carousel rows
- [x] Phase 3: Watch & Pages (3/3 plans) — lazy watch page + About/Work/Press/Contact, `/work` filter
- [x] Phase 4: Responsive & Accessibility (5/5 plans) — AA contrast, skip-link/keyboard, lazy embeds
- [x] Phase 5: Deploy (3/3 plans) — static prerender + GitHub Pages CI; DEPL-03 apex cutover dropped

Full details: [milestones/v1.0-ROADMAP.md](milestones/v1.0-ROADMAP.md)

</details>

### v1.1 Hover Preview

- [ ] **Phase 6: Hover Preview** — hovering/focusing a carousel card lazy-instantiates a muted-autoplaying embed, with reduced-motion, touch, and mute guardrails

## Phase Details

### Phase 6: Hover Preview
**Goal**: Carousel cards come alive — a visitor who hovers (or keyboard-focuses) a card sees that card's real Vimeo/YouTube embed lazy-instantiate and muted-autoplay after a short intent delay, giving the home a YouTube-style "preview on hover" feel — without regressing the v1.0 zero-eager-iframe LCP guarantee, and degrading gracefully for reduced-motion and touch users.
**Depends on**: Phase 2 (CarouselRow + VideoCard), Phase 3 (source-agnostic `video.embed` lazy iframe), Phase 4 (QUAL-03 zero-eager-iframe / lazy-embed baseline this milestone must not regress)
**Requirements**: HOVER-01, HOVER-02, HOVER-03, HOVER-04
**Success Criteria** (what must be TRUE):
  1. On a hover-capable device, pointing at a carousel card for a short intent delay swaps the static poster for that video's real Vimeo/YouTube embed playing muted; moving the pointer away tears the embed down and restores the poster (HOVER-01).
  2. Keyboard-focusing a card (Tab) triggers the same muted preview as hover, and blurring it restores the poster — the feature is operable without a mouse (HOVER-01).
  3. With `prefers-reduced-motion: reduce` set, no preview ever instantiates and no motion occurs — every card stays a static poster, and tapping/clicking still navigates to the watch page (HOVER-02).
  4. On touch / no-hover devices, a tap navigates straight to the watch page with no preview instantiated and no stuck or visually broken preview state left behind (HOVER-03).
  5. Every hover/focus preview is muted — no audio plays anywhere on the home page; sound is reachable only on the dedicated watch page (HOVER-04).
  6. The initial home render still ships ZERO eager iframes — previews are instantiated only on hover/focus intent — preserving the v1.0 QUAL-03 LCP / scroll-jank guarantee (non-regression).
**Plans**: 3 plans
- [x] 06-01-PLAN.md — Wave 0: author failing tests (previewUrl.test.ts + VideoCard/CarouselRow extensions) pinning HOVER-01..04 + D-08
- [x] 06-02-PLAN.md — Wave 1: previewUrl.ts muted-autoplay builder + VideoCard additive preview prop, intent timers, gated iframe
- [ ] 06-03-PLAN.md — Wave 2: CarouselRow capability/reduced-motion gate → preview prop, home preconnect warm-up, human verify


## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Fork & Foundation | v1.0 | 2/2 | Complete | 2026-06-14 |
| 2. Carousel Home | v1.0 | 4/4 | Complete | 2026-06-15 |
| 3. Watch & Pages | v1.0 | 3/3 | Complete | 2026-06-15 |
| 4. Responsive & Accessibility | v1.0 | 5/5 | Complete | 2026-06-15 |
| 5. Deploy | v1.0 | 3/3 | Complete | 2026-06-16 |
| 6. Hover Preview | v1.1 | 0/3 | Planned | - |
