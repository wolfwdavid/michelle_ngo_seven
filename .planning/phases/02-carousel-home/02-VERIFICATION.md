---
phase: 02-carousel-home
verified: 2026-06-14T16:35:00Z
status: passed
score: 6/6 must-haves verified (automated); 3 interactive behaviors confirmed via manual UAT (02-HUMAN-UAT.md, all pass)
re_verification: # initial verification
  previous_status: null
human_verification:
  - test: "Live horizontal scroll + arrow paging"
    expected: "Wheel/drag and clicking the >=md arrow buttons scrolls a row ~one viewport; left arrow enables once scrolled, right arrow disables at the end"
    why_human: "jsdom has no layout engine — scrollLeft/scrollWidth/clientWidth are 0 and scrollBy is stubbed; only the SSR-default at-start state is unit-testable (per 02-VALIDATION.md)"
  - test: "Edge-fade visibility + scroll-snap"
    expected: "Left gradient fade hidden at start and appears after scrolling; right fade hidden at end; cards snap to start on release"
    why_human: "Fades are gated on hasOverflow derived from measured widths that jsdom reports as 0; snap is a CSS layout behavior"
  - test: "prefers-reduced-motion disables smooth scroll"
    expected: "With OS reduced-motion on, clicking an arrow jumps instantly (behavior:'auto') instead of smooth-scrolling"
    why_human: "matchMedia media-query evaluation needs a real browser; jsdom stubs it"
---

# Phase 2: Carousel Home Verification Report

**Phase Goal:** The front page presents Michelle's body of work as an immediately browsable, cinematic, YouTube-style set of carousel rows — a visitor lands and can scan and play her films within seconds (carousel-first home replaces the inherited hero+grid).
**Verified:** 2026-06-14T16:35:00Z
**Status:** human_needed (all automated must-haves verified; live interactive behaviors deferred to manual UAT per 02-VALIDATION.md)
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1   | Home shows one horizontal carousel row per non-empty category (8 categories), populated from the grouped catalog, PBS first | ✓ VERIFIED | `build/index.html` server-renders 8 unique `id="row-*"` headings (`row-pbs-american-portrait` first); loader pins PBS at index 0; `page.test.ts` 6/6 green |
| 2   | Each row scrolls horizontally with arrow affordances + gradient edge hints | ⚠️ STRUCTURE VERIFIED / behavior human | `<ul role="list">` carries `overflow-x-auto snap-x snap-mandatory scrollbar-none`; two `<button>` arrows with exact aria-labels; left disabled at SSR-default; two edge-fade divs gated on `hasOverflow`. Live scroll/paging/fade-update is jsdom-blind → manual UAT |
| 3   | Each card displays poster/thumbnail, title, and category tag | ✓ VERIFIED | VideoCard renders `<img alt=title>`, `<CategoryTag>`, `<h3>{title}</h3>`, uploader `<p>`; reused unchanged inside the track |
| 4   | Clicking a card navigates to that video's `/watch/[id]` watch page | ✓ VERIFIED | `CarouselRow.test.ts`: one `<a href*="/watch/">` per video, total `<a>` count === card count (no nested anchors); `build/index.html` has 57 `/watch/` links (56 cards + PLAY REEL) |
| 5   | A hero/intro area above the carousels establishes Michelle's filmmaker identity (capped, not full-bleed) | ✓ VERIFIED | HeroPoster `<section>` is `min-h-[60vh] md:min-h-[70vh]` (no `min-h-dvh`), retains `<h1>Michelle Ngo</h1>`, tagline, PLAY REEL CTA, `#hero-sentinel`; rendered above the `{#each data.rows}` stack |
| 6   | Videos grouped by category feed the home rows (within-row featured-first, published-desc; empty rows dropped) | ✓ VERIFIED | Loader composes `getCategoriesInDisplayOrder()` + `getByCategory()`, `.toSorted` featured-first/published-desc, `.filter(len>0)`; PBS row = all 18 videos; `page.test.ts` ordering/sort/completeness assertions green |

**Score:** 6/6 truths verified by automated means. Truth 2's live interactive layer (scroll/paging/fade/snap/reduced-motion) is intentionally deferred to manual UAT — its static structure, ARIA, classes, and SSR-default disabled-state are fully verified.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `src/routes/+page.ts` | Grouped PBS-first `{ rows: HomeRow[] }` loader (CONT-02/HOME-01) | ✓ VERIFIED | 51 lines; `getCategoriesInDisplayOrder` + `getByCategory`, PBS pin, featured-first sort, empty-row filter, exported `HomeRow` |
| `src/routes/+page.svelte` | HeroPoster + `{#each data.rows}` CarouselRow composition | ✓ VERIFIED | Renders `<HeroPoster />` then `{#each data.rows as row, i}<CarouselRow … eager={i===0} />`; old grid/View-All removed; `<svelte:head>` kept |
| `src/lib/components/CarouselRow.svelte` | Net-new carousel row (heading + track + fades + arrows) | ✓ VERIFIED | 163 lines; section/aria-labelledby/h2-accent, `ul role=list` snap track, 2 arrow buttons, 2 edge fades, SSR-safe runes, zero iframe, reduced-motion honored |
| `src/lib/components/VideoCard.svelte` | Additive optional `class?` on the `<li>` | ✓ VERIFIED | `class: className=''` aliased; applied to `<li class={className}>`; all other markup unchanged (17 VideoCard tests green) |
| `src/lib/components/HeroPoster.svelte` | Height-capped intro band, sentinel retained | ✓ VERIFIED | Both `min-h-dvh` → `min-h-[60vh] md:min-h-[70vh]`; `#hero-sentinel`, PLAY REEL, name/tagline intact |
| `src/routes/page.test.ts` | Loader contract tests (renamed from reserved `+page.test.ts`) | ✓ VERIFIED | 6 loader assertions; imports `load` from `./+page`; runs under data project |
| `src/lib/components/CarouselRow.test.ts` | Carousel component contract tests | ✓ VERIFIED | 9 assertions incl. `querySelectorAll('iframe')`, `ul[role="list"]`, exact aria-labels, eager budget `<=5`; `vi.mock('$app/paths')` present |
| `src/lib/components/HeroPoster.test.ts` | Hero height-cap + sentinel tests (HOME-05) | ✓ VERIFIED | HOME-05 describe block: `min-h-[60vh]` present, `min-h-dvh` absent, sentinel retained; existing HERO-01/02/03 preserved |

