# Milestones

## v1.0 MVP (Shipped: 2026-06-16)

**Phases completed:** 5 phases, 17 plans, 26 tasks
**Timeline:** 2026-06-14 → 2026-06-16 (3 days, 87 commits)
**Diff:** 163 files changed, +20,653 / −18
**Live:** https://wolfwdavid.github.io/michelle_ngo_seven/

**Delivered:** A clean SvelteKit/Svelte 5/Tailwind v4 fork of `michelle_ngo_four`, redesigned into a YouTube-style carousel home for Michelle Ngo's filmmaker portfolio — built statically, accessible, and live on GitHub Pages.

**Key accomplishments:**

- **Phase 1 — Fork & Foundation:** Clean fork of `_four` → `_seven` on the same stack (SvelteKit 2.59 / Svelte 5 / Tailwind v4 / `adapter-static`), with the curated `videos.json` loading through a build-time Zod-validated data layer and global nav/footer chrome on every page.
- **Phase 2 — Carousel Home:** The signature YouTube-style front page — a PBS-first, count-desc grouped `{ category, videos }[]` feed rendered through a net-new `CarouselRow.svelte` (Svelte 5 runes, native CSS scroll-snap, edge fades, 44px arrow paging), all 8 rows prerendered with 0 blocking iframes.
- **Phase 3 — Watch & Pages:** Source-agnostic lazy-loaded watch page (exact Vimeo/YouTube embed, title + metadata) plus About, Work, Press, and Contact pages — including a client-side `/work` category-chip filter with `?category` URL sync on a single prerendered page.
- **Phase 4 — Responsive & Accessibility:** AA-contrast sweep via one semantic `--color-muted` token (~7.82:1), global skip-link + `<main>` landmark, keyboard-operable carousels/chips, lazy embeds warmed with preconnect/dns-prefetch hints, and a signed-off audit that caught + fixed the 640–879px TopNav overflow.
- **Phase 5 — Deploy:** Fully prerendered `adapter-static` build (56 watch + 8 work + 70-URL sitemap) with an automated push-to-`main` GitHub Pages workflow — live and verified at the github.io project URL.

**Known Gaps:**

- **DEPL-03** (serve at apex `michellengo.net`) — **dropped by user decision.** The apex DNS is locked by WordPress.com (authoritative NS = `*.wordpress.com`), so the cutover would require moving DNS off WordPress.com. The user chose to keep the site permanently on the GitHub Pages github.io project URL. Switch-back machinery (a `BASE_PATH` toggle in `deploy.yml` + committed `static/CNAME`) is retained so the apex can be wired up later with a one-line change.

---
