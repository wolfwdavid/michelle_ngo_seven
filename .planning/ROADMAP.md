# Roadmap: Michelle Ngo — Filmmaker Portfolio (michelle_ngo_seven)

## Overview

This project forks the proven `michelle_ngo_four` SvelteKit base into `michelle_ngo_seven` and redesigns its home into a YouTube-style carousel of category rows. The journey: stand up a clean, building fork with the existing `videos.json` data layer and global chrome (Phase 1), build the signature carousel home (Phase 2), then complete playback and the supporting About/Work/Press/Contact pages (Phase 3), harden responsiveness and accessibility across the whole site (Phase 4), and finally ship to GitHub Pages at the custom domain `michellengo.net` (Phase 5). Each phase leaves a verifiable, runnable site behind it.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Fork & Foundation** - Fork _four into _seven, build clean, wire the videos.json data layer and global chrome
- [ ] **Phase 2: Carousel Home** - YouTube-style horizontal category rows as the redesigned front page
- [ ] **Phase 3: Watch & Pages** - Watch-page playback plus About, Work, Press, and Contact pages
- [ ] **Phase 4: Responsive & Accessibility** - Mobile→desktop layouts, keyboard navigation, AA contrast, lazy embeds
- [ ] **Phase 5: Deploy** - Static prerendered build live on GitHub Pages at michellengo.net

## Phase Details

### Phase 1: Fork & Foundation
**Goal**: A clean fork of `michelle_ngo_four` running as `michelle_ngo_seven`, with the curated catalog loading through a validated data layer and global navigation/footer present.
**Depends on**: Nothing (first phase)
**Requirements**: CONT-01, PAGE-05
**Success Criteria** (what must be TRUE):
  1. `npm install` then `npm run dev` starts the forked app with no build or type errors
  2. `videos.json` loads and is validated by the Zod schema at build; an invalid entry fails the build
  3. Every page renders the top nav, mobile menu, and footer
  4. The app retains _four's stack (SvelteKit 2.59 / Svelte 5 / Tailwind v4 / adapter-static) without component rewrites
**Plans**: 2 plans
  - [x] 01-01-fork-identity-datalayer-PLAN.md — Fork _four via curated allowlist, rename identity to michelle-ngo-seven, build + prove Zod data layer (CONT-01)
  - [x] 01-02-deploy-rewire-chrome-PLAN.md — Single root-base-path push-to-main deploy workflow; verify global nav/footer chrome on every page (PAGE-05)

### Phase 2: Carousel Home
**Goal**: The front page presents Michelle's work as horizontal, scrollable carousel rows grouped by category — the project's signature experience.
**Depends on**: Phase 1
**Requirements**: HOME-01, HOME-02, HOME-03, HOME-04, HOME-05, CONT-02
**Success Criteria** (what must be TRUE):
  1. The home page shows one horizontal carousel row per category (8 categories), populated from the grouped catalog
  2. Each row scrolls horizontally via wheel/drag and arrow affordances, with gradient edge hints showing more content
  3. Each card displays the poster/thumbnail, title, and category tag
  4. Clicking or activating a card navigates to that video's watch page (`/watch/[id]`)
  5. A hero/intro area above the carousels establishes Michelle's filmmaker identity
**Plans**: 4 plans
  - [x] 02-01-author-tests-PLAN.md — Wave 0: author +page.test.ts, CarouselRow.test.ts, extend HeroPoster.test.ts (HOME-01..05, CONT-02)
  - [x] 02-02-loader-grouping-PLAN.md — Rewrite +page.ts into PBS-first grouped { category, videos }[] rows (CONT-02, HOME-01)
  - [x] 02-03-carousel-row-component-PLAN.md — Build CarouselRow.svelte + additive VideoCard class prop + height-cap HeroPoster (HOME-01..05)
  - [x] 02-04-home-integration-PLAN.md — Compose +page.svelte (HeroPoster + CarouselRow stack) + build/prerender gate (HOME-01..05, CONT-02)