Note: PLAN frontmatter references `src/routes/+page.test.ts`; the on-disk artifact is `src/routes/page.test.ts` — renamed because SvelteKit reserves the `+` prefix (it aborts `svelte-kit sync`). The `provides`/`contains` contract (`import { load } from './+page'`) is fully honored. This is a correct, documented deviation, not a gap.

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `+page.ts` | `$lib/data` getByCategory / getCategoriesInDisplayOrder | import + map | ✓ WIRED | Both imported and called in the `pinned.map(...)` pipeline |
| `+page.svelte` | `data.rows` from `+page.ts` | `{#each data.rows}` | ✓ WIRED | Keyed each over `data.rows`; `PageData` typed; `pnpm check` 0 errors |
| `+page.svelte` | `CarouselRow` | render per row | ✓ WIRED | `<CarouselRow category={row.category} videos={row.videos} eager={i===0} />` |
| `CarouselRow.svelte` | `categoryAccent` | h2 class binding | ✓ WIRED | `class={... ${categoryAccent(category)}}` on `<h2>` |
| `CarouselRow.svelte` | `VideoCard` | card render in track | ✓ WIRED | `<VideoCard {video} eager={eager && idx<5} class="snap-start …" />` in `{#each}` |
| `CarouselRow.test.ts` | `$app/paths` | `vi.mock` | ✓ WIRED | `vi.mock('$app/paths', () => ({ base: '' }))` present |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| HOME-01 | 02-01/02/03/04 | Front page renders work as horizontal carousel rows grouped by category | ✓ SATISFIED | 8 grouped rows in prerendered HTML; loader + CarouselRow + page composition all green |
| HOME-02 | 02-01/03/04 | Each row scrolls horizontally with overflow affordances (arrows/gradient edges) | ✓ SATISFIED (structure) / human (live) | Track classes + arrow buttons + edge fades present and unit-tested; live scroll/paging is manual UAT |
| HOME-03 | 02-01/03/04 | Each card shows poster/thumbnail, title, category tag | ✓ SATISFIED | VideoCard markup verified; card-per-video count test green |
| HOME-04 | 02-01/03/04 | Clicking a card opens `/watch/[id]` | ✓ SATISFIED | One watch link per card, no nested anchors; 56 card links in static output |
| HOME-05 | 02-01/03/04 | Hero/intro area above carousels establishes filmmaker identity | ✓ SATISFIED | Capped hero with name/tagline/CTA above rows; sentinel retained |
| CONT-02 | 02-01/02/04 | Videos grouped by category to populate home rows (and Work page) | ✓ SATISFIED | Loader groups via `getByCategory`; PBS row = all 18; empty rows dropped |

No orphaned requirements: REQUIREMENTS.md maps exactly HOME-01..05 + CONT-02 to Phase 2, all claimed by plans, all marked Complete.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | None | — | No TODO/FIXME/placeholder, no stub returns, no hardcoded empty data flowing to UI in any modified file. CarouselRow renders real `videos`; no `<iframe>` (QUAL-03 designed contract holds, confirmed in static output) |

### Human Verification Required

These are intentionally deferred to manual UAT / Phase 4 per 02-VALIDATION.md (jsdom has no layout engine), not gaps:

1. **Live horizontal scroll + arrow paging** — `pnpm preview`, scroll a row by wheel/drag and click the `>=md` arrows. Expected: ~one-viewport page; left arrow enables after scrolling, right arrow disables at end.
2. **Edge-fade visibility + scroll-snap** — confirm the left gradient fade appears after scrolling and disappears at start; right fade hides at end; cards snap on release.
3. **prefers-reduced-motion** — toggle OS reduced-motion, click an arrow; expect an instant (non-smooth) jump.

### Gaps Summary

No blocking gaps. All six observable truths are satisfied by automated evidence (185/185 tests green, `pnpm check` 0 errors, `pnpm build` static prerender green, `pnpm test:prerender` green). The prerendered `build/index.html` proves the carousel-first home server-renders all 8 category rows (PBS pinned first) with 56 card watch-links and zero iframes — the phase goal ("a visitor lands and can scan and play her films") is achieved in static output.

The only outstanding items are the three live interactive behaviors (scroll, paging/fade updates, reduced-motion) that cannot be exercised in jsdom and are explicitly assigned to manual UAT / Phase 4 by the phase's own validation strategy. Their static structure, ARIA, classes, and SSR-default disabled state ARE verified. Two mid-wave deferred items (reserved test filename, `data.videos` type mismatch) were both resolved within the phase, confirmed by the clean `pnpm check`.

---

_Verified: 2026-06-14T16:35:00Z_
_Verifier: Claude (gsd-verifier)_
