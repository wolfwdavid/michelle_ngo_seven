---
phase: 02-carousel-home
plan: 03
type: execute
wave: 1
depends_on: ["02-01"]
files_modified:
  - src/lib/components/VideoCard.svelte
  - src/lib/components/CarouselRow.svelte
  - src/lib/components/HeroPoster.svelte
autonomous: true
requirements: [HOME-01, HOME-02, HOME-03, HOME-04, HOME-05]
must_haves:
  truths:
    - "A CarouselRow renders an accent-tinted <h2> category heading inside a <section aria-labelledby>"
    - "The track is a <ul role=list> of fixed-width snap cards that scroll horizontally (overflow-x-auto snap-x scrollbar-none)"
    - "Each card is the reused VideoCard linking to /watch/[id] — no iframe mounted in any card"
    - "Prev/Next arrow buttons (>=md) carry 'Scroll {Category} left/right' aria-labels and disable at the scroll extremes"
    - "Programmatic scroll respects prefers-reduced-motion; component is SSR/prerender-safe (no DOM at module scope)"
    - "VideoCard accepts an additive optional class prop applied to its <li> (existing VideoCard behavior unchanged)"
    - "HeroPoster is height-capped to min-h-[60vh] md:min-h-[70vh] and retains #hero-sentinel"
  artifacts:
    - path: "src/lib/components/CarouselRow.svelte"
      provides: "Net-new horizontal carousel row (heading + track + edge fades + arrows)"
      min_lines: 50
      contains: "role=\"list\""
    - path: "src/lib/components/VideoCard.svelte"
      provides: "Additive class? prop on the <li>"
      contains: "class:"
    - path: "src/lib/components/HeroPoster.svelte"
      provides: "Height-capped intro band, sentinel retained"
      contains: "min-h-[60vh]"
  key_links:
    - from: "src/lib/components/CarouselRow.svelte"
      to: "categoryAccent"
      via: "h2 class binding"
      pattern: "categoryAccent\\(category\\)"
    - from: "src/lib/components/CarouselRow.svelte"
      to: "VideoCard"
      via: "card render in track"
      pattern: "<VideoCard"
---

<objective>
Build the one net-new component, `CarouselRow.svelte` (heading + horizontal snap track + edge fades + arrow affordances, pure Svelte 5 runes, SSR-safe), make the minimal additive `class?` prop change to `VideoCard.svelte` so cards can be fixed-width snap track items in valid `<ul>`/`<li>` markup, and height-cap `HeroPoster.svelte` for the carousel-first home. This delivers the presentation half of HOME-01..04 plus HOME-05, turning the Wave 0 CarouselRow + HeroPoster tests GREEN.

Purpose: The carousel row is the project's signature experience; this plan builds it once, correctly, against the locked UI-SPEC and research patterns.
Output: `src/lib/components/CarouselRow.svelte` (new), additive `class?` on `VideoCard.svelte`, capped `HeroPoster.svelte`.
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/02-carousel-home/02-UI-SPEC.md
@.planning/phases/02-carousel-home/02-RESEARCH.md

<interfaces>
<!-- Reused contracts CarouselRow composes -->
```typescript
// src/lib/data/index.ts
export type { Category, Video };
export { categoryToSlug };               // categoryToSlug('PBS American Portrait') -> 'pbs-american-portrait'
// src/lib/components/categoryAccent.ts
export function categoryAccent(category: Category): string;   // -> 'text-cat-pbs' etc (literal map, Tailwind-safe)
```
```svelte
<!-- VideoCard.svelte current props (BEFORE this plan) -->
type Props = { video: Video; eager?: boolean };
<!-- Root element is <li><a href={`${base}/watch/${video.id}`} …>. -->
```
</interfaces>

