# Phase 3: Watch & Pages - Research

**Researched:** 2026-06-14
**Domain:** SvelteKit 2.59 / Svelte 5 runes / Tailwind v4 — static-prerendered filmmaker portfolio (adapter-static)
**Confidence:** HIGH (codebase-grounded; every surface already exists and was read directly)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Work page category filter (the new build)**
- **D-01:** Add an on-page filter to `/work` — a horizontal row of category chips/tabs at the top that filter the existing grid **client-side** (no navigation, no page reload).
- **D-02:** Active filter reflected in the URL as `?category=<slug>` (e.g. `/work?category=documentary-short-film`). Must be shareable, bookmarkable, survive reload, and work with the browser back button. `/work` stays a single prerendered static page — the `?category` param is read/applied client-side on mount.
- **D-03:** Chip row order: **"All" chip first** (default active, full 56-video grid), then the 8 categories in the **same PBS-first order as the home carousels**. **No per-category counts** on the chips.
- **D-04:** Keep the existing `/work/[category]` server routes as-is for deep links / SEO; the new on-page filter is additive, not a replacement. Reuse the same `VideoCard` + 2/3/4 responsive grid.

**Page styling alignment (About / Press / Contact → cinematic)**
- **D-05:** Restyle `/about`, `/press`, `/contact` from `_four`'s editorial look to `_seven`'s darker cinematic / YouTube aesthetic. Use the **same design tokens** as home/carousel.
- **D-06:** Each page opens with a **large cinematic title band** — big type, generous dark space, subtle accent — then content below. **No background imagery** (no assets required).
- **D-07:** Body content keeps a **narrow reading column** (~`max-w-2xl`/`max-w-3xl`): title band may go wider; bio paragraph and credit lists stay readable. Cinematic chrome, readable body.

**Watch & Work structural look**
- **D-08:** `/watch/[id]` and `/work`'s grid already share `_seven`'s `VideoCard`/grid language — **no cinematic restyle** for these two beyond the Work filter chips. Verify, don't rebuild.

**Contact page**
- **D-09:** Keep Contact **info-only** — the existing `ContactBlock` (email/phone via mailto) under the new title band. **No contact form** (avoids backend / third-party dependency on a static site).

