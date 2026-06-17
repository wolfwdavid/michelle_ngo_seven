# Michelle Ngo — Filmmaker Portfolio (michelle_ngo_seven)

## What This Is

A SvelteKit static website for filmmaker/director Michelle Ngo. The signature of this build is a **YouTube-style front page**: Michelle's work organized into horizontal, scrollable carousel rows grouped by category (PBS, Promos & Trailers, Branded Content, Documentary/Short, Reel, Personal/Tribute, Educational/Nonprofit, Other), where hovering or keyboard-focusing a card lazy-loads a muted-autoplaying preview of that video's real Vimeo/YouTube embed. It is hosted on GitHub Pages at `https://wolfwdavid.github.io/michelle_ngo_seven/`.

## Core Value

The front page must present Michelle's body of work as an immediately browsable, cinematic, YouTube-style set of carousel rows — a visitor lands and can scan and play her films within seconds. If everything else fails, the carousel home must work.

## Current State

**Shipped:** v1.0 MVP (2026-06-16) + v1.1 Hover Preview (2026-06-17). Both live and verified at `https://wolfwdavid.github.io/michelle_ngo_seven/`.

- **v1.0 MVP** — Clean `_four`→`_seven` fork redesigned into a YouTube-style carousel home; source-agnostic lazy watch page + About/Work/Press/Contact; AA-contrast + keyboard accessibility; static `adapter-static` build on GitHub Pages CI.
- **v1.1 Hover Preview** — Hovering or keyboard-focusing a carousel card lazy-instantiates that video's real muted-autoplaying Vimeo/YouTube embed after a short intent delay, with reduced-motion / touch / mute guardrails and the v1.0 zero-eager-iframe LCP guarantee held.

## Next Milestone

