# Phase 2: Carousel Home - Research

**Researched:** 2026-06-14
**Domain:** SvelteKit 2.59 / Svelte 5 (runes) / Tailwind v4 — prerendered horizontal-carousel home page
**Confidence:** HIGH (codebase-verified; data counts, component APIs, and test idioms all read directly from `_seven`'s source)

## Summary

Phase 2 rewrites the home page (`src/routes/+page.svelte` + `+page.ts`) from the inherited `_four` "hero + 8-card featured grid" into a YouTube-style stack of horizontal carousel rows — one row per category, ordered PBS-first then count-descending/ties-alpha — above a height-capped hero band. The design is fully locked in `02-UI-SPEC.md`; this research supplies the *technical implementation path*.

The data layer already exposes everything needed: `getCategoriesInDisplayOrder()` returns count-desc/ties-alpha order (which already yields PBS first, since PBS has 18 videos — the most), `getByCategory(category)` returns the per-category slice, and `categoryToSlug` / `categoryAccent` provide the row-heading id and accent class. **No new data-layer helper is required.** The category counts in `videos.json` match the UI-SPEC exactly (PBS 18, Promos 12, Branded 8, Doc/Short 5, Reel 4, Educational 3, Other 3, Personal 3; 56 total public). The only genuinely new code is one component, `CarouselRow.svelte`, and the two-line rewrite of `+page.ts` / `+page.svelte`.

`CarouselRow` is a pure Svelte-5-runes component: a `<section aria-labelledby>` with an accent-tinted `<h2>`, two arrow `<button>`s (≥md only), and a `<ul role="list">` flex track (`overflow-x-auto snap-x snap-mandatory scrollbar-none`). Scroll affordance state (at-start / at-end, fade visibility, arrow disabled) derives from `scrollLeft` read in an `onscroll` handler into `$state`, with `$derived` booleans. It must be SSR/prerender-safe: the page is statically prerendered (`prerender = true`), so no `window`/`document` at module or top-of-`<script>` scope — initialize affordance state to safe defaults (left-at-start = true) and let the first client `onscroll` / a mount-time measure correct it. Cards reuse `VideoCard.svelte` **unchanged** (it already links to `/watch/[id]`, lazy-loads with an `eager` prop, and renders tag→title→uploader). No `<iframe>` is mounted in any card — playback is a Phase 3 `/watch/[id]` concern.

**Primary recommendation:** Build `CarouselRow.svelte` with Tailwind v4 built-in `snap-x snap-mandatory scrollbar-none` + a runes-based `scrollLeft` reader; rewrite `+page.ts` to return an ordered `{ category, videos }[]` array (PBS pinned to index 0) and `+page.svelte` to render `<HeroPoster />` (height-capped) + an `{#each}` of `<CarouselRow>`. Reuse `VideoCard`, `CategoryTag`, `categoryAccent`, `HeroPoster` verbatim. Do NOT borrow `_three`'s `ReelStage` — it is a vertical scroll-snap engine with IntersectionObserver + `runed` + context + hash-routing, far heavier than a horizontal card rail needs.

## Standard Stack

This phase introduces **zero new dependencies**. Everything is already installed and in use.

### Core (already present — verified in package.json)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| svelte | 5.55.5 | Runes (`$state`/`$derived`/`$effect`/`$props`) for carousel scroll state | Already the stack; no stores needed |
| @sveltejs/kit | 2.59.1 | `PageLoad` loader, prerender, `$app/paths` base, `$app/state` page | Existing routing |
| @sveltejs/adapter-static | 3.0.10 | Static prerender (`strict: true`, `fallback: 404.html`) | Existing deploy target (GitHub Pages) |
| tailwindcss | 4.3.0 | `@import "tailwindcss"` + `@theme` tokens; **built-in `scrollbar-none`** (added v4.3) | Existing styling; v4.3 ships the scrollbar utility we need |
| @tailwindcss/vite | 4.3.0 | Tailwind Vite plugin (loaded in both vitest projects) | Existing |
| vitest | 4.1.5 | Test runner; `data` (node) + `ui` (jsdom) projects | Existing test infra |
| @vitest/coverage-v8 | 4.1.5 | Coverage | Existing |
| jsdom | 29.1.1 | DOM for `ui` project component/route tests | Existing |
| zod | 4.4.3 | Build-time `videos.json` validation (no Phase 2 change) | Existing |

### Supporting (no install)
| Item | Purpose | When to Use |
|------|---------|-------------|
| Tailwind built-in `snap-x snap-mandatory snap-start scroll-smooth` | Native CSS scroll-snap for the card track | The track + each card |
| Tailwind built-in `scrollbar-none` (v4.3+) | Hide native scrollbar; affordances replace it | Track element |
| `scroll-pl-*` / arbitrary `[scroll-padding-inline:…]` | Keep keyboard-focused cards clear of the edge fade | Track element |
| `motion-reduce:` Tailwind variant + JS `matchMedia('(prefers-reduced-motion: reduce)')` | Honor reduced motion for programmatic `scrollBy` | Arrow handlers + scroll cue |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Built-in `scrollbar-none` | `@utility scrollbar-hide { scrollbar-width: none; -ms-overflow-style: none; }` in app.css | Only needed if v4.3's `scrollbar-none` is unavailable — it IS available (4.3.0 installed), so use the built-in. WebKit also needs `::-webkit-scrollbar { display:none }` for older Safari; the built-in handles `scrollbar-width`; add the webkit rule via a tiny `@utility` only if Safari testing shows a residual bar. |
| `_three`'s `ReelStage`/`runed` IntersectionObserver | Plain `onscroll` + `$state`/`$derived` | ReelStage is vertical, IO-driven, context-broadcasting, hash-writing — massive overkill. Horizontal affordance state is a single `scrollLeft` read. Build fresh. |
| Svelte store for scroll state | Svelte 5 runes (`$state`/`$derived`) | Stores are legacy; runes are the idiom in this codebase (see TopNav, VideoCard). No store needed. |

**Installation:** None. `pnpm install` already satisfied; do NOT add packages.

**Version verification:** All versions read from `package.json` (pinned, exact). `scrollbar-none` confirmed as a Tailwind v4.3 first-party utility (release blog) — installed `tailwindcss@4.3.0` includes it.

## Architecture Patterns

### File-level change map (exact paths)
```
src/routes/+page.ts            # REWRITE — return ordered { category, videos }[] (PBS-first)
src/routes/+page.svelte        # REWRITE — <HeroPoster/> (capped) + {#each rows} <CarouselRow>
src/lib/components/CarouselRow.svelte   # NEW — heading + track + edge fades + arrows
src/lib/components/HeroPoster.svelte    # EDIT (small) — cap min-h-dvh → min-h-[60vh] md:min-h-[70vh]; keep #hero-sentinel
src/lib/components/VideoCard.svelte     # REUSE UNCHANGED
src/lib/components/CategoryTag.svelte   # REUSE UNCHANGED (used inside VideoCard)
src/lib/components/categoryAccent.ts    # REUSE UNCHANGED (row-heading accent class)
src/lib/data/*                          # REUSE UNCHANGED (no new helper)
```

### Pattern 1: Data loader returns ordered category groups (CONT-02 / HOME-01)
**What:** `+page.ts` builds the PBS-first ordered list of `{ category, videos }`, sorting within each row featured-first then published-desc (mirrors `/watch/[id]`'s rail idiom and the old home loader). Pure build-time, prerendered.

**When to use:** The home loader. Replaces the current featured-only filter.

```typescript
// src/routes/+page.ts
// Source: existing data layer (src/lib/data/videos.ts) + UI-SPEC §Row ordering (UI-02/UI-03)
import type { PageLoad } from './$types';
import {
  getByCategory,
  getCategoriesInDisplayOrder,
  type Category,
  type Video,
} from '$lib/data';

const PBS: Category = 'PBS American Portrait';

export const load: PageLoad = () => {
  // getCategoriesInDisplayOrder() = count-desc, ties-alpha (already PBS-first today).
  // UI-02 LOCK: pin PBS to index 0 so a future catalog change can't demote the flagship.
  const ordered = getCategoriesInDisplayOrder();
  const pinned: Category[] = [PBS, ...ordered.filter((c) => c !== PBS)];

  const rows = pinned
    .map((category) => ({
      category,
      // UI-03: featured-first, then published desc (matches /watch rail sort).
      videos: [...getByCategory(category)].toSorted((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.published.localeCompare(a.published);
      }),
    }))
    // UI-SPEC §Empty rows: never render a bare heading for an empty category.
    .filter((row) => row.videos.length > 0);

  return { rows };
};

// Optional but recommended for the page component's typing:
export type HomeRow = { category: Category; videos: Video[] };
```

### Pattern 2: Page composition (HOME-01 / HOME-05)
```svelte
<!-- src/routes/+page.svelte -->
<!-- Source: existing +page.svelte structure + UI-SPEC §Page Anatomy -->
<script lang="ts">
  import type { PageData } from './$types';
  import HeroPoster from '$lib/components/HeroPoster.svelte';
  import CarouselRow from '$lib/components/CarouselRow.svelte';
  let { data }: { data: PageData } = $props();
</script>

<svelte:head>
  <title>Michelle Ngo</title>
  <meta name="description" content="Filmmaker and producer Michelle Ngo …" />
</svelte:head>

<HeroPoster />

<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
  {#each data.rows as row, i (row.category)}
    <CarouselRow category={row.category} videos={row.videos} eager={i === 0} />
  {/each}
</div>
```
- `eager={i === 0}` flags the first (PBS) row; **inside** `CarouselRow`, pass `eager` to only the first ~5 `VideoCard`s (UI-07 / QUAL-03). Everything else lazy.

### Pattern 3: CarouselRow.svelte — runes scroll-affordance (HOME-02 / HOME-03)
**What:** A horizontal flex track with native scroll-snap; arrow buttons page the track by one viewport via `scrollBy`; edge fades + arrow disabled-states derive reactively from `scrollLeft`.

**Svelte 5 idioms (verified against the codebase):**
- `let { … } = $props()` for `{ category, videos, eager? }`.
- `let scrollLeft = $state(0)`, `let scrollWidth = $state(0)`, `let clientWidth = $state(0)`.
- `let atStart = $derived(scrollLeft <= 1)`, `let atEnd = $derived(scrollLeft + clientWidth >= scrollWidth - 1)`.
- `bind:this={track}` + `bind:clientWidth={clientWidth}` + `bind:scrollWidth` if desired; otherwise read in handlers.
- `$effect` is browser-only (Svelte 5 guarantee — no `typeof window` guard needed *inside* `$effect`; TopNav relies on exactly this). Use it for a mount-time measure + a `prefers-reduced-motion` `matchMedia` read.
- **No stores.** This matches TopNav/VideoCard which use `$state`/`$derived`/`$effect` only.

```svelte
<!-- src/lib/components/CarouselRow.svelte (NEW) -->
<!-- Source: UI-SPEC §Carousel Row Contract + Svelte 5 runes (TopNav/VideoCard idioms) -->
<script lang="ts">
  import type { Category, Video } from '$lib/data';
  import { categoryToSlug } from '$lib/data';
  import { categoryAccent } from './categoryAccent';
  import VideoCard from './VideoCard.svelte';

  type Props = { category: Category; videos: Video[]; eager?: boolean };
  let { category, videos, eager = false }: Props = $props();

  const slug = categoryToSlug(category);

  let track = $state<HTMLUListElement | null>(null);
  // SSR-safe defaults: at start, nothing measured yet → left fade hidden, right shown.
  let scrollLeft = $state(0);
  let scrollWidth = $state(0);
  let clientWidth = $state(0);
  let reduceMotion = $state(false);

  // Overflow only exists once content exceeds the viewport. Until measured
  // (clientWidth 0 on server / first paint) treat as "no overflow" so we don't
  // flash an enabled right-arrow on a non-scrolling row.
  let hasOverflow = $derived(scrollWidth > clientWidth + 1);
  let atStart = $derived(scrollLeft <= 1);
  let atEnd = $derived(scrollLeft + clientWidth >= scrollWidth - 1);

  function measure() {
    if (!track) return;
    scrollLeft = track.scrollLeft;
    scrollWidth = track.scrollWidth;
    clientWidth = track.clientWidth;
  }

  // Browser-only (Svelte 5): runs after mount, re-runs never (no deps read that change).
  $effect(() => {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    measure(); // initial real measurement after hydration
  });

  function page(dir: 1 | -1) {
    if (!track) return;
    track.scrollBy({
      left: dir * track.clientWidth * 0.9, // ~one viewport of cards
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }
</script>

<section aria-labelledby={`row-${slug}`} class="mb-8 md:mb-12">
  <div class="flex items-center justify-between">
    <h2 id={`row-${slug}`} class={`text-xl md:text-2xl font-bold leading-tight ${categoryAccent(category)}`}>
      {category}
    </h2>
    <!-- Arrows: ≥md only (UI-05). 44px touch target via h-11 w-11. -->
    <div class="hidden md:flex gap-2">
      <button type="button" class="h-11 w-11 …" aria-label={`Scroll ${category} left`}
        aria-disabled={atStart || !hasOverflow} tabindex={atStart || !hasOverflow ? -1 : 0}
        disabled={atStart || !hasOverflow} onclick={() => page(-1)}>
        <!-- inline SVG chevron, aria-hidden -->
      </button>
      <button type="button" class="h-11 w-11 …" aria-label={`Scroll ${category} right`}
        aria-disabled={atEnd || !hasOverflow} tabindex={atEnd || !hasOverflow ? -1 : 0}
        disabled={atEnd || !hasOverflow} onclick={() => page(1)}>
        <!-- inline SVG chevron -->
      </button>
    </div>
  </div>

  <div class="relative mt-4 md:mt-6">
    <!-- Left edge fade (UI): hidden at start; neutral, never tinted -->
    {#if !atStart && hasOverflow}
      <div class="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 md:w-12 bg-gradient-to-r from-neutral-950 to-transparent" aria-hidden="true"></div>
    {/if}
    <!-- Right edge fade -->
    {#if !atEnd && hasOverflow}
      <div class="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 md:w-12 bg-gradient-to-l from-neutral-950 to-transparent" aria-hidden="true"></div>
    {/if}

    <ul
      bind:this={track}
      onscroll={measure}
      role="list"
      class="flex gap-2 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-none [scroll-padding-inline:1rem] motion-reduce:scroll-auto"
    >
      {#each videos as video, idx (video.id)}
        <li class="snap-start shrink-0 w-[70vw] sm:w-64 md:w-72 lg:w-80">
          <!-- VideoCard renders its own <li>… see Pitfall 3 -->
          <VideoCard {video} eager={eager && idx < 5} />
        </li>
      {/each}
    </ul>
  </div>
</section>
```

### Anti-Patterns to Avoid
- **Reading `window`/`document` at module scope or top-of-`<script>`.** The page is prerendered; SSR has no DOM. Read DOM only inside `$effect` / event handlers (both browser-only). TopNav's `$effect` is the canonical pattern here.
- **Dynamic Tailwind class strings** (e.g. `` `text-cat-${slug}` ``). Tailwind v4 only generates classes that appear *literally* in source. Always go through `categoryAccent(category)`, which has every `text-cat-*` spelled out (see the file's own comment).
- **Mounting `<iframe>`/embeds in cards.** UI-06 / QUAL-03 — static thumbnails only; embeds live on `/watch/[id]`.
- **`preventDefault` on vertical wheel over the track.** UI-SPEC §Carousel track: don't hijack page scroll; let `overflow-x-auto` handle horizontal-intent wheel natively.
- **Roving-tabindex / custom focus management on cards.** UI-SPEC §A11y explicitly says NOT required — native `<a>` focus + `scroll-padding-inline` is the path. Only the arrow buttons manage `tabindex=-1` when disabled.
- **`borrowing ReelStage`.** Vertical, IO-heavy, context/hash machinery. Wrong tool.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Horizontal snap scrolling | JS scroll interpolation / drag-momentum engine | Native CSS `overflow-x-auto snap-x snap-mandatory snap-start` + native touch swipe | Browsers do momentum/snap natively; JS reimplementation fights the platform and breaks a11y |
| Hide the scrollbar | Custom CSS / browser sniffing | Tailwind v4.3 `scrollbar-none` | First-party utility in installed 4.3.0 |
| Page-by-one-viewport | Manual offset math + rAF loop | `element.scrollBy({ left, behavior })` | One native call; respects smooth/auto for reduced-motion |
| Category grouping/order | New grouping helper | `getCategoriesInDisplayOrder()` + `getByCategory()` (exist) | Already in `$lib/data`; tested |
| Accent color per category | Inline color logic | `categoryAccent(category)` | Single source of truth; Tailwind-scanner-safe |
| Card markup (thumb/title/tag/link/blur-up/focus ring) | New card | `VideoCard.svelte` unchanged | Already links `/watch/[id]`, lazy-loads, AA-verified |
| Hero LCP image + nav-transparency sentinel | New hero | `HeroPoster.svelte` (height-capped) | Reuse keeps `#hero-sentinel` contract intact |

**Key insight:** This phase is ~90% composition of existing, tested primitives. The only net-new logic is reading `scrollLeft` into reactive state for arrow/fade affordances — and even that is a few lines of runes. Resist building anything the data layer or `VideoCard` already does.

## Runtime State Inventory

> Phase 2 is a feature build (new component + loader rewrite), not a rename/refactor/migration. No stored data, live-service config, OS-registered state, secrets, or build artifacts carry a string that this phase renames. Full inventory not applicable.

- **Stored data:** None — `videos.json` is unchanged; no DB/datastore involved (static prerender).
- **Live service config:** None — no external services touched.
- **OS-registered state:** None.
- **Secrets/env vars:** None — `BASE_PATH` env var (svelte.config.js) is read but unchanged.
- **Build artifacts:** The prerender output `build/index.html` (home) will change content; `scripts/test-prerender-coverage.mjs` does NOT assert on the home file specifically (it checks /work, /watch/[id], /pbs-american-portrait, etc.), so no coverage-script edit is needed for Phase 2. Verified by reading the script.

## Common Pitfalls

### Pitfall 1: SSR/prerender crash from DOM access at the wrong scope
**What goes wrong:** Reading `window.matchMedia`, `track.scrollLeft`, or `document.*` during module evaluation or synchronous `<script>` top-level → `ReferenceError: window is not defined` during prerender, build fails.
**Why it happens:** `prerender = true` (src/routes/+layout.ts) renders every route in Node at build time; there is no DOM.
**How to avoid:** Initialize affordance `$state` to safe SSR defaults (`scrollLeft=0`, widths `0`, `atStart=true`). Touch the DOM only inside `$effect` (browser-only) and event handlers. This mirrors TopNav.svelte's IntersectionObserver `$effect`.
**Warning signs:** `pnpm build` aborts in prerender; `pnpm check` is fine but build dies.

### Pitfall 2: First-paint affordance flash (right arrow enabled on a non-overflowing row)
**What goes wrong:** Before hydration measures `scrollWidth`/`clientWidth`, both are 0 → naive `atEnd` is true or false incorrectly, causing an arrow/fade to flash then correct.
**Why it happens:** SSR HTML has no measurements.
**How to avoid:** Gate arrows AND fades behind `hasOverflow = scrollWidth > clientWidth + 1` (false until measured), and run `measure()` in the mount `$effect`. Disabled arrows when `!hasOverflow`. (See Pattern 3.)
**Warning signs:** Visible arrow/fade pop on load; layout shift complaints.

### Pitfall 3: Double `<li>` — VideoCard already renders its own `<li>`
**What goes wrong:** VideoCard's root element is `<li><a …>`. If `CarouselRow` also wraps each card in `<li class="snap-start w-…">`, you get `<li><li>` — invalid list markup, and the snap/width classes land on the wrong element.
**Why it happens:** VideoCard was authored for a `<ul>` grid (`/work`) where it IS the list item.
**How to avoid (pick ONE, decide in the plan):**
  (a) **Preferred:** Apply the fixed-width + `snap-start` classes by wrapping VideoCard differently — but VideoCard owns its `<li>`, so the clean option is to **pass width/snap via a class on a wrapping element that is NOT a list item**, OR
  (b) Accept VideoCard's `<li>` as the track child and move the width/snap classes onto it. VideoCard does not accept a `class` prop today, so option (b) needs either a tiny `class` prop addition to VideoCard (minimal, additive — but the UI-SPEC says "reuse unchanged") OR a wrapping `<div role="listitem">` is invalid inside `<ul>`.
**Recommended resolution:** The track is `<ul role="list">`; its direct children must be `<li>`. Since VideoCard *is* the `<li>`, the cleanest no-modification path is to set the **fixed width + `snap-start` on the VideoCard `<li>` itself**. That requires VideoCard to forward a `class`/width. Because the UI-SPEC forbids altering VideoCard, the planner should choose between: (1) a one-line *additive* `class?` prop on VideoCard (does not change existing behavior; existing tests still pass), or (2) wrapping VideoCard in a `<li>` and changing CarouselRow's track to a `<div>`/`<ol>` whose direct child is the VideoCard's `<li>` — but that nests `<li><li>`. **Flag this as the single real implementation decision for the planner** (Open Question 1). The least-invasive, valid-HTML answer is an additive `class?` prop on VideoCard applied to its `<li>`.
**Warning signs:** `svelte-check`/HTML validator warns about `<li>` nesting; width classes have no effect.

### Pitfall 4: Tailwind v4 won't generate dynamically-built classes
**What goes wrong:** `text-cat-${slug}` produces no CSS; headings render in default color.
**Why it happens:** Tailwind v4 scans source for *literal* class strings.
**How to avoid:** Use `categoryAccent(category)` (literal map) for the `<h2>`. Both arrow `disabled`/fade class branches must also be literal — don't template-build them.
**Warning signs:** Heading text is white instead of accent; missing utility in built CSS.

### Pitfall 5: Vertical wheel over the track hijacks page scroll
**What goes wrong:** Custom `onwheel` that `preventDefault`s makes the page un-scrollable when the pointer is over a row.
**Why it happens:** Over-eager wheel-to-horizontal remapping.
**How to avoid:** Don't add a wheel handler at all. `overflow-x-auto` already routes horizontal-intent wheel/trackpad to the track; vertical intent scrolls the page natively (UI-SPEC §Carousel track).
**Warning signs:** Page won't scroll vertically when cursor is over a carousel.

### Pitfall 6: `prefers-reduced-motion` ignored on programmatic scroll
**What goes wrong:** Arrow `scrollBy({ behavior: 'smooth' })` animates even for users who asked for reduced motion.
**Why it happens:** `scroll-smooth` CSS is overridden by JS `behavior:'smooth'`.
**How to avoid:** Read `matchMedia('(prefers-reduced-motion: reduce)')` (in `$effect`) and pass `behavior: reduceMotion ? 'auto' : 'smooth'`; also add `motion-reduce:scroll-auto` on the track and hide/freeze any animated scroll cue. (UI-SPEC §A11y Motion.)
**Warning signs:** Animated scroll despite OS reduce-motion setting.

### Pitfall 7: Forgetting to height-cap HeroPoster (HOME-05)
**What goes wrong:** HeroPoster is `min-h-dvh` (full viewport) from `_four`; leaving it buries the carousels below the fold, failing HOME-01's "browsable in seconds" core value.
**Why it happens:** Reuse-unchanged instinct.
**How to avoid:** Edit HeroPoster's outer `<section>` and the inner content stack from `min-h-dvh` → `min-h-[60vh] md:min-h-[70vh]` (two occurrences in the file: line 31 section, line 49 content flex). **Keep `#hero-sentinel`** (line 73) — TopNav's transparency `$effect` queries it by id; removing it breaks chrome (verified in TopNav.svelte lines 71-84).
**Warning signs:** First carousel row not reachable in one short scroll; TopNav transparency stuck.

## Code Examples

### Reuse `getByCategory` ordering (verified — same idiom as /watch rail)
```typescript
// Source: src/routes/watch/[id]/+page.ts (existing) — featured-first then published desc
[...getByCategory(video.category)]
  .filter((v) => v.id !== video.id)
  .toSorted((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.published.localeCompare(a.published);
  });
```

### Card href is already `/watch/[id]` and base-path safe (HOME-04)
```svelte
<!-- Source: src/lib/components/VideoCard.svelte (existing, unchanged) -->
<a href={`${base}/watch/${video.id}`} data-sveltekit-preload-data="hover" class="group block …">
```
Native `<a>` → Enter/Space activation works for free (HOME-04). No keydown handler needed.

### Accent class for row heading (verified API)
```typescript
// Source: src/lib/components/categoryAccent.ts
categoryAccent('PBS American Portrait'); // => 'text-cat-pbs'
```

## State of the Art

| Old Approach (`_four` home) | Current Approach (Phase 2) | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `+page.ts` returns `videos.filter(featured).sort(published)` (8 cards) | Returns `{ category, videos }[]` PBS-first, all categories | Phase 2 | Whole-catalog browse, grouped |
| `+page.svelte` = HeroPoster + responsive grid + "View All Work" | HeroPoster (capped) + `{#each rows}<CarouselRow>` | Phase 2 | YouTube-row layout |
| All 8 featured cards `eager={true}` | Only first PBS row's first ~5 cards eager; rest lazy | Phase 2 | Better LCP (QUAL-03) |
| `vitest.workspace.ts` | Inline `test.projects` in vite.config.ts | already migrated | Vitest 4 idiom |

**Deprecated/outdated:**
- Svelte stores for component-local reactive state → use runes (`$state`/`$derived`). Codebase already uses runes throughout.
- `z.string().date()` → `z.iso.date()` (already done in schema.ts; no Phase 2 change).

## Open Questions

1. **VideoCard `<li>` nesting vs. fixed-width/snap class (Pitfall 3).**
   - What we know: VideoCard's root is `<li>`; the track is `<ul role="list">`; the card needs a fixed track-item width + `snap-start`.
   - What's unclear: UI-SPEC says "reuse unchanged", but the cleanest valid-HTML path puts width/snap on the VideoCard `<li>`, which VideoCard doesn't expose a `class` prop for.
   - Recommendation: Planner approves a **minimal additive `class?: string` prop on VideoCard** appended to its `<li>` (default `''`, existing tests unaffected). This honors "reuse unchanged" in spirit (no behavior change) while producing valid markup. CarouselRow passes `class="snap-start shrink-0 w-[70vw] sm:w-64 md:w-72 lg:w-80"`. Document this as a Phase 2 decision.

2. **WebKit scrollbar residue.**
   - What we know: `scrollbar-none` sets `scrollbar-width: none` (Firefox/Chromium). Older Safari needs `::-webkit-scrollbar { display: none }`.
   - Recommendation: Use built-in `scrollbar-none` first; if manual Safari testing shows a bar, add a one-line `@utility` in app.css with the webkit pseudo. Don't pre-add it.

3. **Hero edit scope.**
   - What we know: HeroPoster is shared only by the home route today (grep: imported in `+page.svelte` and HeroPoster.test.ts).
   - Recommendation: Editing its height is safe and local. Keep `#hero-sentinel`. Update HeroPoster.test.ts if it asserts `min-h-dvh` (check during planning).

## Validation Architecture

> `workflow.nyquist_validation` is `true` (config.json). Section included.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.5, two projects (`data` = node, `ui` = jsdom) |
| Config file | `vite.config.ts` (inline `test.projects`; vitest-setup-ui.ts as `ui` setupFile) |
| Quick run command | `pnpm test:data` (fast, node, loader/data only) |
| Full suite command | `pnpm test` (`vitest run --passWithNoTests` — both projects) |
| Component/route tests | `ui` project; mount via `import { mount, unmount } from 'svelte'` into a jsdom host (see VideoCard.test.ts / watch/[id]/page.test.ts) |
| `$app/*` in tests | `vi.mock('$app/paths', () => ({ base: '' }))` and `vi.hoisted` + `vi.mock('$app/state', …)` for `page` (see watch/[id]/page.test.ts lines 10-14) |
| Build green | `pnpm build` (prerender, adapter-static strict) |
| Prerender coverage | `pnpm build && pnpm test:prerender` (does not gate on home file; still must pass) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| CONT-02 / HOME-01 | `+page.ts load()` returns rows grouped by category, PBS at index 0, count-desc after, empty rows dropped | unit (data/node) | `pnpm test:data` → `src/routes/+page.test.ts` | ❌ Wave 0 |
| HOME-01 | Within a row, featured-first then published desc | unit | same file | ❌ Wave 0 |
| HOME-01 / CONT-02 | CarouselRow renders one `<section aria-labelledby>` with `<h2>` = category name, accent class present | component (ui/jsdom) | `pnpm test` → `src/lib/components/CarouselRow.test.ts` | ❌ Wave 0 |
| HOME-03 | Each card renders thumbnail+title+tag (delegated to VideoCard — assert N cards present = videos.length) | component | CarouselRow.test.ts | ❌ Wave 0 |
| HOME-04 | Each card is a single `<a href$="/watch/<id>">` (no nested `<a>`); Enter/Space native | component | CarouselRow.test.ts (assert `a[href$="/watch/<id>"]` count = videos.length) | ❌ Wave 0 (VideoCard.test.ts already covers single-card) |
| HOME-02 | Arrow buttons exist (≥md), `aria-label` "Scroll {Category} left/right", left disabled at start | component | CarouselRow.test.ts (initial render → atStart true → left `aria-disabled`/`disabled`) | ❌ Wave 0 |
| HOME-02 | Track is `overflow-x-auto snap-x` `<ul role="list">`; `scrollbar-none` class present | component | CarouselRow.test.ts (className assertions) | ❌ Wave 0 |
| QUAL-03 (designed) | **No `<iframe>` rendered in CarouselRow/card** | component | CarouselRow.test.ts (`host.querySelectorAll('iframe').length === 0`) | ❌ Wave 0 |
| QUAL-03 (designed) | First row passes `eager` to first ~5 cards only; others lazy | component | CarouselRow.test.ts (with `eager` prop: count `img[loading="eager"]` ≤ 5) | ❌ Wave 0 |
| HOME-05 | Hero present + height-capped (`min-h-[60vh]`/`70vh`, not `dvh`); `#hero-sentinel` retained | component | update `src/lib/components/HeroPoster.test.ts` (assert capped class + sentinel id) | ⚠️ exists, extend |
| HOME-01/04 build | Home prerenders; full build green | build | `pnpm build` then `pnpm test:prerender` | ✅ script exists |
| keyboard (QUAL-02 designed) | Cards reachable via native `<a>` tab order; arrows are real `<button>` | component | CarouselRow.test.ts (buttons are `<button>` with `type="button"`, disabled→`tabindex=-1`) | ❌ Wave 0 |

Note on jsdom limits: jsdom does not lay out elements, so `scrollLeft`/`scrollWidth`/`clientWidth` are 0 and `scrollBy`/`matchMedia` may be undefined. Tests assert **structure, classes, ARIA, href, iframe-absence, and disabled-at-start (the SSR-default state)** — not live scroll math. Guard handlers for missing `matchMedia`/`scrollBy` in jsdom exactly like ReelStage guards `scrollIntoView` (`typeof … === 'function'`). Live scroll affordance is manual/UAT (Phase 4 hardening).

### Sampling Rate
- **Per task commit:** `pnpm test:data` (fast) for loader work; `pnpm test` for component work.
- **Per wave merge:** `pnpm test` (full) + `pnpm check` (svelte-check) + `pnpm lint`.
- **Phase gate:** `pnpm test` green + `pnpm build` green + `pnpm test:prerender` green before `/gsd:verify-work`.

### Wave 0 Gaps
- [ ] `src/routes/+page.test.ts` — covers CONT-02 / HOME-01 loader (PBS-first order, count-desc, within-row sort, empty-row drop). Mock `$app/*` per watch/[id]/page.test.ts pattern.
- [ ] `src/lib/components/CarouselRow.test.ts` — covers HOME-01/02/03/04 + QUAL-03(designed): section/h2/accent, card count, single-`<a>` per card, arrow ARIA + disabled-at-start, no `<iframe>`, eager-budget, `<ul role="list">` + `scrollbar-none`/`snap-x` classes. Mount via `mount/unmount`; `vi.mock('$app/paths', () => ({ base: '' }))`.
- [ ] Extend `src/lib/components/HeroPoster.test.ts` — assert capped height class (`min-h-[60vh]`) and `#hero-sentinel` still present (HOME-05).
- [ ] No new framework install — Vitest projects already configured.

## Sources

### Primary (HIGH confidence)
- Codebase (read directly): `src/routes/+page.svelte`, `+page.ts`, `src/lib/data/{index,videos,categories,schema}.ts`, `src/lib/components/{VideoCard,HeroPoster,CategoryTag,TopNav,categoryAccent}.{svelte,ts}`, `src/routes/watch/[id]/{+page.ts,page.test.ts}`, `src/lib/components/VideoCard.test.ts`, `vite.config.ts`, `svelte.config.js`, `src/routes/+layout.ts`, `src/app.css`, `package.json`, `scripts/test-prerender-coverage.mjs`, `.planning/config.json`.
- `videos.json` counts computed at runtime (node) — verified: PBS 18, Promos 12, Branded 8, Doc/Short 5, Reel 4, Educational 3, Other 3, Personal 3; 56 public, 8 featured. Matches UI-SPEC exactly.
- `.planning/phases/02-carousel-home/02-UI-SPEC.md` — the design contract.
- Tailwind CSS v4.3 release blog (scrollbar utilities) — https://tailwindcss.com/blog/tailwindcss-v4-3 and https://tailwindcss.com/docs/scrollbar-width

### Secondary (MEDIUM confidence)
- `_three`'s `ReelStage.svelte` (read for reuse evaluation) — concluded NOT to borrow (vertical/IO-heavy).

### Tertiary (LOW confidence)
- WebKit `::-webkit-scrollbar` residue on older Safari — community-reported; verify manually before adding a custom `@utility` (Open Question 2).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all versions read from package.json; zero new deps.
- Data layer / grouping: HIGH — functions and counts verified against source + runtime.
- Component APIs (VideoCard/HeroPoster/categoryAccent/TopNav sentinel): HIGH — read verbatim.
- CarouselRow runes pattern: HIGH for SSR-safety/runes idioms (mirrors TopNav); MEDIUM on exact jsdom test assertions for scroll math (jsdom doesn't lay out — flagged).
- Tailwind `scrollbar-none`: HIGH (v4.3 first-party, 4.3.0 installed); WebKit edge case LOW.

**Research date:** 2026-06-14
**Valid until:** 2026-07-14 (stable internal stack; pinned versions)
