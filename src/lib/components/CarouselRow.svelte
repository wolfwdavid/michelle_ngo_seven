<!--
  Phase 2 HOME-01..04 + QUAL-03: the signature net-new component — a YouTube-style
  horizontal carousel row. Heading + horizontal snap track + edge fades + arrow
  affordances. Pure Svelte 5 runes; SSR/prerender-safe (no window/document at
  module or top-of-<script> scope — DOM is touched only inside $effect / handlers).

  Contract (02-UI-SPEC §Carousel Row Contract):
    - <section aria-labelledby="row-{slug}"> with accent-tinted <h2> heading.
    - <ul role="list"> flex track: overflow-x-auto snap-x snap-mandatory scrollbar-none.
    - Cards reuse VideoCard unchanged — VideoCard IS the <li> (Pitfall 3): the
      fixed-width + snap-start classes are passed via VideoCard's additive `class`
      prop so each card is a valid direct <li> child of the <ul>. NO wrapping <li>.
    - Two arrow buttons (≥md only), 44px touch target, aria-label "Scroll {Category}
      left/right", disabled at the respective scroll extreme or when !hasOverflow.
    - Neutral edge-fade gradients, gated on hasOverflow, aria-hidden.
    - No embed/iframe element — static thumbnails only (playback lives on /watch/[id], Phase 3).
    - prefers-reduced-motion honored in page() (behavior: 'auto').

  Anti-patterns avoided: no dynamic `text-cat-${slug}` (use categoryAccent),
  no embed/iframe, no onwheel/preventDefault, no roving-tabindex, no ReelStage borrow,
  no DOM at module/top-of-script scope.

  Phase 4 (02-UI-REVIEW cleanup): the track's arbitrary scroll-padding value is replaced
  by the scale utility `scroll-px-4` (identical 16px logical scroll padding; matches
  CategoryChips.svelte's existing `scroll-px-4`). Behavior unchanged.
-->
<script lang="ts">
  import type { Category, Video } from '$lib/data';
  import { categoryToSlug } from '$lib/data';
  import { categoryAccent } from './categoryAccent';
  import VideoCard from './VideoCard.svelte';

  type Props = { category: Category; videos: Video[]; eager?: boolean };
  let { category, videos, eager = false }: Props = $props();

  let slug = $derived(categoryToSlug(category));

  let track = $state<HTMLUListElement | null>(null);
  // SSR-safe defaults: at start, nothing measured yet → left fade hidden, no overflow.
  let scrollLeft = $state(0);
  let scrollWidth = $state(0);
  let clientWidth = $state(0);
  let reduceMotion = $state(false);
  // Phase 6 (HOVER-02/03 / D-06/D-07): hover-capability + reduced-motion gate the
  // card preview prop. SSR/prerender + touch default false → no preview wiring,
  // no eager iframe (D-08). Read inside the existing $effect (no second detector).
  let hoverCapable = $state(false);

  // Overflow only exists once content exceeds the viewport. Until measured
  // (clientWidth 0 on server / first paint) treat as "no overflow" so we don't
  // flash an enabled right-arrow on a non-scrolling row.
  let hasOverflow = $derived(scrollWidth > clientWidth + 1);
  let atStart = $derived(scrollLeft <= 1);
  let atEnd = $derived(scrollLeft + clientWidth >= scrollWidth - 1);

  // Preview opt-in: only hover-capable, fine-pointer, non-reduced-motion devices.
  // Server/prerender/touch default false → VideoCard receives preview=false → no
  // intent wiring, no iframe ever (HOVER-02 reduced-motion; HOVER-03 touch; D-08).
  let canPreview = $derived(hoverCapable && !reduceMotion);

  function measure() {
    if (!track) return;
    scrollLeft = track.scrollLeft;
    scrollWidth = track.scrollWidth;
    clientWidth = track.clientWidth;
  }

  // Browser-only (Svelte 5): runs after mount. matchMedia guarded for jsdom.
  $effect(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      hoverCapable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    }
    measure();
  });

  function page(dir: 1 | -1) {
    if (!track || typeof track.scrollBy !== 'function') return;
    track.scrollBy({
      left: dir * track.clientWidth * 0.9, // ~one viewport of cards
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }
</script>

<section aria-labelledby={`row-${slug}`} class="mb-8 md:mb-12">
  <div class="flex items-center justify-between">
    <h2
      id={`row-${slug}`}
      class={`text-xl md:text-2xl font-bold leading-tight ${categoryAccent(category)}`}
    >
      {category}
    </h2>

    <!-- Arrows: ≥md only (UI-05). 44px touch target via h-11 w-11. -->
    <div class="hidden md:flex gap-2">
      <button
        type="button"
        class="h-11 w-11 rounded-full bg-neutral-900/80 backdrop-blur hover:bg-neutral-800 text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
        aria-label={`Scroll ${category} left`}
        aria-disabled={atStart || !hasOverflow}
        tabindex={atStart || !hasOverflow ? -1 : 0}
        disabled={atStart || !hasOverflow}
        onclick={() => page(-1)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="h-5 w-5"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button
        type="button"
        class="h-11 w-11 rounded-full bg-neutral-900/80 backdrop-blur hover:bg-neutral-800 text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
        aria-label={`Scroll ${category} right`}
        aria-disabled={atEnd || !hasOverflow}
        tabindex={atEnd || !hasOverflow ? -1 : 0}
        disabled={atEnd || !hasOverflow}
        onclick={() => page(1)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="h-5 w-5"
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>
    </div>
  </div>

  <div class="relative mt-4 md:mt-6">
    <!-- Left edge fade (UI): hidden at start; neutral, never tinted. -->
    {#if !atStart && hasOverflow}
      <div
        class="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 md:w-12 bg-gradient-to-r from-neutral-950 to-transparent"
        aria-hidden="true"
      ></div>
    {/if}
    <!-- Right edge fade. -->
    {#if !atEnd && hasOverflow}
      <div
        class="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 md:w-12 bg-gradient-to-l from-neutral-950 to-transparent"
        aria-hidden="true"
      ></div>
    {/if}

    <ul
      bind:this={track}
      onscroll={measure}
      role="list"
      class="flex gap-2 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-none scroll-px-4 motion-reduce:scroll-auto"
    >
      {#each videos as video, idx (video.id)}
        <!-- VideoCard IS the <li>; pass snap/width via its additive class prop (Pitfall 3). -->
        <VideoCard
          {video}
          eager={eager && idx < 5}
          preview={canPreview}
          class="snap-start shrink-0 w-[70vw] sm:w-64 md:w-72 lg:w-80"
        />
      {/each}
    </ul>
  </div>
</section>
