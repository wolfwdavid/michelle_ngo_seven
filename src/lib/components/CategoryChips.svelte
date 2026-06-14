<!--
  CategoryChips — /work on-page category filter row (PAGE-02 / D-01..D-03).

  A horizontal, scrollable chip row that sits above the /work grid. The first
  chip is "All" (null selection = unfiltered); the rest are the 8 categories in
  the EXACT PBS-pinned home-carousel order (D-03), so the filter ordering matches
  what a visitor saw on the home page.

  Stateless/presentational: the parent owns the `selected` state and reacts to
  `onselect`. The active chip is distinguished by BOTH the per-category accent
  text color (categoryAccent literals only — never a dynamic `text-cat-${slug}`,
  Pitfall 3) AND a non-color marker (raised surface + ring + aria-pressed) so the
  active state is not color-only (UI-09 / accessibility).

  Chips are <button type="button"> (NOT links) — filtering is client-side and
  must not navigate; /work/[category] deep links remain a separate concern (D-04).
-->
<script lang="ts">
  import { getCategoriesInDisplayOrder, type Category } from '$lib/data';
  import { categoryAccent } from '$lib/components/categoryAccent';

  let {
    selected = null,
    onselect,
  }: { selected?: Category | null; onselect: (c: Category | null) => void } = $props();

  // PBS pinned to index 0, then the rest of the display order (D-03 — matches the
  // home carousels exactly). Mirrors src/routes/+page.ts's pinned-order idiom.
  const PBS: Category = 'PBS American Portrait';
  const ordered: Category[] = [PBS, ...getCategoriesInDisplayOrder().filter((c) => c !== PBS)];

  const baseChip =
    'rounded-full px-4 py-2 min-h-11 text-xs font-bold uppercase tracking-wider border ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ' +
    'focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 whitespace-nowrap transition-colors';
  const inactive =
    'bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10 hover:text-white';
</script>

<nav aria-label="Filter work by category">
  <ul class="flex gap-2 sm:gap-4 overflow-x-auto scroll-px-4 [scrollbar-width:none]">
    <li>
      <button
        type="button"
        aria-pressed={selected === null}
        onclick={() => onselect(null)}
        class="{baseChip} {selected === null
          ? 'bg-white text-neutral-950 border-white'
          : inactive}"
      >
        All
      </button>
    </li>
    {#each ordered as cat (cat)}
      <li>
        <button
          type="button"
          aria-pressed={selected === cat}
          onclick={() => onselect(cat)}
          class="{baseChip} {selected === cat
            ? `${categoryAccent(cat)} bg-white/10 ring-1 border-white/10`
            : inactive}"
        >
          {cat}
        </button>
      </li>
    {/each}
  </ul>
</nav>
