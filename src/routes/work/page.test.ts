import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { load } from './+page';

// Mock $app/state + $app/paths + $app/navigation BEFORE the Page import
// (about/page.test.ts mount idiom). vi.hoisted lifts mockPage alongside the
// vi.mock factory. replaceState is mocked so we can assert the URL-sync calls
// (D-02) without a real navigation in the jsdom worker.
const { mockPage } = vi.hoisted(() => ({
  mockPage: {
    url: new URL('http://localhost/work/'),
    route: { id: '/work' as string | null },
  },
}));
vi.mock('$app/state', () => ({ page: mockPage }));
vi.mock('$app/paths', () => ({ base: '' }));
// jsdom mount runs as the client — browser:true so the ?category synchronous init
// (guarded by `browser` in +page.svelte to stay prerender-safe) reads the URL.
vi.mock('$app/environment', () => ({ browser: true }));
// afterNavigate is a no-op in tests (no real navigation fires) — it only drives the
// back/forward filter restore, which is exercised manually at the Phase gate.
vi.mock('$app/navigation', () => ({ replaceState: vi.fn(), afterNavigate: vi.fn() }));

import { flushSync, mount, unmount } from 'svelte';
import { axe } from 'vitest-axe';
import { replaceState } from '$app/navigation';
import type { Video } from '$lib/data';
import Page from './+page.svelte';

// SvelteKit's PageLoad generic widens the awaited return to `void | (... & Record<string, any>)`,
// which blocks direct property access. Narrowing through a small helper preserves the
// real runtime shape while keeping the static `import { load }` form. The narrow returns
// the real `{ videos: Video[] }` shape so the result can also feed the mount tests'
// `props: { data }` (the page renders full Video records).
async function callLoad(event: Parameters<typeof load>[0]): Promise<{ videos: Video[] }> {
  const result = await load(event);
  if (!result) throw new Error('load() returned void');
  return result as { videos: Video[] };
}

describe('/work +page.ts load — GRID-02 + D-24 + D-25', () => {
  it('returns all 56 videos (D-24: no implicit category filter)', async () => {
    const result = await callLoad({} as Parameters<typeof load>[0]);
    expect(result.videos.length).toBe(56);
  });

  it('sort order: featured first, then published date descending (D-25)', async () => {
    const result = await callLoad({} as Parameters<typeof load>[0]);
    const sorted = result.videos;
    // Featured-first: every featured video appears before every non-featured.
    const firstNonFeatured = sorted.findIndex((v: { featured: boolean }) => !v.featured);
    if (firstNonFeatured >= 0) {
      for (let i = firstNonFeatured; i < sorted.length; i++) {
        expect(sorted[i]?.featured).toBe(false);
      }
    }
    // Within non-featured: published date descending.
    const nonFeatured = sorted.filter((v: { featured: boolean }) => !v.featured);
    for (let i = 1; i < nonFeatured.length; i++) {
      const prev = nonFeatured[i - 1]!.published;
      const curr = nonFeatured[i]!.published;
      expect(prev.localeCompare(curr)).toBeGreaterThanOrEqual(0);
    }
  });

  it('result.videos is a NEW array (does NOT mutate the shared videos export)', async () => {
    const result = await callLoad({} as Parameters<typeof load>[0]);
    // Different reference from the live `$lib/data` videos array.
    const live = (await import('$lib/data')).videos;
    expect(result.videos).not.toBe(live);
  });
});

// ---------------------------------------------------------------------------
// PAGE-02 — on-page category-chip filter (D-01..D-04 / UI-01..UI-04).
// Mounts +page.svelte with the real load() data (all 56), drives the chip row,
// and asserts client-side filtering + ?category replaceState sync + empty state.
// ---------------------------------------------------------------------------

let host: HTMLElement;
let component: ReturnType<typeof mount> | undefined;

