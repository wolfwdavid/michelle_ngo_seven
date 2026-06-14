<!--
  Phase 2 HOME-01..05 + CONT-02: the carousel-first home composition.

  Replaces the inherited _four featured-grid home (D-22/D-28) with the
  YouTube-style layout:
    - <HeroPoster />: full-bleed (height-capped, HOME-05) hero + sentinel.
    - {#each data.rows} of <CarouselRow>: one horizontal carousel per non-empty
      category, in the loader's PBS-first display order (CONT-02 / HOME-01).
    - eager={i === 0} flags ONLY the first (PBS) row above-the-fold for LCP;
      CarouselRow internally narrows that to its first ≤5 cards (UI-07/QUAL-03).

  The catalog-wide /work overflow page (the old grid's overflow link) is a
  Phase 3 concern, not the carousel home — intentionally not here.
-->
<script lang="ts">
  import type { PageData } from './$types';
  import HeroPoster from '$lib/components/HeroPoster.svelte';
  import CarouselRow from '$lib/components/CarouselRow.svelte';

  let { data }: { data: PageData } = $props();
</script>

<svelte:head>
  <title>Michelle Ngo</title>
  <meta
    name="description"
    content="Filmmaker and producer Michelle Ngo. PBS American Portrait, HBO Max, HBO, Hulu, U2 Sphere broadcast credits. Watch the reel."
  />
</svelte:head>

<HeroPoster />

<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
  {#each data.rows as row, i (row.category)}
    <CarouselRow category={row.category} videos={row.videos} eager={i === 0} />
  {/each}
</div>