### Phase 3: Watch & Pages
**Goal**: Visitors can play any selected video and reach the standard filmmaker-portfolio pages.
**Depends on**: Phase 2
**Requirements**: CONT-03, PAGE-01, PAGE-02, PAGE-03, PAGE-04
**Success Criteria** (what must be TRUE):
  1. The watch page embeds the correct Vimeo or YouTube player for the selected video with its title and metadata
  2. The Work page shows the full catalog as a grid with a working category filter
  3. The About page presents Michelle's background and bio
  4. The Press page lists press mentions, features, and credits
  5. The Contact page presents contact info / a contact form
**Plans**: 3 plans
  - [x] 03-01-work-category-filter-PLAN.md — Work page client-side category-chip filter, ?category URL sync, single prerendered page (PAGE-02)
  - [x] 03-02-cinematic-title-bands-PLAN.md — Shared cinematic title band restyle for About/Press/Contact within existing tokens (PAGE-01, PAGE-03, PAGE-04)
  - [x] 03-03-watch-verify-PLAN.md — Verify CONT-03 watch embed (source-agnostic iframe, lazy, title/metadata) via explicit tests, no rebuild (CONT-03)

### Phase 4: Responsive & Accessibility
**Goal**: The site is comfortable and usable on any screen and meets accessibility baselines, without harming load performance.
**Depends on**: Phase 3
**Requirements**: QUAL-01, QUAL-02, QUAL-03
**Success Criteria** (what must be TRUE):
  1. Home carousels and all pages reflow cleanly from mobile to desktop with no horizontal overflow or clipped content
  2. Carousels and card links are fully keyboard-navigable (focus visible, arrow/tab traversal works)
  3. Text and interactive UI meet AA color contrast
  4. Video embeds lazy-load so they neither block carousel scroll nor degrade LCP
**Plans**: 5 plans
  - [x] 04-01-test-infra-audit-scaffold-PLAN.md — Wave 0: install vitest-axe (pnpm), wire matcher + TS augmentation in vitest-setup-ui.ts, scaffold 04-A11Y-AUDIT.md (QUAL-01/02/03 infra)
  - [x] 04-02-muted-token-contrast-sweep-PLAN.md — Add --color-muted token + sweep failing text-neutral-500 → text-muted site-wide (QUAL-02)
  - [x] 04-03-skip-link-keyboard-structural-PLAN.md — Global skip link + <main> landmark, scroll-px-4 cleanup, structural axe/keyboard/responsive asserts across suite (QUAL-01, QUAL-02)
  - [x] 04-04-watch-embed-resource-hints-PLAN.md — Watch-page preconnect/dns-prefetch for player.vimeo.com + www.youtube.com; verify lazy iframe (QUAL-03)
  - [x] 04-05-manual-audit-phase-gate-PLAN.md — Compute canonical contrast ratios, complete + sign off 04-A11Y-AUDIT.md (responsive + keyboard walk), full phase gate (QUAL-01, QUAL-02, QUAL-03)

### Phase 5: Deploy
**Goal**: The site is built statically and served live at the custom domain, replacing michellengo.net.
**Depends on**: Phase 4
**Requirements**: DEPL-01, DEPL-02, DEPL-03
**Success Criteria** (what must be TRUE):
  1. `npm run build` produces a fully prerendered static site via `@sveltejs/adapter-static`
  2. Pushing to `main` triggers the CI workflow that deploys to GitHub Pages
  3. The site loads at `https://michellengo.net` (CNAME committed, root base path, assets resolve correctly)
**Plans**: 3 plans
  - [ ] 05-01-verify-static-build-PLAN.md — Verify adapter-static prerendered build + asset-path gate; fix robots.txt to allow indexing (DEPL-01)
  - [ ] 05-02-repo-branch-pages-PLAN.md — Reconcile master->main, connect existing wolfwdavid/michelle_ngo_seven remote, enable Pages (Actions source), confirm deploy run (DEPL-02)
  - [ ] 05-03-domain-cutover-PLAN.md — Set Pages cname, user apex DNS cutover + TLS/HTTPS, live https://michellengo.net verification (DEPL-03)

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Fork & Foundation | 0/2 | Not started | - |
| 2. Carousel Home | 0/4 | Not started | - |
| 3. Watch & Pages | 0/3 | Not started | - |
| 4. Responsive & Accessibility | 0/5 | Not started | - |
| 5. Deploy | 0/3 | Not started | - |
