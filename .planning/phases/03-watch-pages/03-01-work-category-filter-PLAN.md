---
phase: 03-watch-pages
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - src/lib/components/CategoryChips.svelte
  - src/lib/components/CategoryChips.test.ts
  - src/routes/work/+page.svelte
  - src/routes/work/page.test.ts
autonomous: true
requirements: [PAGE-02]
must_haves:
  truths:
    - "Visitor sees a chip row above the /work grid: 'All' first, then PBS American Portrait, then the remaining categories in home-carousel order"
    - "Clicking a category chip filters the grid client-side to only that category's videos, with no page reload or navigation"
    - "Clicking 'All' restores the full 56-video grid"
    - "The active filter is reflected in the URL as ?category=<slug> and is restored on reload / shared link / back button"
    - "/work remains a single statically prerendered page (build/work/index.html), with the 8 /work/<slug>/ deep-link routes unchanged"
  artifacts:
    - path: "src/lib/components/CategoryChips.svelte"
      provides: "Chip row component: All + categories in PBS-first home order, active state via categoryAccent, button-based, keyboard-reachable"
      min_lines: 30
    - path: "src/routes/work/+page.svelte"
      provides: "Work page wired with CategoryChips + $state selected + $derived filtered list + ?category replaceState URL sync + empty-state guard"
      contains: "CategoryChips"
    - path: "src/routes/work/page.test.ts"
      provides: "Mount tests for chip render order, click-filter, ?category init, replaceState call, empty-state guard (plus existing load tests)"
      contains: "replaceState"
  key_links:
    - from: "src/routes/work/+page.svelte"
      to: "src/lib/components/CategoryChips.svelte"
      via: "import + render above the existing grid <ul>"
      pattern: "import CategoryChips"
    - from: "src/routes/work/+page.svelte"
      to: "$app/navigation replaceState"
      via: "URL sync on chip select"
      pattern: "replaceState"
    - from: "src/routes/work/+page.svelte"
      to: "$lib/data getCategoriesInDisplayOrder / categoryToSlug / slugToCategory"
      via: "chip order + slug round-trip"
      pattern: "getCategoriesInDisplayOrder|categoryToSlug|slugToCategory"
---

<objective>
Build the Work page on-page category-chip filter (PAGE-02 / D-01..D-04) — the single
genuinely-new interactive build of Phase 3. A horizontal chip row sits above the existing
56-card grid; clicking a chip filters the grid client-side (Svelte 5 `$state` + `$derived`)
and mirrors the selection into the URL as `?category=<slug>` via `replaceState` (shareable,
bookmarkable, reload- and back-button-safe). `/work` stays a single statically prerendered
page; the existing `/work/[category]` deep-link routes are untouched (D-04).

Purpose: Satisfy the roadmap's "grid with a working category filter" criterion without
breaking static prerender and without duplicating any existing single-source-of-truth.
Output: `CategoryChips.svelte` (+ unit test), an updated `/work/+page.svelte`, and extended
`work/page.test.ts` mount tests.
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/03-watch-pages/03-CONTEXT.md
@.planning/phases/03-watch-pages/03-UI-SPEC.md
@.planning/phases/03-watch-pages/03-RESEARCH.md

<interfaces>
<!-- Contracts the executor needs. Extracted directly from the codebase — use these, do NOT re-explore. -->

From src/lib/data (index.ts surface):
```typescript
export type Category =
  | 'PBS American Portrait' | 'Promos & Trailers' | 'Branded Content'
  | 'Documentary / Short Film' | 'Reel' | 'Personal / Tribute'
  | 'Educational / Nonprofit' | 'Other';
export const CATEGORIES: readonly Category[];
export function categoryToSlug(category: Category): string;       // 'Documentary / Short Film' -> 'documentary-short-film'
export function slugToCategory(slug: string): Category | undefined;
export function getCategoriesInDisplayOrder(): readonly Category[]; // count-desc, ties-alpha (NOT PBS-pinned by itself)
export type Video = { id: string; title: string; category: Category; uploader: string;
  thumbnail: string; embed: string; published: string; featured: boolean; /* ...others */ };
```

