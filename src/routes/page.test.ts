import { afterEach, describe, expect, it, vi } from 'vitest';
import { load } from './+page';
import { getByCategory, getCategoriesInDisplayOrder, type Video } from '$lib/data';

// Phase 4 (Plan 04-03): the mount-based axe assertion needs $app/paths (VideoCard
// reads `base`) and $app/state (HeroPoster/TopNav-adjacent rune reads). Mock both so
// the home page mounts hermetically. The global IntersectionObserver stub
// (vitest-setup-ui.ts) covers HeroPoster's sentinel observer.
const { mockPage } = vi.hoisted(() => ({
  mockPage: {
    url: new URL('http://localhost/'),
    route: { id: '/' as string | null },
  },
}));
vi.mock('$app/state', () => ({ page: mockPage }));
vi.mock('$app/paths', () => ({ base: '' }));

import { mount, unmount } from 'svelte';
import { axe } from 'vitest-axe';
import Page from './+page.svelte';
import type { PageData } from './$types';

// ---------------------------------------------------------------------------
// Phase 2 Wave 0 (TDD/Nyquist): home loader contract for CONT-02 / HOME-01.
//
// This file is authored BEFORE the loader is rewritten (Plan 02-02). The
// current `+page.ts` still returns the inherited `_four` `{ videos }` shape,
// so these `{ rows }` assertions are EXPECTED to be RED until Wave 1 lands the
// PBS-first grouped loader. The file must EXECUTE under Vitest, not pass.
//
// Pure loader assertions — no Svelte component is mounted here (mirrors the
// data-layer half of src/routes/watch/[id]/page.test.ts).
// ---------------------------------------------------------------------------

type HomeRow = { category: string; videos: Video[] };

// SvelteKit's PageLoad generic widens the awaited return to
// `void | (... & Record<string, any>)`, blocking direct property access.
// Narrowing through this helper preserves the real runtime shape while keeping
// the static `import { load }` form (same idiom as watch/[id]/page.test.ts).
async function callLoad(): Promise<{ rows: HomeRow[] }> {
  const result = await load({} as Parameters<typeof load>[0]);
  if (!result) throw new Error('load() returned void');
  return result as { rows: HomeRow[] };
}

describe('/+page.ts load — CONT-02 / HOME-01 row ordering (UI-02/UI-03)', () => {
  it("rows[0].category is 'PBS American Portrait' (UI-02 pin)", async () => {
    const { rows } = await callLoad();
    expect(rows[0]?.category).toBe('PBS American Portrait');
  });

  it('categories after index 0 follow count-desc / ties-alpha order', async () => {
    const { rows } = await callLoad();
    // Pinned order = PBS first, then the display order with PBS removed.
    const expected = [
      'PBS American Portrait',
      ...getCategoriesInDisplayOrder().filter((c) => c !== 'PBS American Portrait'),
    ];
    // With the current catalog all 8 categories are non-empty, so the rendered
    // order equals the full pinned order (empty rows are dropped — see below).
    expect(rows.map((r) => r.category)).toEqual(expected);
  });

  it('no empty rows — every row has at least one video (UI-SPEC §Empty rows)', async () => {
    const { rows } = await callLoad();
    for (const r of rows) {
      expect(r.videos.length).toBeGreaterThan(0);
    }
  });

  it('within each row, every featured video precedes every non-featured (UI-03)', async () => {
    const { rows } = await callLoad();
    for (const r of rows) {
      const firstNonFeatured = r.videos.findIndex((v) => !v.featured);
      if (firstNonFeatured === -1) continue; // all featured — trivially ordered
      for (let i = firstNonFeatured; i < r.videos.length; i++) {
        expect(r.videos[i]!.featured).not.toBe(true);
      }
    }
  });

  it('within each row, non-featured videos are published-descending (UI-03)', async () => {
    const { rows } = await callLoad();
    for (const r of rows) {
      const nonFeatured = r.videos.filter((v) => !v.featured);
      for (let i = 1; i < nonFeatured.length; i++) {
        expect(
          nonFeatured[i - 1]!.published.localeCompare(nonFeatured[i]!.published)
        ).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('PBS row contains all PBS videos (CONT-02 grouping completeness, count = 18)', async () => {
    const { rows } = await callLoad();
    const pbsRow = rows.find((r) => r.category === 'PBS American Portrait');
    expect(pbsRow).toBeDefined();
    expect(pbsRow!.videos.length).toBe(getByCategory('PBS American Portrait').length);
  });
});

// ---------------------------------------------------------------------------
// Phase 4 (Plan 04-03) — structural a11y (QUAL-02) on the mounted home page with
// its real loader data. axe proves STRUCTURE only (roles/names/landmarks/list
// semantics) — color-contrast does NOT run under jsdom (RESEARCH §Pitfall 1).
// ---------------------------------------------------------------------------
describe('/ home route — QUAL-02 structural a11y (axe)', () => {
  let host: HTMLElement;
  let component: ReturnType<typeof mount> | undefined;

  afterEach(() => {
    if (component) {
      unmount(component);
      component = undefined;
    }
    host?.remove();
  });

  it('mounted home page has no structural a11y violations (contrast proven elsewhere)', async () => {
    // callLoad narrows category to `string`; Page's PageData wants the Category union.
    // The runtime shape is identical — cast for the mount prop (same idiom as work/page.test.ts).
    const data = (await callLoad()) as unknown as PageData;
    host = document.createElement('div');
    document.body.appendChild(host);
    component = mount(Page, { target: host, props: { data } });
    const results = await axe(host, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results).toHaveNoViolations();
  });
});