No active milestone. Run `/gsd:new-milestone` to scope the next one. Candidate directions captured for later (see archived v1.1 requirements):
- **Home enhancements** — "continue watching" / recently-viewed rail; cinematic ambient video hero (borrow `_three`'s `HeroAmbient`/`ReelStage`)
- **Discovery** — catalog search; featured / pinned work on home
- **Content** — top up `videos.json` if catalog gaps surface

## Requirements

### Validated

- ✓ Video catalog loads through a Zod-validated data layer; an invalid `videos.json` entry fails the build (CONT-01) — Phase 1
- ✓ Global navigation (top nav + mobile menu) and footer render on every page (PAGE-05) — Phase 1
- ✓ Clean fork of `_four` running as `_seven` on the same stack (SvelteKit 2.59 / Svelte 5 / Tailwind v4 / adapter-static); `pnpm build` green, 168 tests pass — Phase 1
- ✓ Front page renders work as horizontal carousel rows grouped by category, PBS pinned first (HOME-01, CONT-02) — Phase 2
- ✓ Each carousel row scrolls horizontally with snap + arrow paging + edge fades; each card shows poster/title/category (HOME-02..05) — Phase 2
- ✓ Clicking a card opens a source-agnostic, lazy-loaded watch page with title/metadata (CONT-03) — Phase 3
- ✓ About / Bio page with cinematic title band, verbatim bio + Person JSON-LD (PAGE-01) — Phase 3
- ✓ Work page — full 56-card catalog with on-page category-chip filter + URL sync (PAGE-02) — Phase 3
- ✓ Press page — network-grouped credits with hover-preloaded watch links (PAGE-03) — Phase 3
- ✓ Contact page — info-only cinematic band, no form (PAGE-04) — Phase 3
- ✓ Responsive reflow at 375/768/1280 with no horizontal overflow; AA-contrast text via semantic `--color-muted` token (QUAL-01, QUAL-02) — Phase 4
- ✓ Keyboard-navigable: skip-link + single `<main>` landmark, visible focus rings, operable carousels/chips; lazy embeds with preconnect/dns-prefetch hints (QUAL-02, QUAL-03) — Phase 4
- ✓ Static prerendered `adapter-static` build deployed to GitHub Pages via push-to-`main` CI; live + verified at `https://wolfwdavid.github.io/michelle_ngo_seven/` (DEPL-01, DEPL-02) — Phase 5
- ✓ Hovering/focusing a carousel card lazy-instantiates and muted-autoplays its real Vimeo/YouTube embed after a short intent delay; pointer-away/blur tears it down and restores the poster (HOVER-01) — Phase 6
- ✓ Preview respects `prefers-reduced-motion` — no autoplay/motion when the user opts out; click still navigates (HOVER-02) — Phase 6
- ✓ Touch / no-hover devices fall back to tap-navigates with no preview instantiated and no broken state (HOVER-03) — Phase 6
- ✓ Previews are always muted; audio only on the watch page (HOVER-04) — Phase 6
- ✓ Non-regression held: initial home render still ships ZERO eager iframes — previews instantiate only on hover/focus intent (QUAL-03 / D-08) — Phase 6

### Active

<!-- v1.1 Hover Preview complete — all HOVER reqs validated in Phase 6 -->

- (none — v1.1 Hover Preview requirements all validated)

### Out of Scope

- Re-scraping Vimeo/YouTube to rebuild the catalog — reusing the existing curated `videos.json` (can top up later if gaps surface)
- CMS / backend — static site only
- User accounts, comments, or any dynamic server features — it's a portfolio
- Cinematic full-bleed scroll-snap reel as the primary home (that's _three's model; _seven is card-carousel-first)
- Custom apex domain `michellengo.net` cutover (DEPL-03) — dropped; site lives permanently on the github.io project URL. Apex DNS is locked by WordPress.com and the user chose to stay on GitHub Pages. Switch-back machinery (`BASE_PATH` toggle + committed `static/CNAME`) is retained for optionality.

## Context

- **Current state:** Two milestones shipped (v1.0 MVP + v1.1 Hover Preview), both live on GitHub Pages. Stack: SvelteKit 2.59 / Svelte 5.55 / Tailwind v4 / `adapter-static`, pnpm. Test suite 251/251 GREEN (ui project); `pnpm check` 0 errors; prerender build green (56 watch + 8 work + 70-URL sitemap, 0 eager iframes). Repo: https://github.com/wolfwdavid/michelle_ngo_seven (default branch `main`).
- **Repo origin** at `michelle_ngo_websites/michelle_ngo_seven`. Remote: https://github.com/wolfwdavid/michelle_ngo_seven.git
- **Forking `michelle_ngo_four`** as the base: SvelteKit 2.59 + Svelte 5.55 + Tailwind v4, `adapter-static`, `videos.json` (8 categories, Zod-validated), `VideoCard`/`HeroPoster`/`TopNav`/`MobileMenu`/`Footer`/`CategoryTag`/`ContactBlock` components, OKLCH category color tokens, and working GitHub Pages deploy workflows. The home page is the main thing being redesigned.
- **Sibling references:** `_three` (advanced — cinematic hero, `ReelStage` scroll-snap, self-hosted fonts, deep validation/sync) and `_two` (46 projects, 5 categories) are available to borrow patterns/assets from.
- **Design inspiration:** isotopefilms.com, yvonnerusso.com/press, samhendi.com — clean, cinematic filmmaker/director portfolios.
- **Content sources** (for reference / top-up): Vimeo channel https://vimeo.com/user2149742 and YouTube playlist PLhEPAS8SmKIPCy_PRLgJJPQqi2OxcrMhZ.
- **Skills to apply during UI/build:** UI/UX Pro Max and Anthropic Frontend Design.

## Constraints

- **Tech stack**: SvelteKit + Svelte 5 + Tailwind v4 + `adapter-static` — match `_four` so forked components/data work without rewrites.
- **Hosting**: GitHub Pages — fully static prerendered output; `BASE_PATH='/michelle_ngo_seven'` for the github.io project URL.
- **Content**: Reuse curated `videos.json`; do not rebuild the catalog from scratch in v1.
- **Compatibility**: Embeds are Vimeo + YouTube iframes — must lazy-load and not block carousel scroll/LCP.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Fork `michelle_ngo_four` as base | Closest to the YouTube-card model; reuses embeds, data, tokens, deploy config | ✓ Good — forked clean, built green (Phase 1) |
| Use pnpm 11.0.9 (not npm) | `_four` pins pnpm + engine-strict; roadmap's "npm install" wording was loose | ✓ Good (Phase 1) |
| Local branch `master` ≠ deploy trigger `main` | Deploy workflow triggers on `main`; align branch/remote default before Phase 5 cutover | — Pending (Phase 5) |
| Reuse existing `videos.json` | Catalog already curated across siblings; fastest path to content | — Pending |
| YouTube-style carousel home (rows by category) | User's signature requirement; replaces _four's hero+grid home | ✓ Good — carousel-first home shipped, prerenders all 8 rows PBS-first, 0 iframes (Phase 2) |
| Include About, Work, Press, Contact pages | Standard filmmaker-portfolio surface; some already scaffolded in _four | ✓ Done — shared `PageTitleBand`, /work category-chip filter, watch page verified (Phase 3) |
| Raise TopNav inline-nav breakpoint `sm`→`lg` | 8 long category names (~877px) overflowed the 640–879px tablet band; MobileMenu now covers it until ≥1024px | ✓ Good — caught by Playwright reflow walk, 0 overflow at 768px after fix (Phase 4) |
| One semantic `--color-muted` token (oklch 0.72, ~7.82:1) | Replace ad-hoc `text-neutral-500` (~4.0:1, fails AA) with one AA-safe muted token | ✓ Good — swept across VideoCard/Footer/TopNav/PBS, all text ≥7.48:1 (Phase 4) |
| Stay on GitHub Pages github.io URL; drop apex `michellengo.net` cutover | Apex DNS is locked by WordPress.com (authoritative NS = wordpress.com); user chose to keep the site on the github.io project URL rather than move DNS | ✓ Final — live + verified at `wolfwdavid.github.io/michelle_ngo_seven/`; switch-back kept via `BASE_PATH` toggle (Phase 5) |
| Hover preview as an additive `preview` prop, gated at `CarouselRow`, never at module scope | Keep forked `VideoCard` backward-compatible and SSR/prerender-safe; single capability detector (`hoverCapable && !reduceMotion`) co-located in the existing `$effect`, defaulting `false` so touch/SSR ship no preview | ✓ Good — `{#if active}` gated single muted iframe, zero eager iframes held, 251/251 tests, human-verified (Phase 6) |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd:transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-06-17 after v1.1 Hover Preview milestone — shipped + tagged; full PROJECT.md evolution review complete; awaiting next milestone scope*
