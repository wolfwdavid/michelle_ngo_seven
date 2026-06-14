/**
 * /+page.ts — Phase 2 carousel-home route loader (CONT-02 / HOME-01).
 *
 * Replaces the inherited "featured-only flat list" with a grouped, ordered
 * { category, videos }[] feed for the YouTube-style carousel rows.
 *
 * Ordering (02-UI-SPEC §Row ordering):
 *   UI-02 — PBS American Portrait pinned to index 0 (flagship), even though it
 *           already sorts first today by count. Pinning guards against a future
 *           catalog change demoting it.
 *   getCategoriesInDisplayOrder() — count-desc, ties-alpha for the rest.
 *   UI-03 — within each row: featured-first, then published descending
 *           (same idiom as /watch/[id]'s rail sort).
 *   Empty rows — any category with zero public videos produces no row.
 *
 * Pure build-time composition of existing $lib/data helpers — no new data-layer
 * helper. Prerendered (no client fetch).
 */
import type { PageLoad } from './$types';
import {
  getByCategory,
  getCategoriesInDisplayOrder,
  type Category,
  type Video,
} from '$lib/data';

const PBS: Category = 'PBS American Portrait';

export type HomeRow = { category: Category; videos: Video[] };

export const load: PageLoad = () => {
  // getCategoriesInDisplayOrder() = count-desc, ties-alpha (already PBS-first today).
  // UI-02 LOCK: pin PBS to index 0 so a future catalog change can't demote the flagship.
  const ordered = getCategoriesInDisplayOrder();
  const pinned: Category[] = [PBS, ...ordered.filter((c) => c !== PBS)];

  const rows: HomeRow[] = pinned
    .map((category) => ({
      category,
      // UI-03: featured-first, then published desc (matches /watch rail sort).
      // getByCategory() returns a readonly array — spread before .toSorted.
      videos: [...getByCategory(category)].toSorted((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.published.localeCompare(a.published);
      }),
    }))
    // UI-SPEC §Empty rows: never render a bare heading for an empty category.
    .filter((row) => row.videos.length > 0);

  return { rows };
};