beforeEach(() => {
  mockPage.url = new URL('http://localhost/work/');
  mockPage.route = { id: '/work' };
  vi.mocked(replaceState).mockClear();
});
afterEach(() => {
  if (component) {
    unmount(component);
    component = undefined;
  }
  host?.remove();
});
function makeHost(): HTMLElement {
  host = document.createElement('div');
  document.body.appendChild(host);
  return host;
}
function gridItems(): HTMLLIElement[] {
  // The card grid is the <ul class="grid ...">; the chip row is a <nav><ul>.
  const grid = host.querySelector('ul.grid');
  return grid ? Array.from(grid.querySelectorAll(':scope > li')) : [];
}
function chipByLabel(label: string): HTMLButtonElement {
  const btn = Array.from(host.querySelectorAll('nav button[type="button"]')).find(
    (b) => b.textContent?.trim() === label
  ) as HTMLButtonElement | undefined;
  if (!btn) throw new Error(`chip "${label}" not found`);
  return btn;
}

describe('/work — PAGE-02 category filter (mount)', () => {
  it('Test A (render): chip row shows All + 8 categories in PBS order; grid shows all 56 cards', async () => {
    const data = await callLoad({} as Parameters<typeof load>[0]);
    component = mount(Page, { target: makeHost(), props: { data } });

    const chipLabels = Array.from(host.querySelectorAll('nav button[type="button"]')).map((b) =>
      b.textContent?.trim()
    );
    expect(chipLabels[0]).toBe('All');
    expect(chipLabels[1]).toBe('PBS American Portrait');
    expect(chipLabels.length).toBe(9);

    expect(gridItems().length).toBe(56);
  });

  it('Test B (click filter): clicking "Reel" (4 videos) reduces grid to 4; "All" restores 56', async () => {
    const data = await callLoad({} as Parameters<typeof load>[0]);
    component = mount(Page, { target: makeHost(), props: { data } });

    chipByLabel('Reel').click();
    flushSync();
    expect(gridItems().length).toBe(4);

    chipByLabel('All').click();
    flushSync();
    expect(gridItems().length).toBe(56);
  });

  it('Test C (?category init): URL ?category=reel renders only the 4 Reel cards', async () => {
    mockPage.url = new URL('http://localhost/work/?category=reel');
    const data = await callLoad({} as Parameters<typeof load>[0]);
    component = mount(Page, { target: makeHost(), props: { data } });
    flushSync();
    expect(gridItems().length).toBe(4);
  });

  it('Test D (replaceState on select): "Reel" -> /work/?category=reel; "All" -> /work/', async () => {
    const data = await callLoad({} as Parameters<typeof load>[0]);
    component = mount(Page, { target: makeHost(), props: { data } });

    chipByLabel('Reel').click();
    flushSync();
    const reelCall = vi.mocked(replaceState).mock.calls.at(-1);
    expect(String(reelCall?.[0])).toMatch(/\/work\/\?category=reel$/);

    chipByLabel('All').click();
    flushSync();
    const allCall = vi.mocked(replaceState).mock.calls.at(-1);
    expect(String(allCall?.[0])).toBe('/work/');
  });

  it('Test E (empty-state guard): empty videos + ?category=reel renders the empty-state copy + clear control', async () => {
    mockPage.url = new URL('http://localhost/work/?category=reel');
    component = mount(Page, { target: makeHost(), props: { data: { videos: [] } } });
    flushSync();

    expect(host.textContent).toContain('No videos in this category yet.');
    const clear = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes("Browse all of Michelle's work")
    );
    expect(clear, 'clear-filter control not found').toBeDefined();
  });

  // -------------------------------------------------------------------------
  // Phase 4 (Plan 04-03) — structural a11y (QUAL-02) on the mounted /work page
  // (chip filter + card grid). axe proves STRUCTURE only; contrast proven elsewhere.
  // -------------------------------------------------------------------------
  it('Test F (axe): mounted /work page has no structural a11y violations', async () => {
    const data = await callLoad({} as Parameters<typeof load>[0]);
    component = mount(Page, { target: makeHost(), props: { data } });
    flushSync();
    const results = await axe(host, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results).toHaveNoViolations();
  });
});
