---
gsd_state_version: 1.0
milestone: v1.1
milestone_name: Hover Preview
status: milestone_complete
stopped_at: v1.1 Hover Preview shipped, archived, and tagged (v1.1). Awaiting next milestone scope.
last_updated: "2026-06-17T23:52:59.580Z"
progress:
  total_phases: 1
  completed_phases: 1
  total_plans: 3
  completed_plans: 3
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-17)

**Core value:** The front page presents Michelle's body of work as an immediately browsable, cinematic, YouTube-style set of carousel rows.
**Current focus:** Between milestones — v1.0 + v1.1 shipped. Plan next via `/gsd:new-milestone`.

## Current Position

Milestone: v1.1 Hover Preview — SHIPPED 2026-06-17 (tag v1.1)
Next: awaiting new milestone scope

## Performance Metrics

**Velocity:**

- Total plans completed: 0
- Average duration: — min
- Total execution time: 0.0 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| - | - | - | - |

**Recent Trend:**

- Last 5 plans: —
- Trend: —

*Updated after each plan completion*
| Phase 01 P01 | 3 | 3 tasks | 88 files |
| Phase 01 P02 | 2 min | 2 tasks | 2 files |
| Phase 02 P02 | 4 | 1 tasks | 1 files |
| Phase 02 P01 | 10 | 3 tasks | 3 files |
| Phase 02 P03 | 11 | 3 tasks | 5 files |
| Phase 02 P04 | 4 | 2 tasks | 1 files |
| Phase 03 P03 | 4 | 1 tasks | 1 files |
| Phase 03 P02 | 7 | 2 tasks | 8 files |
| Phase 03 P01 | 21 | 2 tasks | 4 files |
| Phase 04 P01 | 5 | 2 tasks | 4 files |
| Phase 04 P02 | 15 | 2 tasks | 7 files |
| Phase 04 P04 | 17 | 1 tasks | 3 files |
| Phase 04 P03 | 17 | 2 tasks | 11 files |
| Phase 04 P05 | 12 | 4 tasks | 2 files |
| Phase 05 P01 | 16 | 3 tasks | 3 files |
| Phase 05 P02 | 3 | 2 tasks | 1 files |
| Phase 06 P01 | 4 | 3 tasks | 3 files |
| Phase 06 P02 | 20 | 2 tasks | 4 files |
| Phase 06 P03 | 4 | 2 tasks | 3 files |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- Fork `michelle_ngo_four` as the base (closest to YouTube-card model; reuses embeds, data, tokens, deploy config)
- Reuse existing curated `videos.json` (no catalog rebuild in v1)
- YouTube-style carousel home (rows by category) replaces _four's hero+grid home
- Custom domain `michellengo.net` via CNAME (directly replacing the live site)
- [Phase 01]: Standardized fork install on pnpm (frozen pnpm-lock.yaml + engine-strict), not npm
- [Phase 01]: Curated allowlist copy preserved _seven's own .git/.planning/CLAUDE.md; excluded generated dirs
- [Phase 01]: Single push-to-main deploy workflow (BASE_PATH='' apex root); dropped _four subpath staging
- [Phase 02]: Home loader returns PBS-first grouped { category, videos }[] rows (no new data-layer helper)
- [Phase 02]: Renamed home loader test +page.test.ts -> page.test.ts: + prefix is SvelteKit-reserved and aborts svelte-kit sync/build
- [Phase 02]: Additive class? prop on VideoCard (Pitfall 3): valid <ul>/<li> snap track items, zero behavior change
- [Phase 02]: CarouselRow: pure Svelte 5 runes, SSR-safe scroll affordance, native CSS scroll-snap (no JS scroll engine)
- [Phase 02]: Home is pure composition: capped HeroPoster + keyed {#each data.rows} of CarouselRow, PBS row eager (i===0) for LCP
- [Phase 02]: Catalog-wide /work overflow link removed from carousel home (Phase 3 concern)
- [Phase 03]: [Phase 03]: CONT-03 guarded verify-only — asserted watch iframe src===video.embed exact (source-agnostic Vimeo/YouTube), loading=lazy, no +page.svelte change (D-08)
- [Phase 03]: Accent rule kept neutral bg-white/20 (UI default), not per-page tinted — consistent chrome, not a category signal
- [Phase 03]: PageTitleBand is title-only; each page keeps its own narrow reading column (About/Contact max-w-2xl, Press max-w-3xl) so D-07 narrow-body contract holds
- [Phase 03]: Restore /work filter via afterNavigate + browser-guarded url.searchParams (prerender-safe, no click clobber) instead of a page.url $effect
- [Phase 04]: [Phase 04]: vitest-axe registered in existing vitest-setup-ui.ts (single ui-project setup); axe proves STRUCTURE only, contrast proven by computed table not axe (jsdom returns incomplete)
- [Phase 04]: Single --color-muted oklch(0.72 0 0) ~7.82:1 semantic token replaces the failing text-neutral-500 (~4.0:1) sweep-wide; -400/-300 left untouched (QUAL-02, D-07/D-08)
- [Phase 04]: [Phase 04]: D-10 watch embed warm-up — both static preconnect+crossorigin / dns-prefetch pairs (Vimeo+YouTube) in <svelte:head>; crossorigin="" (Svelte typing); axe on iframe routes needs { iframes: false }; toHaveNoViolations typed via src/vitest-axe.d.ts augmenting vitest Matchers<T=any>
- [Phase 04]: [Phase 04]: One global skip link (sr-only/focus:not-sr-only, shared focus ring) -> new <main id="main"> landmark in +layout.svelte (D-05); CarouselRow [scroll-padding-inline:1rem] -> scroll-px-4
- [Phase 04]: [Phase 04]: Dropped vitest-axe/extend-expect side-effect import from src/vitest-axe.d.ts (its zero-param Assertion augmentation triggers TS2428); type-only Matchers<T> augment + runtime import in setup file is the working split
- [Phase 04]: [Phase 04]: TopNav inline-nav breakpoint raised sm->lg (hamburger lg:hidden) so MobileMenu covers the 640-879px tablet band where the ~877px inline nav overflows max-w-7xl (QUAL-01 reflow fix)
- [Phase 05]: robots.txt blanket Disallow: / replaced with Allow: / + Sitemap directive pointing at https://michellengo.net/sitemap.xml — apex domain replaces live indexed portfolio
- [Phase 05]: test-asset-paths.mjs uses recursive readdirSync traversal (covers 71 nested HTML files) rather than shell glob; apex-relative ./_app/ hrefs asserted at build time
- [Phase 05]: Branch renamed master→main and remote connected to wolfwdavid/michelle_ngo_seven; Pages enabled with build_type=workflow
- [Phase 05]: DEPL-03 apex cutover DROPPED (final). michellengo.net apex DNS is locked by WordPress.com; user chose to keep the site permanently on the github.io project URL. BASE_PATH='/michelle_ngo_seven', CNAME stripped from artifact. Switch-back machinery retained.
- [Phase 06]: Wave 0 RED tests pin HOVER-01..04 + D-08: previewUrl.test.ts (muted-autoplay URL contract), VideoCard preview lifecycle (fake-timer 500/150ms intent), CarouselRow capability gating with per-query matchMedia stub + load-bearing positive control
- [Phase 06]: Pointer intent via synchronous document-capture listener (Svelte 5 defers declarative pointer* attachment to a microtask); focus via delegated handlers; flushSync in intent timers so {#if active} iframe mounts in-tick
- [Phase 06]: 06-03: Co-locate hover-capability read in CarouselRow's existing reduced-motion $effect (single detector, D-06); canPreview = hoverCapable && !reduceMotion threaded as preview={canPreview} per card. VideoCard plumbing made tolerant of a post-mount preview false->true flip (always-on capture listener + reactive data-preview-id marker).

### Pending Todos

[From .planning/todos/pending/ — ideas captured during sessions]

None yet.

### Blockers/Concerns

[Issues that affect future work]

None open. (v1.1 QUAL-03 zero-eager-iframe non-regression gate held — verified in `build/index.html` and human-checked in browser.)

## Session Continuity

Last session: 2026-06-17T20:23:20.147Z
Stopped at: Completed 06-03-PLAN.md (human-verify approved); Phase 06 ready for verification
Resume file: None