**About page content**
- **D-10:** Keep the existing first-person bio **verbatim** (PBS American Portrait, HBO Max, HBO, ABC News, U2's Sphere residency, Amazon News, Music Box Films).
- **D-11:** **No headshot / portrait** on About. Text-only (title band + bio + ContactBlock).

### Claude's Discretion
- Exact chip component markup, active/hover/focus states, and how the chip row scrolls on narrow screens (must remain keyboard-navigable per the Phase 4 a11y gate).
- Precise type scale, spacing, and accent treatment of the cinematic title bands, within the existing token system.
- Whether the client-side filter is implemented via a Svelte `$derived` over the full list + a `$state` selected category synced to `page.url.searchParams`.
- Empty-state copy if a filtered category somehow yields zero (guard it; shouldn't happen with the curated catalog).

### Deferred Ideas (OUT OF SCOPE)
- **Contact form with a real backend** (Formspree/Web3Forms) — deferred; info-only ships in v1 (D-09).
- **About headshot / portrait & per-page hero imagery** — deferred (D-06, D-11).
- **Catalog search** (DISC-V2-01) and **featured/pinned work** (DISC-V2-02) — already v2.
- **Hover-preview autoplay on cards** (HOME-V2-01) — v2.
- Responsiveness / keyboard-nav / AA-contrast **hardening** of the chip row and restyled pages is **Phase 4** (QUAL-01..03) — but build chips keyboard-friendly from the start to avoid rework.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CONT-03 | Watch page embeds the correct Vimeo/YouTube player for the selected video with title and metadata | **Already implemented** in `src/routes/watch/[id]/+page.svelte` + `+page.ts`. Iframe uses `video.embed` (full URL from `videos.json`, source-agnostic), `loading="lazy"`, title, interactive CategoryTag, uploader·year, optional description, "More in {category}" rail. This phase = **verify against UI-SPEC Watch §, no rebuild (D-08)**. |
| PAGE-01 | About / Bio page presenting Michelle's background | **Exists** at `src/routes/about/+page.svelte` (bio verbatim, ContactBlock, Person JSON-LD). This phase = **restyle into a cinematic title band (D-05/06/07)**; keep bio + JSON-LD intact (D-10/D-11). |
| PAGE-02 | Work page — full browsable catalog (grid + category filter) | **The one new build.** `/work` exists as the unfiltered 56-card grid. Add a client-side category-chip filter above the grid, `?category` URL-synced (D-01..D-04). Data helpers already present (`getCategoriesInDisplayOrder`, `categoryToSlug`). |
| PAGE-03 | Press page — press mentions, features, credits | **Exists** at `src/routes/press/+page.svelte` (network-grouped credits, watch links). This phase = **restyle into a cinematic title band (D-05)**; keep `data.groups` structure and credit links. |
| PAGE-04 | Contact page with contact info / form | **Exists** at `src/routes/contact/+page.svelte` (ContactBlock, info-only). This phase = **restyle into a cinematic title band (D-05)**; stay info-only, no form (D-09). |
</phase_requirements>

## Summary

Phase 3 is **adapt + complete + verify, not build-from-zero.** All five target surfaces already exist in this repo, inherited from the `michelle_ngo_four` fork, and every route has a passing `page.test.ts`. I read all of them directly. The codebase is mature and internally consistent: a single `$lib/data` data layer, a single `VideoCard`/`CategoryTag`/`categoryAccent` component family, a single `ContactBlock`, OKLCH category tokens in `app.css`, `adapter-static` with `strict: true` + `trailingSlash: 'always'`, and `entries()` generators on both dynamic routes that already prerender 56 watch pages and 8 category pages.

The single genuinely-new build is the **Work page category-chip filter (PAGE-02 / D-01..D-04)**. Everything else is a **cinematic title-band restyle** of About/Press/Contact (D-05..D-07) and a **verify-only pass** on Watch (CONT-03 / D-08). The watch embed is already source-agnostic — `videos.json` stores a full `embed` URL per video (Vimeo or YouTube), the iframe just uses it directly, so there is **no Vimeo-vs-YouTube branching to implement**; it already works for both.

The only non-trivial technical decision in the whole phase is **how to sync `?category` to the URL without breaking static prerendering or re-running `load()`**. The correct, codebase-aligned answer: keep the filter's source of truth in local `$state`, derive the filtered list with `$derived`, read `page.url.searchParams.get('category')` once on mount (via `$effect`) to initialize, and use `replaceState('?category=<slug>', {})` from `$app/navigation` to keep the URL shareable/back-safe. The page stays a single statically-prerendered `/work/index.html` because there is no `entries()` and no server query — the filter is pure client-side state.

**Primary recommendation:** Build a `CategoryChips.svelte` component (extraction is cleaner than inlining) driven by `getCategoriesInDisplayOrder()`, wire it into `/work/+page.svelte` above the existing `<ul>` grid with `$state` + `$derived` + `replaceState` URL sync; extract a `PageTitleBand.svelte` snippet/component for the three editorial pages; verify watch against the UI-SPEC; update every touched `page.test.ts` first (Wave 0), following the repo's existing `vi.hoisted` + `mount`/`unmount` test idiom.

## Standard Stack

This phase introduces **zero new dependencies.** Everything is already installed and the stack is locked by the fork (Phase 1 D-13). The "stack" here is the existing, verified toolchain.

### Core (already installed — verified from package.json)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@sveltejs/kit` | 2.59.1 | App framework, routing, prerender | Project framework; `replaceState`/`pushState` shallow-routing API lives in `$app/navigation` (SvelteKit 2.x) |
| `svelte` | 5.55.5 | UI runtime (runes) | `$state` / `$derived` / `$effect` / `$props` are the filter's reactivity primitives |
| `@sveltejs/adapter-static` | 3.0.10 | Static prerender to `build/` | `strict: true`, `fallback: '404.html'`; the Work filter must NOT add an `entries()` or server query |
| `tailwindcss` + `@tailwindcss/vite` | 4.3.0 | Styling via `@theme` in `app.css` | No `tailwind.config.*`; chip classes must appear as **literal strings** for the scanner (Pitfall 7) |
| `zod` | 4.4.3 | Build-time `videos.json` validation | Already validates the catalog; no schema change needed this phase |
| `vitest` + `@vitest/coverage-v8` | 4.1.5 | Test runner (jsdom env) | All `page.test.ts` use it; new filter tests follow the same idiom |
| `jsdom` | 29.1.1 | DOM for component mount tests | `mount`/`unmount` from `svelte` run against it |

### Supporting (project-internal — reuse, do NOT fork)
| Module | Purpose | When to Use |
|--------|---------|-------------|
| `$lib/data` (`index.ts`) | `videos`, `getById`, `getByCategory`, `getCategoriesInDisplayOrder`, `getCategoriesWithCounts`, `categoryToSlug`, `slugToCategory`, `CATEGORIES`, `Category`, `Video` | Single import path for ALL data. Chip order = `getCategoriesInDisplayOrder()`; slug values = `categoryToSlug()` |
| `$lib/components/VideoCard.svelte` | The card (thumb + tag + title + uploader), has additive `class` + `eager` props | Filtered Work grid renders these unchanged |
| `$lib/components/CategoryTag.svelte` | Category label chip | Visual sibling to filter chips (match its Label type role) |
| `$lib/components/categoryAccent.ts` | `categoryAccent(category) → 'text-cat-*'` literal map | Tints the **active category chip** and any title-band accent |
| `$lib/components/ContactBlock.svelte` | Email/phone/socials list (mailto/tel) | Contact + About reuse verbatim (D-09) |
| `$app/paths` `base` | Base-path-safe href prefix | All internal hrefs + the `?category` URL update stay base-safe |
| `$app/state` `page` | Reactive `page.url`, `page.route.id` | Read `page.url.searchParams` on mount to init the filter |
| `$app/navigation` `replaceState` | Shallow URL update (no load, no nav) | Sync `?category` to the URL shareably |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Client-side `$state` filter (D-01) | Navigating to `/work/[category]` | Rejected by D-01 (instant filter, no reload). The `/work/[category]` routes stay as additive deep links (D-04) |
| `replaceState` URL sync | `goto('?category=...', { replaceState: true })` | `goto` re-runs `load()` and is a real navigation — heavier than needed and contradicts D-02's "no reload". `replaceState` is the precise tool |
| `replaceState` URL sync | In-memory only (no URL) | Rejected by D-02 (must be shareable/bookmarkable/back-safe) |
| Inline filter in `+page.svelte` | Extracted `CategoryChips.svelte` | Extraction is cleaner + independently testable; UI-SPEC marks extraction optional. **Recommend extract.** |

**Installation:** None. `pnpm install` already satisfied (use **pnpm, not npm** — Phase 1 standardized on pnpm with `engine-strict`; STATE.md decision).

**Version verification:** Versions read directly from `package.json` (committed lockfile-backed). No registry lookups needed — the stack is frozen by the fork and must not drift mid-milestone.

## Architecture Patterns

### Existing Project Structure (relevant slice — verified)
```
src/
├── app.css                         # Tailwind v4 @import + @theme OKLCH category tokens
├── routes/
│   ├── +layout.svelte              # TopNav + {children} + Footer chrome (do NOT touch)
│   ├── +layout.ts                  # prerender=true; trailingSlash='always'
│   ├── +error.svelte               # 404 surface
│   ├── work/
│   │   ├── +page.svelte            # ★ ADD chip filter here, above existing <ul>
│   │   ├── +page.ts                # returns all 56 (sorted); may expose chip order
│   │   ├── page.test.ts            # ★ extend with filter tests (Wave 0)
│   │   └── [category]/             # keep as-is (D-04 deep links); 8 prerendered
│   ├── watch/[id]/                 # VERIFY only (CONT-03/D-08); 56 prerendered
│   ├── about/   +page.svelte       # ★ RESTYLE (title band); bio + JSON-LD intact
│   ├── press/   +page.svelte       # ★ RESTYLE (title band); _pressCredits.ts intact
│   └── contact/ +page.svelte       # ★ RESTYLE (title band); ContactBlock info-only
└── lib/
    ├── data/                       # single data layer (index.ts is the surface)
    └── components/                 # VideoCard, CategoryTag, categoryAccent, ContactBlock, ...
```

### Pattern 1: Source-agnostic embed (already implemented — CONT-03)
**What:** The watch iframe does NOT branch on Vimeo vs YouTube. `videos.json` stores a complete `embed` URL per record (validated `z.url()`), and a discriminated-union `source` field exists only for future field divergence. The iframe just uses `video.embed`.
**When to use:** Verify it — do not add branching.
```svelte
<!-- Source: src/routes/watch/[id]/+page.svelte (existing) -->
<div class="relative aspect-video bg-neutral-900">
  <iframe
    src={video.embed}
    title={video.title}
    loading="lazy"
    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
    allowfullscreen
    class="absolute inset-0 w-full h-full border-0"
  ></iframe>
</div>
```

### Pattern 2: Client-side filter that stays statically prerendered (the new build)
**What:** Local `$state` is the source of truth; `$derived` computes the visible list; `$effect` reads the URL once on mount; `replaceState` keeps the URL in sync without re-running `load()` or navigating. No `entries()` on `/work` → it stays one prerendered `/work/index.html`.
**When to use:** The Work filter (D-01, D-02).
```svelte
<!-- Recommended pattern for src/routes/work/+page.svelte -->
<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve */
  import { page } from '$app/state';
  import { replaceState } from '$app/navigation';
  import { base } from '$app/paths';
  import VideoCard from '$lib/components/VideoCard.svelte';
  import CategoryChips from '$lib/components/CategoryChips.svelte';
  import { getCategoriesInDisplayOrder, categoryToSlug, slugToCategory } from '$lib/data';
  import type { Category } from '$lib/data';

  let { data } = $props();

  // 'All' = null. Source of truth is local state, NOT page.url (avoids the
  // shallow-routing reactivity question; URL is a mirror, not the source).
  let selected = $state<Category | null>(null);

  // Initialize from ?category on mount (shareable / reload-safe / back-safe — D-02).
  $effect(() => {
    const slug = page.url.searchParams.get('category');
    selected = slug ? (slugToCategory(slug) ?? null) : null;
  });

  const filtered = $derived(
    selected ? data.videos.filter((v) => v.category === selected) : data.videos
  );

  function select(cat: Category | null) {
    selected = cat;
    // Base-path-safe relative URL update — no navigation, no load() re-run.
    const qs = cat ? `?category=${categoryToSlug(cat)}` : '';
    replaceState(`${base}/work/${qs}`, {});
  }
</script>
```
> **Reactivity note (HIGH confidence, codebase-verified):** `page.url` IS reactive inside `.svelte` files in this SvelteKit (TopNav.svelte relies on it). The `$effect` that reads `searchParams` also re-runs if `page.url` changes from a real back/forward navigation, so the browser back button restores the filter — satisfying D-02 without making `page.url` the primary store.

### Pattern 3: Tailwind v4 literal-class discipline (Pitfall 7 — already documented in repo)
**What:** Tailwind v4's scanner only emits classes that appear **literally** in source. Dynamic class strings (`` `bg-cat-${slug}` ``) are never generated. `categoryAccent.ts` exists precisely to spell out every `text-cat-*` literally. Active-chip tints MUST go through `categoryAccent()` (which returns literals) — never build `` `ring-cat-${...}` `` dynamically.
**When to use:** Active category-chip accent state.

### Pattern 4: Base-path-safe internal links + per-file ESLint disable
**What:** Every internal href is `` `${base}/...` `` from `$app/paths`, and each such file disables `svelte/no-navigation-without-resolve` at the top with a comment explaining why (the repo deliberately uses string-concat over the typed `resolve()` API to stay aligned with Phase 1 BASE_PATH wiring). The Work filter's `replaceState` URL must follow the same `${base}/work/...` idiom.

### Pattern 5: Inline decision-comment header
**What:** Every inherited route file opens with a `<!-- ... D-NN ... -->` block documenting its decisions. When adapting a file, **update its comment header** to record the `_seven` Phase 3 decisions (UI-01..UI-13 from the UI-SPEC), don't leave stale `_four` Phase 6/7 references.

### Anti-Patterns to Avoid
- **Adding `entries()` to `/work`** — would fan it out into per-category prerendered pages and break the "single static page" requirement (D-02). The filter is client-side; `/work` has no dynamic param.
- **Using `goto()` for the filter** — re-runs `load()` and is a real navigation; use `replaceState` (D-01/D-02).
- **Making `page.url` the filter's source of truth** — couples to shallow-routing reactivity edge cases. Keep `$state` as truth, URL as mirror.
- **Dynamic Tailwind class names** for chip accents — they won't be generated (Pitfall 7). Always route through `categoryAccent()`.
- **Touching `ContactBlock`, `VideoCard`, `CategoryTag`, `+layout.svelte`, TopNav/Footer** — shared single-sources-of-truth; restyle the *pages*, not the *components*.
- **`text-neutral-500` on `neutral-950`** — ~3.1:1, fails AA (Phase 2 UI-REVIEW). Note `VideoCard` already uses `text-neutral-500` for uploader meta — that's pre-existing and **out of this phase's scope** (Phase 4 hardening); do not introduce NEW `neutral-500`.
- **Renaming `+page.test.ts`** — the `+` prefix is SvelteKit-reserved and aborts `svelte-kit sync`/build (Phase 2 learned this; tests are named `page.test.ts`).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| URL query sync without reload | Manual `history.replaceState` / `window.location` | `replaceState` from `$app/navigation` | SvelteKit-aware: keeps `page` state coherent, base-path safe, no `load()` re-run |
| Category list + order for chips | A hand-written array of category names | `getCategoriesInDisplayOrder()` | Single source of truth; identical order to home carousels + TopNav (D-03) |
| Slug ↔ category mapping | Inline `.toLowerCase().replace(...)` | `categoryToSlug()` / `slugToCategory()` | Already the canonical rule + memoized reverse map; `?category` values must match `/work/[category]` slugs (D-04) |
| Category → accent color | Inline ternaries / dynamic class strings | `categoryAccent(category)` | Tailwind scanner needs literals (Pitfall 7); this map is the only correct source |
| Contact info | A `<form>` + backend/endpoint | Existing `ContactBlock` (mailto/tel) | Static site, no backend (D-09); REQUIREMENTS allows "info / a form" |
| Vimeo vs YouTube player logic | A source switch / two iframe branches | The existing single `video.embed` iframe | `embed` is a full URL per record; already source-agnostic (CONT-03 done) |
| Reading width / container | New container utilities | Existing `max-w-7xl` (grids) / `max-w-2xl`/`max-w-3xl` (editorial) | UI-SPEC + existing pages already use these exact widths (D-07) |

**Key insight:** This phase's correctness comes from *reusing* the existing single-sources-of-truth, not authoring parallel ones. The repo has already centralized data, slugs, accents, and contact info — the filter and restyle must consume those, not duplicate them.

## Common Pitfalls

### Pitfall 1: Breaking static prerender with the filter
**What goes wrong:** Adding `entries()` or a server-side query to `/work`, or using `goto()`, turns the single static page into something dynamic or forces `load()` re-runs.
**Why it happens:** Conflating "filter the list" with "navigate to a filtered route".
**How to avoid:** Pure client-side `$state` + `$derived`; `replaceState` for the URL mirror only. `/work/+page.ts` keeps returning all 56. `npm run build` + `pnpm test:prerender` must still show exactly 1 `/work/index.html`, 8 `/work/<slug>/index.html`, 56 `/watch/<id>/index.html`.
**Warning signs:** `pnpm build` emitting extra `/work/<slug>` HTML from the unfiltered route; `load()` running on chip click; flash of full grid on filtered reload.

### Pitfall 2: `page.url` reactivity vs shallow routing
**What goes wrong:** Expecting `replaceState('?category=x')` to reactively repopulate `page.url.searchParams` and drive `$derived` — behavior is subtle and version-dependent.
**Why it happens:** Treating the URL as the reactive store.
**How to avoid:** Local `$state` is the source of truth; URL is a one-way mirror written by `replaceState`. Read `page.url` only to *initialize* on mount (in `$effect`). This sidesteps the ambiguity entirely. (MEDIUM confidence on the raw reactivity behavior; HIGH confidence the local-state pattern avoids needing to know.)
**Warning signs:** Filter not updating on click; or double-applying when both `page.url` and `$state` drive `$derived`.

### Pitfall 3: Tailwind dynamic class names silently missing
**What goes wrong:** Active-chip accent built as `` `text-cat-${slug}` `` renders no color — the class isn't in the bundle.
**Why it happens:** Tailwind v4 scans for literal class strings only.
**How to avoid:** Use `categoryAccent(category)` (returns literal `text-cat-*`). If a ring variant is wanted, add explicit literal `ring-cat-*` strings to a map the same way `categoryAccent.ts` does — never interpolate.
**Warning signs:** Chip text/ring renders default color despite correct logic; class present in DOM but absent from compiled CSS.

### Pitfall 4: Base-path / trailing-slash mismatch in the `?category` URL
**What goes wrong:** Hardcoding `/work?category=...` breaks under a non-empty `base` or the `trailingSlash:'always'` convention.
**Why it happens:** Ignoring `$app/paths` `base` and the `/work/` (trailing slash) shape.
**How to avoid:** Build the URL as `` `${base}/work/${qs}` `` (note trailing slash before `?`). Disable `svelte/no-navigation-without-resolve` per-file with the standard comment (consistent with VideoCard/TopNav/watch).
**Warning signs:** `isActive`-style suffix logic failing; deployed URL 404 or double-slash; back button landing on the wrong path.

### Pitfall 5: Restyle drifting off the token system
**What goes wrong:** Cinematic title bands introduce new colors/fonts/sizes, making the pages feel like a different product (the opposite of D-05's goal).
**Why it happens:** "Cinematic" tempts new tokens.
**How to avoid:** UI-12 — **no new color/type/font tokens.** Title band = existing `text-3xl md:text-4xl font-bold uppercase tracking-wider` h1 + more vertical space (`py-12 md:py-16`, up to `py-16 md:py-24`) + optional `w-12 h-0.5` rule (`bg-white/20`, or fixed `bg-cat-pbs` brand mark — never per-page cycling). Body stays `max-w-2xl`/`max-w-3xl`.
**Warning signs:** New hex/oklch values; a second font; arbitrary `[scroll-padding-inline:1rem]` (use `scroll-px-4`, UI-11).

### Pitfall 6: Forgetting to update tests alongside changes
**What goes wrong:** Restyle/filter ships but `page.test.ts` still asserts old markup (e.g. about test asserts `max-w-2xl` on `<main>`), so CI breaks or coverage lies.
**Why it happens:** Treating tests as an afterthought.
**How to avoid:** Wave-0 test-authoring precedent (Phase 2). Update `about/page.test.ts`, `press/page.test.ts`, `contact/page.test.ts` for the new band markup, and **add** `work/page.test.ts` cases for chip render, activation, `?category` sync, filtered grid contents, and the empty-state guard — before/with the implementation. Note `about/page.test.ts` currently asserts `main.className` contains `max-w-2xl`; if the band changes the container, update that assertion.
**Warning signs:** Existing assertions on container classes or link order failing after restyle.

## Code Examples

Verified patterns pulled from THIS codebase (the canonical references to imitate).

### Chip order + slugs from the single source of truth
```ts
// Source: src/lib/data/index.ts surface (getCategoriesInDisplayOrder, categoryToSlug)
import { getCategoriesInDisplayOrder, categoryToSlug } from '$lib/data';
const categories = getCategoriesInDisplayOrder(); // PBS-first, identical to home + TopNav
// chip slugs: categoryToSlug(c) → 'pbs-american-portrait', 'documentary-short-film', ...
```

### Active-accent via the literal map (Pitfall 3-safe)
```svelte
<!-- Source pattern: src/routes/work/[category]/+page.svelte (categoryAccent usage) -->
<script lang="ts">
  import { categoryAccent } from '$lib/components/categoryAccent';
</script>
<button class={isActive ? `font-bold ${categoryAccent(category)} ring-1` : 'text-neutral-300'}>
  {category}
</button>
```

### Test idiom for a page that mounts (the repo standard — copy this shape)
```ts
// Source: src/routes/about/page.test.ts + watch/[id]/page.test.ts (vi.hoisted + mount/unmount)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const { mockPage } = vi.hoisted(() => ({
  mockPage: { url: new URL('http://localhost/work/'), route: { id: '/work' as string | null } },
}));
vi.mock('$app/state', () => ({ page: mockPage }));
vi.mock('$app/paths', () => ({ base: '' }));
vi.mock('$app/navigation', () => ({ replaceState: vi.fn() })); // NEW: filter needs this mocked
import { mount, unmount } from 'svelte';
import Page from './+page.svelte';
// ...mount(Page, { target, props: { data } }), query host, assert, unmount in afterEach.
```
> **New for this phase:** the Work filter test must `vi.mock('$app/navigation', ...)` (no existing test mocks it yet) and set `mockPage.url` with a `?category=` search param to test initialization-from-URL.

### Cinematic title band (restyle target — within existing tokens)
```svelte
<!-- Recommended shared PageTitleBand.svelte (extraction optional per UI-SPEC) -->
<header class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
  <h1 class="text-3xl md:text-4xl font-bold uppercase tracking-wider">{title}</h1>
  <div class="mt-4 w-12 h-0.5 bg-white/20"></div> <!-- subtle accent rule (D-06) -->
</header>
<!-- body below stays max-w-2xl / max-w-3xl (D-07) -->
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `goto('?x', {replaceState})` to change query | `replaceState('?x', {})` (shallow routing) | SvelteKit 2.x `$app/navigation` | No `load()` re-run, no navigation — exactly what a client-side filter needs |
| `$app/stores` `$page` | `$app/state` `page` (no `$` prefix, fine-grained reactive) | SvelteKit 2.12+ (this repo uses it) | Read `page.url.searchParams` directly; no store subscription |
| Hand-rolled query-string filter routes | Client `$state`+`$derived` filter, URL as mirror | Svelte 5 runes | Instant filter, single prerendered page, shareable URL |

**Deprecated/outdated (do not use here):**
- `$app/stores` `$page` — superseded by `$app/state` `page` (repo standard).
- `export let` / reactive `$:` — this repo is pure Svelte 5 runes (`$props`/`$state`/`$derived`/`$effect`).
- Typed `resolve('/work/[category]', {...})` route API — repo deliberately uses `${base}/...` string-concat with per-file ESLint disable (Phase 1 BASE_PATH alignment). Match that, don't introduce `resolve()`.

## Open Questions

1. **Does `replaceState('?category=x')` reactively update `page.url.searchParams`?**
   - What we know: `page.url` is reactive for real navigations (TopNav relies on it). Docs confirm `replaceState` does not re-run `load`.
   - What's unclear: whether the shallow URL write reactively repopulates `page.url.searchParams` for `$derived` consumers in this exact version.
   - Recommendation: Don't depend on it. Keep `$state` as source of truth, URL as a one-way mirror, read `page.url` only on mount. (Pattern 2 / Pitfall 2.) Fully sidesteps the question. **Confidence: HIGH that the recommended pattern works regardless.**

2. **Extract `CategoryChips.svelte` + `PageTitleBand.svelte`, or inline?**
   - What we know: UI-SPEC marks both extractions optional (Claude's discretion).
   - What's unclear: planner's task-granularity preference.
   - Recommendation: **Extract both.** `CategoryChips` is independently testable and keeps `/work/+page.svelte` thin; `PageTitleBand` guarantees the three editorial pages stay visually identical. Low cost, higher cohesion.

3. **Should the empty-state guard ever fire?**
   - What we know: curated 56-video catalog has every category non-empty (PBS=18, Reel=4, etc., per existing tests).
   - What's unclear: nothing functionally — it's a defensive guard (D-13).
   - Recommendation: Render it but treat as unreachable; one cheap test asserts the clear-filter link copy. No spinner/skeleton (build-time data).

## Validation Architecture

> `workflow.nyquist_validation` is `true` in `.planning/config.json` — section included.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.5 (jsdom env) + `@vitest/coverage-v8` |
| Config file | `vite.config.ts` (test config lives there; verified present) |
| Quick run command | `pnpm test` (`vitest run --passWithNoTests`) |
| Full suite command | `pnpm test && pnpm check && pnpm build && pnpm test:prerender` |
| Build-fail guard | `pnpm test:build-fails` (schema violation fails build) |
| Component test idiom | `vi.hoisted` mock of `$app/state`/`$app/paths` (+ `$app/navigation` new) → `mount`/`unmount` from `svelte`, query host DOM |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CONT-03 | Watch embeds correct `video.embed`, title, tag, uploader·year, rail | unit/mount | `pnpm test -- src/routes/watch/[id]/page.test.ts` | ✅ (verify; may add iframe `src===video.embed` + `loading="lazy"` assertions) |
| PAGE-01 | About: h1 band, verbatim bio, ContactBlock, Person JSON-LD | unit/mount | `pnpm test -- src/routes/about/page.test.ts` | ✅ (update container/band assertions) |
| PAGE-02 | Work: chip row renders ('All'+8, PBS-first), grid all 56 | unit/mount | `pnpm test -- src/routes/work/page.test.ts` | ✅ load tests exist; ❌ **Wave 0**: add chip/filter mount tests |
| PAGE-02 | Click chip → `$derived` filters grid to that category | unit/mount | `pnpm test -- src/routes/work/page.test.ts` | ❌ Wave 0 |
| PAGE-02 | `?category=<slug>` on mount initializes the active filter | unit/mount | `pnpm test -- src/routes/work/page.test.ts` (set `mockPage.url`) | ❌ Wave 0 |
| PAGE-02 | Selecting a category calls `replaceState` with `${base}/work/?category=<slug>` | unit/mount | `pnpm test -- src/routes/work/page.test.ts` (mock `$app/navigation`) | ❌ Wave 0 |
| PAGE-02 | Empty-state guard renders clear-filter link when filtered list is empty | unit/mount | `pnpm test -- src/routes/work/page.test.ts` | ❌ Wave 0 |
| PAGE-03 | Press: h1 band, network-grouped credits, watch links | unit/mount | `pnpm test -- src/routes/press/page.test.ts` | ✅ (update band assertions) |
| PAGE-04 | Contact: h1 band, ContactBlock, no `<form>` | unit/mount | `pnpm test -- src/routes/contact/page.test.ts` | ✅ (update band; assert no `<form>`) |
| ALL | Static output unchanged: 1 `/work`, 8 `/work/<slug>`, 56 `/watch/<id>` | build artifact | `pnpm build && pnpm test:prerender` | ✅ (`scripts/test-prerender-coverage.mjs`) |

### Sampling Rate
- **Per task commit:** `pnpm test -- <touched page.test.ts>` (the specific route) + `pnpm check` if types touched.
- **Per wave merge:** `pnpm test` (full unit suite).
- **Phase gate:** `pnpm test && pnpm check && pnpm build && pnpm test:prerender` all green before `/gsd:verify-work`.

### Wave 0 Gaps
- [ ] `src/routes/work/page.test.ts` — **extend** with mount tests for: chip row render ('All' + 8 in display order), chip click → filtered grid, `?category` init-from-URL, `replaceState` call on select, empty-state guard. Add `vi.mock('$app/navigation', () => ({ replaceState: vi.fn() }))`.
- [ ] `src/routes/about/page.test.ts` — update container/band assertions if the band changes `<main>`/`<header>` structure (currently asserts `max-w-2xl` on `<main>`).
- [ ] `src/routes/press/page.test.ts` — update for title-band markup; keep group/credit assertions.
- [ ] `src/routes/contact/page.test.ts` — update for title-band markup; add an assertion that **no `<form>`** exists (locks D-09).
- [ ] (optional) `src/routes/watch/[id]/page.test.ts` — add assertions that the iframe `src === video.embed` and `loading="lazy"` (verifies CONT-03 explicitly).
- [ ] New file (if extracted): `src/lib/components/CategoryChips.test.ts` — unit test the chip component in isolation (order, active state, click callback).
- [ ] Framework install: none — Vitest + jsdom already configured.

## Sources

### Primary (HIGH confidence)
- THIS codebase — read directly: `svelte.config.js`, `package.json`, `vite.config.ts` (presence), `src/app.css`, `src/routes/+layout.{svelte,ts}`, `src/routes/watch/[id]/{+page.svelte,+page.ts,page.test.ts}`, `src/routes/work/{+page.svelte,+page.ts,page.test.ts}`, `src/routes/work/[category]/{+page.svelte,+page.ts,page.test.ts}`, `src/routes/about/{+page.svelte,page.test.ts}`, `src/routes/press/{+page.svelte,+page.ts,_pressCredits.ts}`, `src/routes/contact/+page.svelte`, `src/lib/data/{index.ts,categories.ts,videos.ts,schema.ts}`, `src/lib/components/{VideoCard,CategoryTag,ContactBlock,TopNav}.svelte`, `src/lib/components/categoryAccent.ts`, `scripts/test-prerender-coverage.mjs`, `.planning/config.json`.
- Planning docs — `03-CONTEXT.md`, `03-UI-SPEC.md` (approved), `03-DISCUSSION-LOG.md`, `REQUIREMENTS.md`, `ROADMAP.md`, `STATE.md`.

### Secondary (MEDIUM confidence)
- SvelteKit Shallow Routing docs — `https://svelte.dev/docs/kit/shallow-routing` (confirms `replaceState`/`pushState` semantics; no `load` re-run; `''`/relative URL first arg).
- SvelteKit `$app/navigation` docs — `https://svelte.dev/docs/kit/$app-navigation`.

### Tertiary (LOW confidence — flagged for validation)
- Exact `page.url.searchParams` reactivity after a shallow `replaceState` write (Open Question 1) — recommended pattern avoids depending on it.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — read from `package.json`; zero new deps; pnpm-only confirmed.
- Architecture: HIGH — all five surfaces + data layer + test idiom read directly; patterns are the repo's own.
- Filter URL-sync mechanism: HIGH for the recommended pattern; MEDIUM on the underlying `page.url` shallow-reactivity (Open Question 1, mitigated by design).
- Pitfalls: HIGH — most are already documented in repo comments (Pitfall 7 Tailwind literals, `+page.test.ts` rename, base-path/trailing-slash) and the Phase 2 UI-REVIEW.

**Research date:** 2026-06-14
**Valid until:** 2026-07-14 (stable internal stack; frozen by fork — long validity)