@src/lib/components/VideoCard.svelte
@src/lib/components/VideoCard.test.ts
@src/lib/components/HeroPoster.svelte
@src/lib/components/categoryAccent.ts
@src/lib/components/TopNav.svelte
@src/lib/components/CarouselRow.test.ts
@src/lib/components/HeroPoster.test.ts
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Add additive class? prop to VideoCard (locked decision UI/Pitfall 3)</name>
  <files>src/lib/components/VideoCard.svelte</files>
  <read_first>
    - src/lib/components/VideoCard.svelte (the `type Props = { video; eager? }` block and the root `<li>` — the ONLY two lines that change)
    - src/lib/components/VideoCard.test.ts (existing tests that MUST still pass — single-`<a>`, thumb attrs, lazy/eager — proves the change is behavior-neutral)
    - .planning/phases/02-carousel-home/02-RESEARCH.md Pitfall 3 + Open Question 1 (the locked resolution: a minimal additive `class?` prop applied to VideoCard's `<li>`)
  </read_first>
  <behavior>
    - VideoCard with no `class` prop renders exactly as today (existing VideoCard.test.ts still passes — single `<a>`, lazy default, eager flag, thumb attrs).
    - VideoCard with `class="snap-start shrink-0 w-[70vw]"` applies those classes to its root `<li>`.
  </behavior>
  <action>
    Make a MINIMAL additive change to `src/lib/components/VideoCard.svelte` only:
    1. Extend the props type and destructure (keep `video`, `eager`):
       ```typescript
       type Props = {
         video: Video;
         /** First 8 cards above the fold pass eager={true} (D-17). */
         eager?: boolean;
         /** Additive (Phase 2 / UI-SPEC Pitfall 3): extra classes for the track <li> (default ''). */
         class?: string;
       };
       let { video, eager = false, class: className = '' }: Props = $props();
       ```
       (`class` is a reserved word → alias to `className` in destructuring.)
    2. Apply it to the root `<li>`: change `<li>` to `<li class={className}>`.
    Do NOT change anything else — not the `<a>`, the `<img>`, the markup order, or internal spacing. This is the single locked Phase 2 modification to VideoCard (UI-SPEC §Component Inventory says "reuse unchanged"; research Open Question 1 approves this additive prop as the valid-HTML resolution — note it in the SUMMARY as a Phase 2 decision).
  </action>
  <verify>
    <automated>pnpm test</automated>
  </verify>
  <acceptance_criteria>
    - `grep -q "class: className = ''" src/lib/components/VideoCard.svelte` (aliased reserved-word prop).
    - `grep -q "<li class={className}>" src/lib/components/VideoCard.svelte`.
    - The `<a>`, `<img>`, `<CategoryTag>`, `<h3>`, uploader `<p>` lines are byte-identical to before (no markup reordering).
    - `pnpm test` runs `src/lib/components/VideoCard.test.ts` and ALL existing VideoCard assertions still pass (single-`<a>` count === 1, lazy/eager, thumb attrs).
  </acceptance_criteria>
  <done>VideoCard accepts an optional `class` applied to its `<li>`; every pre-existing VideoCard test still passes (behavior unchanged).</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Build CarouselRow.svelte (heading + snap track + edge fades + arrows)</name>
  <files>src/lib/components/CarouselRow.svelte</files>
  <read_first>
    - .planning/phases/02-carousel-home/02-RESEARCH.md Pattern 3 (the full CarouselRow source skeleton — runes, scrollLeft state, $derived atStart/atEnd/hasOverflow, measure(), page(dir), $effect matchMedia, the exact track/li/fade/button markup) + Anti-Patterns + Pitfalls 1,2,4,5,6
    - .planning/phases/02-carousel-home/02-UI-SPEC.md §Carousel Row Contract + §Interaction & States + §Accessibility + §Spacing (44px touch target h-11 w-11)
    - src/lib/components/TopNav.svelte (canonical SSR-safe `$effect` browser-only pattern — DOM read only inside $effect)
    - src/lib/components/VideoCard.svelte (now accepts `class`; pass snap/width classes through it — NO wrapping <li>, avoid the double-<li> in Pitfall 3)
    - src/lib/components/categoryAccent.ts + src/lib/data/index.ts (categoryToSlug, Category, Video)
    - src/lib/components/CarouselRow.test.ts (the Wave 0 assertions this must satisfy — match the exact aria-labels, ul role, classes, arrow disabled-at-start)
  </read_first>
  <behavior>
    - Renders `<section aria-labelledby="row-{slug}">` with `<h2 id="row-{slug}" class="… {categoryAccent(category)}">{category}</h2>`.
    - Track is `<ul role="list">` with classes `flex gap-2 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-none [scroll-padding-inline:1rem] motion-reduce:scroll-auto`.
    - Each card: `<VideoCard {video} eager={eager && idx < 5} class="snap-start shrink-0 w-[70vw] sm:w-64 md:w-72 lg:w-80" />` — the snap/width classes land on VideoCard's `<li>` (valid `<ul>`>`<li>`).
    - Two `<button type="button">` arrows (`hidden md:flex` wrapper, `h-11 w-11`), aria-labels "Scroll {Category} left" / "Scroll {Category} right", `disabled`/`aria-disabled`/`tabindex=-1` at the respective extreme or when `!hasOverflow`.
    - Edge fades (left hidden at start, right hidden at end, both gated on hasOverflow), `pointer-events-none aria-hidden`.
    - No `<iframe>` anywhere. SSR-safe: scroll state initialized to safe defaults, DOM touched only in `$effect`/handlers. `prefers-reduced-motion` honored in `page()`.
  </behavior>
  <action>
    Create `src/lib/components/CarouselRow.svelte` following 02-RESEARCH.md Pattern 3 exactly. Key implementation requirements:

    Script (runes, NO stores, NO `window`/`document` at top level):
    - `type Props = { category: Category; videos: Video[]; eager?: boolean };` + `let { category, videos, eager = false }: Props = $props();`
    - `import { categoryToSlug } from '$lib/data'; import { categoryAccent } from './categoryAccent'; import VideoCard from './VideoCard.svelte';`
    - `const slug = categoryToSlug(category);`
    - `let track = $state<HTMLUListElement | null>(null);`
    - `let scrollLeft = $state(0); let scrollWidth = $state(0); let clientWidth = $state(0); let reduceMotion = $state(false);`
    - `let hasOverflow = $derived(scrollWidth > clientWidth + 1);` `let atStart = $derived(scrollLeft <= 1);` `let atEnd = $derived(scrollLeft + clientWidth >= scrollWidth - 1);`
    - `function measure() { if (!track) return; scrollLeft = track.scrollLeft; scrollWidth = track.scrollWidth; clientWidth = track.clientWidth; }`
    - `$effect(() => { if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; measure(); });` — guard `matchMedia` for jsdom (VALIDATION.md note; ReelStage-style `typeof … === 'function'` guard).
    - `function page(dir: 1 | -1) { if (!track || typeof track.scrollBy !== 'function') return; track.scrollBy({ left: dir * track.clientWidth * 0.9, behavior: reduceMotion ? 'auto' : 'smooth' }); }` — guard `scrollBy` for jsdom.

    Markup:
    - `<section aria-labelledby={`row-${slug}`} class="mb-8 md:mb-12">`
    - Heading bar: `<div class="flex items-center justify-between">` containing `<h2 id={`row-${slug}`} class={`text-xl md:text-2xl font-bold leading-tight ${categoryAccent(category)}`}>{category}</h2>` and a `<div class="hidden md:flex gap-2">` with the two arrow buttons.
    - Arrow buttons: `<button type="button" class="h-11 w-11 rounded-full bg-neutral-900/80 backdrop-blur hover:bg-neutral-800 text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950" aria-label={`Scroll ${category} left`} aria-disabled={atStart || !hasOverflow} tabindex={atStart || !hasOverflow ? -1 : 0} disabled={atStart || !hasOverflow} onclick={() => page(-1)}>` containing an inline SVG chevron `<svg aria-hidden="true" …>` (left chevron). Mirror for the right button: `Scroll ${category} right`, `atEnd`, `onclick={() => page(1)}`, right chevron.
    - Track container: `<div class="relative mt-4 md:mt-6">` with the two `{#if !atStart && hasOverflow}` / `{#if !atEnd && hasOverflow}` neutral gradient fade divs (`from-neutral-950 to-transparent`, `w-8 md:w-12`, `pointer-events-none absolute inset-y-0 z-10`, `aria-hidden="true"`), then the `<ul bind:this={track} onscroll={measure} role="list" class="flex gap-2 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-none [scroll-padding-inline:1rem] motion-reduce:scroll-auto">`.
    - Inside the ul: `{#each videos as video, idx (video.id)}<VideoCard {video} eager={eager && idx < 5} class="snap-start shrink-0 w-[70vw] sm:w-64 md:w-72 lg:w-80" />{/each}` — NO wrapping `<li>` (VideoCard IS the `<li>`; Pitfall 3 resolution).

    Anti-patterns to avoid (research): NO dynamic `text-cat-${slug}` (use `categoryAccent`), NO `<iframe>`, NO `onwheel`/`preventDefault`, NO roving-tabindex, NO ReelStage borrow, NO DOM at module/top-of-script scope.
  </action>
  <verify>
    <automated>pnpm test</automated>
  </verify>
  <acceptance_criteria>
    - File `src/lib/components/CarouselRow.svelte` exists (>= 50 lines).
    - `grep -q "role=\"list\"" src/lib/components/CarouselRow.svelte` and `grep -q "scrollbar-none" src/lib/components/CarouselRow.svelte` and `grep -q "snap-x" src/lib/components/CarouselRow.svelte`.
    - `grep -q "categoryAccent(category)" src/lib/components/CarouselRow.svelte` (no dynamic class string).
    - `grep -q 'aria-label={`Scroll ${category} left`}' src/lib/components/CarouselRow.svelte` and `…right` present.
    - `grep -q "h-11 w-11" src/lib/components/CarouselRow.svelte` (44px touch target).
    - `grep -q "<VideoCard" src/lib/components/CarouselRow.svelte` and NO literal `<iframe` in the file (`! grep -q "<iframe" src/lib/components/CarouselRow.svelte`).
    - `grep -q "behavior: reduceMotion ? 'auto' : 'smooth'" src/lib/components/CarouselRow.svelte`.
    - NO `window`/`document` outside `$effect`/handler bodies (manual check: only inside `$effect(() => …)` / `function page`).
    - `pnpm test` exits 0 — all 10 `CarouselRow.test.ts` assertions pass (section/h2/accent, card count, single watch-link, ul role + classes, arrow aria-labels, left-disabled-at-start, zero iframe, eager budget <=5, button type).
  </acceptance_criteria>
  <done>CarouselRow.svelte renders the contracted structure; all CarouselRow.test.ts assertions green; no iframe; SSR-safe runes.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 3: Height-cap HeroPoster for carousel-first home (HOME-05)</name>
  <files>src/lib/components/HeroPoster.svelte</files>
  <read_first>
    - src/lib/components/HeroPoster.svelte (the two `min-h-dvh` occurrences: the outer `<section>` ~line 31 and the inner content flex ~line 49; the `#hero-sentinel` div ~line 73 to KEEP)
    - .planning/phases/02-carousel-home/02-UI-SPEC.md §Hero / Intro Band (cap to min-h-[60vh] md:min-h-[70vh], keep sentinel, keep PLAY REEL CTA + name + tagline + scroll cue) + 02-RESEARCH.md Pitfall 7
    - src/lib/components/HeroPoster.test.ts (the Wave 0 HOME-05 cases this must satisfy: min-h-[60vh] present, min-h-dvh absent, sentinel present)
    - src/lib/components/TopNav.svelte (confirm it queries `#hero-sentinel` by id — do NOT remove the sentinel)
  </read_first>
  <behavior>
    - The hero `<section>` className includes `min-h-[60vh] md:min-h-[70vh]` and NO longer includes `min-h-dvh`.
    - The inner content flex container's `min-h-dvh` is likewise replaced with the capped values so the content stack matches the section height.
    - `#hero-sentinel`, the poster `<img>` LCP attrs, the `<h1>Michelle Ngo`, tagline, PLAY REEL CTA, and scroll cue are all unchanged.
  </behavior>
  <action>
    Edit `src/lib/components/HeroPoster.svelte` — replace BOTH `min-h-dvh` occurrences with `min-h-[60vh] md:min-h-[70vh]`:
    1. Outer section: `<section class="relative min-h-dvh w-full overflow-hidden bg-neutral-950">` → `<section class="relative min-h-[60vh] md:min-h-[70vh] w-full overflow-hidden bg-neutral-950">`.
    2. Inner content flex: `class="relative z-10 flex min-h-dvh flex-col items-start justify-end …"` → `class="relative z-10 flex min-h-[60vh] md:min-h-[70vh] flex-col items-start justify-end …"`.
    Leave EVERYTHING else byte-identical — the `<img>` LCP/fetchpriority/preload, the gradient overlay, the `<h1>`, tagline `<p>`, PLAY REEL `<a>`, scroll-cue `⌄`, and the `#hero-sentinel` div. Do NOT remove or move `#hero-sentinel` (TopNav's transparency `$effect` queries it by id — Pitfall 7).
  </action>
  <verify>
    <automated>pnpm test</automated>
  </verify>
  <acceptance_criteria>
    - `grep -c "min-h-\\[60vh\\] md:min-h-\\[70vh\\]" src/lib/components/HeroPoster.svelte` returns 2 (both occurrences capped).
    - `! grep -q "min-h-dvh" src/lib/components/HeroPoster.svelte` (no full-viewport class remains).
    - `grep -q 'id="hero-sentinel"' src/lib/components/HeroPoster.svelte` (sentinel retained).
    - `grep -q "PLAY REEL" src/lib/components/HeroPoster.svelte` and `grep -q "Michelle Ngo" src/lib/components/HeroPoster.svelte` (content intact).
    - `pnpm test` exits 0 — HeroPoster.test.ts (existing HERO-01/02/03 + new HOME-05 capped-height + sentinel) all pass.
  </acceptance_criteria>
  <done>HeroPoster is capped to 60/70vh with sentinel + all existing content intact; HeroPoster.test.ts fully green.</done>
</task>

</tasks>

<verification>
- `pnpm test` exits 0 (CarouselRow.test.ts + HeroPoster.test.ts + unchanged VideoCard.test.ts all green).
- `pnpm check` exits 0 (svelte-check: CarouselRow types, VideoCard `class` prop, HeroPoster).
- `pnpm lint` exits 0 (no new ESLint violations; CarouselRow uses base-path-safe VideoCard which already disables the navigation rule internally — CarouselRow itself adds no raw anchors).
- File ownership: only the three component files; no `+page.ts`/`+page.svelte` touched here (those are Plans 02 and 04).
</verification>

<success_criteria>
- CarouselRow.svelte exists and satisfies the full UI-SPEC §Carousel Row Contract (structure, ARIA, classes, arrows, fades, no iframe, SSR-safe runes, reduced-motion).
- VideoCard accepts an additive `class` with zero behavior change (existing tests pass).
- HeroPoster capped to 60/70vh, sentinel retained.
- `pnpm test` + `pnpm check` + `pnpm lint` all green.
</success_criteria>

<output>
After completion, create `.planning/phases/02-carousel-home/02-03-SUMMARY.md`
</output>
