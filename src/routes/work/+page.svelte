<!--
  /work — full 56-card grid PLUS an on-page category-chip filter (PAGE-02 / D-01..D-04).

  Phase 3 filter contract:
    D-01 — A horizontal chip row (CategoryChips) sits above the grid; clicking a
           chip filters the grid client-side (Svelte 5 $state + $derived). No
           reload, no navigation.
    D-02 — The active filter mirrors into the URL as ?category=<slug> via
           replaceState, so the view is shareable / bookmarkable / reload-safe and
           restores on back/forward. Local $state is the source of truth; the URL
           is a one-way mirror (Pitfall 2).
    D-03 — Chip order = PBS pinned first, then home display order (encapsulated in
           CategoryChips so it matches the home carousels).
    D-04 — Additive only: /work stays a SINGLE statically prerendered page; the
           existing /work/[category] deep-link routes are untouched. +page.ts is
           unchanged (no entries(), no server query — Pitfall 1).

  Layout: single flat CSS grid, 2/3/4 responsive, tight YouTube-density gaps,
  max-w-7xl container. First 8 cards eager; rest lazy.
-->
<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve */
  import type { PageData } from './$types';
  import { browser } from '$app/environment';
  import { page } from '$app/state';
  import { replaceState, afterNavigate } from '$app/navigation';
  import { base } from '$app/paths';
  import VideoCard from '$lib/components/VideoCard.svelte';
  import CategoryChips from '$lib/components/CategoryChips.svelte';
  import { categoryToSlug, slugToCategory } from '$lib/data';
  import type { Category } from '$lib/data';

  let { data }: { data: PageData } = $props();

  // Resolve the active category from the URL's ?category=<slug> (null = 'All').
  // Guarded by `browser`: SvelteKit forbids reading url.searchParams during prerender
  // (the /work page is statically prerendered — Pitfall 1). On the server the prerendered
  // HTML is the unfiltered grid; the client applies ?category on hydration (below).
  function categoryFromUrl(): Category | null {
    if (!browser) return null;
    const slug = page.url.searchParams.get('category');
    return slug ? (slugToCategory(slug) ?? null) : null;
  }

  // 'All' = null. Local $state is the source of truth; the URL is a one-way mirror
  // (Pitfall 2). Prerendered HTML is the full grid (selected = null); the client reads
  // ?category from the URL on the FIRST `afterNavigate` (which also fires on initial
  // hydration) so a shared / reloaded / deep-linked filter is restored (D-02).
  let selected = $state<Category | null>(categoryFromUrl());

  // Initial restore + back/forward reconciliation (D-02): `afterNavigate` fires on the
  // initial client load AND on every real navigation (popstate / link), but NEVER on a
  // chip click (which merely `replaceState`-mirrors the URL). So restoring the filter
  // from the URL can never clobber a local click write — this sidesteps the page.url
  // shallow-reactivity ambiguity entirely (Pitfall 2).
  afterNavigate(() => {
    selected = categoryFromUrl();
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

<svelte:head>
  <title>Work — Michelle Ngo</title>
  <meta
    name="description"
    content="All 56 videos by filmmaker Michelle Ngo, organized by category."
  />
</svelte:head>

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