From src/lib/components/categoryAccent.ts:
```typescript
import { categoryAccent } from '$lib/components/categoryAccent';
export function categoryAccent(category: Category): string; // returns a LITERAL 'text-cat-*' class
```

From src/lib/components/VideoCard.svelte (props — render unchanged):
```typescript
type Props = { video: Video; eager?: boolean; class?: string };
// Renders its own <li>. Parent supplies the <ul> grid wrapper.
```

CURRENT src/routes/work/+page.svelte (the file you are modifying — full current body):
```svelte
<script lang="ts">
  import type { PageData } from './$types';
  import VideoCard from '$lib/components/VideoCard.svelte';
  let { data }: { data: PageData } = $props();
</script>
<!-- <svelte:head> with title/description unchanged -->
<section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
  <ul class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
    {#each data.videos as video, i (video.id)}
      <VideoCard {video} eager={i < 8} />
    {/each}
  </ul>
</section>
```

CURRENT src/routes/work/+page.ts returns `{ videos: Video[] }` — all 56, featured-first then
published desc. DO NOT add `entries()` or a server query to /work (would break the single
static page — Pitfall 1). Keep +page.ts exactly as-is.

HOME chip-order reference — src/routes/+page.ts pins PBS first then display order:
```typescript
const PBS: Category = 'PBS American Portrait';
const ordered = getCategoriesInDisplayOrder();
const pinned: Category[] = [PBS, ...ordered.filter((c) => c !== PBS)];
```
The chip row MUST use this EXACT pinned order so it matches the home carousels (D-03).
</interfaces>
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Wave 0 — author CategoryChips component + its unit test, and extend work/page.test.ts with filter mount tests (RED)</name>
  <files>src/lib/components/CategoryChips.svelte, src/lib/components/CategoryChips.test.ts, src/routes/work/page.test.ts</files>
  <read_first>
    - src/routes/work/page.test.ts (current load-only tests — you APPEND, do not remove the 3 existing load tests)
    - src/routes/about/page.test.ts (canonical mount-test idiom: vi.hoisted + vi.mock $app/state/$app/paths, mount/unmount, makeHost)
    - src/routes/watch/[id]/page.test.ts (canonical idiom for mocking + mount with props)
    - src/lib/components/categoryAccent.ts (active-chip accent source — literal text-cat-* map)
    - src/lib/data/categories.ts and src/lib/data/videos.ts (CATEGORIES, categoryToSlug, slugToCategory, getCategoriesInDisplayOrder signatures + behavior)
    - src/routes/+page.ts (the PBS-pinned order the chips must replicate)
  </read_first>
  <behavior>
    CategoryChips.test.ts (mount the component in isolation):
    - Test 1: renders exactly 9 chip buttons (`button[type="button"]`): first label is "All", remaining 8 are the categories in PBS-pinned home order — assert the textContent array equals
      ['All','PBS American Portrait','Promos & Trailers', ...remaining categories in getCategoriesInDisplayOrder order with PBS removed and prepended].
      (Compute expected via [PBS, ...getCategoriesInDisplayOrder().filter(c=>c!=='PBS American Portrait')].)
    - Test 2: every chip is a `<button type="button">` (NOT an `<a>`); querySelectorAll('a').length === 0 inside the chip row.
    - Test 3: clicking a category chip invokes the `onselect` callback prop with that Category value; clicking "All" invokes it with `null`.
    - Test 4: when `selected` prop = a category, that chip carries the literal accent class from categoryAccent(category) AND an active marker (aria-pressed="true"); the "All" chip is NOT aria-pressed. When selected = null, the "All" chip is aria-pressed="true".

    work/page.test.ts (append a NEW describe block "/work — PAGE-02 category filter (mount)"; mount +page.svelte with props {data:{videos}}):
    - Must add: `vi.mock('$app/navigation', () => ({ replaceState: vi.fn() }))` (no existing test mocks it) and import { replaceState } to assert calls.
    - Use the about/page.test.ts mount idiom (vi.hoisted mockPage with url=new URL('http://localhost/work/'), route id '/work'; vi.mock $app/state + $app/paths base '').
    - Build data via the real load(): `const data = await load({} as ...)` (reuse callLoad pattern already in this file) so data.videos has all 56.
    - Test A (render): chip row renders 'All' + 8 categories in PBS-pinned order above the grid; grid shows all 56 cards initially (querySelectorAll on the grid <ul> > li length === 56).
    - Test B (click filter): clicking the 'Reel' chip (Reel has 4 videos) reduces the visible grid <li> count to 4; clicking 'All' restores 56.
    - Test C (?category init): set mockPage.url = new URL('http://localhost/work/?category=reel') BEFORE mount, mount, assert the grid shows only the 4 Reel cards (filter initialized from URL).
    - Test D (replaceState on select): clicking the 'Reel' chip calls replaceState with first arg ending in `/work/?category=reel` (base is ''); clicking 'All' calls replaceState with first arg equal to `/work/` (no query).
    - Test E (empty-state guard): render the page with props {data:{videos: []}} and a non-null selected (simulate by mounting then clicking a category whose filtered result is empty is hard with real data — instead assert the guard markup path: when the derived filtered list is empty the component renders text "No videos in this category yet." and a clear-filter control). Implement this test by passing an empty videos array and setting ?category=reel in the URL so filtered === [] → assert the host text contains "No videos in this category yet." and a clickable element whose text contains "Browse all of Michelle's work".

    These tests MUST FAIL on first run (RED) because CategoryChips.svelte does not yet exist and +page.svelte has no filter — that proves the test exercises real behavior.
  </behavior>
  <action>
    1. Create `src/lib/components/CategoryChips.svelte` with this contract (implement minimally so its own test can later go green in Task 2; for THIS task the file may be a first pass but must compile):
       - Props (Svelte 5 runes): `let { selected = null, onselect }: { selected?: Category | null; onselect: (c: Category | null) => void } = $props();`
       - Import `getCategoriesInDisplayOrder`, `categoryToSlug`, type `Category` from `$lib/data` and `categoryAccent` from `$lib/components/categoryAccent`.
       - Compute chip order: `const PBS: Category = 'PBS American Portrait'; const ordered = [PBS, ...getCategoriesInDisplayOrder().filter((c) => c !== PBS)];`
       - Markup: `<nav aria-label="Filter work by category">` wrapping a `<ul class="flex gap-2 sm:gap-4 overflow-x-auto scroll-px-4 [scrollbar-width:none]">`. First `<li>` is the "All" chip; then `{#each ordered as cat (cat)}` a chip per category.
       - Each chip is `<button type="button">` with base classes `rounded-full px-4 py-2 min-h-11 text-xs font-bold uppercase tracking-wider border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950`.
       - 'All' chip: `aria-pressed={selected === null}`, onclick `() => onselect(null)`. Active ('All' selected) → `bg-white text-neutral-950`; inactive → `bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10 hover:text-white`.
       - Category chip: `aria-pressed={selected === cat}`, onclick `() => onselect(cat)`. Active → `${categoryAccent(cat)} bg-white/10 ring-1 border-white/10` (accent text + ring + raised surface so distinction is NOT color-only — UI-09); inactive → `bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10 hover:text-white`.
       - DO NOT build any dynamic Tailwind class string like `text-cat-${slug}` (Pitfall 3); accent comes ONLY from categoryAccent(cat).
    2. Create `src/lib/components/CategoryChips.test.ts` per the <behavior> block (Tests 1-4). Use the about/page.test.ts mount idiom.
    3. Append the "/work — PAGE-02 category filter (mount)" describe block to `src/routes/work/page.test.ts` per the <behavior> block (Tests A-E), including `vi.mock('$app/navigation', () => ({ replaceState: vi.fn() }))` and the $app/state / $app/paths mocks. KEEP the existing 3 load tests and callLoad helper intact.
    4. Run the suite — these new tests are EXPECTED to fail (RED) until Task 2.
  </action>
  <verify>
    <automated>cd "C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_seven" && pnpm test -- src/lib/components/CategoryChips.test.ts src/routes/work/page.test.ts; echo "RED expected — new filter/component tests should currently fail"</automated>
  </verify>
  <acceptance_criteria>
    - `src/lib/components/CategoryChips.svelte` exists (grep `<nav aria-label="Filter work by category">` matches).
    - `src/lib/components/CategoryChips.test.ts` exists and contains a render-order assertion referencing 'All' (grep `'All'` matches).
    - `src/routes/work/page.test.ts` contains `vi.mock('$app/navigation'` AND `replaceState` (grep both match).
    - `src/routes/work/page.test.ts` still contains the original `returns all 56 videos` load test (grep `all 56 videos` matches — existing tests preserved).
    - Running the suite shows the new filter/CategoryChips tests present (failing is acceptable for this RED task).
  </acceptance_criteria>
  <done>CategoryChips component + its unit test exist; work/page.test.ts has filter mount tests (render order, click-filter, ?category init, replaceState, empty-state) that mock $app/navigation. New tests run (RED) while existing load tests stay green.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Wire the filter into /work/+page.svelte — $state + $derived + ?category replaceState sync + empty-state guard (GREEN)</name>
  <files>src/routes/work/+page.svelte</files>
  <read_first>
    - src/routes/work/+page.svelte (current body — you ADD a chip row above the existing grid; keep the grid + VideoCard usage unchanged)
    - src/lib/components/CategoryChips.svelte (the component from Task 1 — its onselect/selected contract)
    - src/routes/+page.ts (PBS-pinned order to replicate for any local ordering; chips already encapsulate it but slug round-trip must match)
    - src/lib/data/categories.ts (categoryToSlug / slugToCategory exact rule)
    - .planning/phases/03-watch-pages/03-RESEARCH.md §"Pattern 2" and §"Pitfall 1/2/4" (the exact recommended $state/$derived/replaceState pattern)
    - src/routes/work/page.test.ts (the GREEN target — your implementation must satisfy Tests A-E)
  </read_first>
  <action>
    Rewrite the `<script>` and template of `src/routes/work/+page.svelte` to add the filter. KEEP the existing `<svelte:head>` and the grid markup `<ul class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">` of `<VideoCard>`s exactly (D-04 reuse). Concrete implementation:

    Script:
    ```svelte
    <script lang="ts">
      /* eslint-disable svelte/no-navigation-without-resolve */
      import type { PageData } from './$types';
      import { page } from '$app/state';
      import { replaceState } from '$app/navigation';
      import { base } from '$app/paths';
      import VideoCard from '$lib/components/VideoCard.svelte';
      import CategoryChips from '$lib/components/CategoryChips.svelte';
      import { categoryToSlug, slugToCategory } from '$lib/data';
      import type { Category } from '$lib/data';

      let { data }: { data: PageData } = $props();

      // 'All' = null. Local $state is the source of truth; URL is a one-way mirror (Pitfall 2).
      let selected = $state<Category | null>(null);

      // Initialize / restore from ?category on mount AND on real back/forward navigation (D-02).
      $effect(() => {
        const slug = page.url.searchParams.get('category');
        selected = slug ? (slugToCategory(slug) ?? null) : null;
      });

      const filtered = $derived(
        selected ? data.videos.filter((v) => v.category === selected) : data.videos
      );

      function select(cat: Category | null) {
        selected = cat;
        const qs = cat ? `?category=${categoryToSlug(cat)}` : '';
        // base-path + trailing-slash safe (Pitfall 4): `${base}/work/` then optional query.
        replaceState(`${base}/work/${qs}`, {});
      }
    </script>
    ```

    Template (replace the section body; keep the head):
    ```svelte
    <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-6">
        <CategoryChips {selected} onselect={select} />
      </div>

      {#if filtered.length === 0}
        <div class="py-12 text-center">
          <p class="text-lg font-medium text-white">No videos in this category yet.</p>
          <button
            type="button"
            onclick={() => select(null)}
            class="mt-4 text-sm text-neutral-300 hover:text-white hover:underline underline-offset-2"
          >
            Browse all of Michelle's work.
          </button>
        </div>
      {:else}
        <ul class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
          {#each filtered as video, i (video.id)}
            <VideoCard {video} eager={i < 8} />
          {/each}
        </ul>
      {/if}
    </section>
    ```

    Also update the top decision-comment block: replace the `_four` `D-21..D-26` references with a `_seven` Phase 3 note documenting D-01..D-04 / UI-01..UI-04 (client-side chip filter, ?category URL sync via replaceState, additive to /work/[category] deep links, single prerendered page). Do NOT change `+page.ts`. Do NOT add `entries()`.
  </action>
  <verify>
    <automated>cd "C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_seven" && pnpm test -- src/routes/work/page.test.ts src/lib/components/CategoryChips.test.ts && pnpm check</automated>
  </verify>
  <acceptance_criteria>
    - `src/routes/work/+page.svelte` contains `import CategoryChips` AND `replaceState` AND `slugToCategory` (grep all three match).
    - `src/routes/work/+page.svelte` contains the empty-state string `No videos in this category yet.` (grep matches).
    - `src/routes/work/+page.svelte` contains the URL idiom `${base}/work/` (grep `\$\{base\}/work/` matches) — base-path safe.
    - `src/routes/work/+page.svelte` does NOT contain `entries` and does NOT contain a dynamic accent class `text-cat-$` (grep -L / negative check).
    - `pnpm test -- src/routes/work/page.test.ts src/lib/components/CategoryChips.test.ts` exits 0 (all Tests A-E + CategoryChips Tests 1-4 GREEN).
    - `pnpm check` exits 0 (no type errors).
  </acceptance_criteria>
  <done>/work renders the chip row above the grid; selecting a chip filters the grid via $derived, mirrors ?category=<slug> into the URL with replaceState, restores from URL on mount, and guards the empty state. All filter + component tests green; types clean.</done>
</task>

</tasks>

<verification>
- `pnpm test -- src/routes/work/page.test.ts src/lib/components/CategoryChips.test.ts` — all filter + chip tests green.
- `pnpm check` — no type errors.
- `pnpm build && pnpm test:prerender` — exactly 1 `build/work/index.html`, 8 `build/work/<slug>/index.html`, 56 `build/watch/<id>/index.html` (the filter did NOT fan /work into per-category pages — Pitfall 1 guard).
- Manual (Phase gate, not blocking this plan): `pnpm dev`, open `/work`, click chips → grid filters with no reload; `/work/?category=reel` loads pre-filtered; back button restores prior filter.
</verification>

<success_criteria>
- PAGE-02 satisfied: /work shows the full 56-card grid PLUS a working client-side category-chip filter ('All' first, PBS-pinned home order, no counts).
- Filter state mirrored in `?category=<slug>`; shareable, reload-safe, back-safe.
- /work stays a single statically prerendered page; /work/[category] deep links untouched.
- No new color/type/font tokens; accent via categoryAccent() literals only.
</success_criteria>

<output>
After completion, create `.planning/phases/03-watch-pages/03-01-SUMMARY.md`
</output>
