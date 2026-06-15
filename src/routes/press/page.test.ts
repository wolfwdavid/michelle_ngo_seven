import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { load } from './+page';
import type { PageData } from './$types';

// Mock $app/state + $app/paths BEFORE Page import (Phase 5 PBS page.test.ts pattern).
const { mockPagePress } = vi.hoisted(() => ({
  mockPagePress: {
    url: new URL('http://localhost/press/'),
    route: { id: '/press' as string | null },
  },
}));
vi.mock('$app/state', () => ({ page: mockPagePress }));
vi.mock('$app/paths', () => ({ base: '' }));

import { mount, unmount } from 'svelte';
import { axe } from 'vitest-axe';
import Page from './+page.svelte';

async function callLoad(): Promise<PageData> {
  const event = {} as Parameters<typeof load>[0];
  const result = await load(event);
  if (!result) throw new Error('load() returned void');
  return result as PageData;
}

let host: HTMLElement;
let component: ReturnType<typeof mount> | undefined;
beforeEach(() => {
  mockPagePress.url = new URL('http://localhost/press/');
  mockPagePress.route = { id: '/press' };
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

const EXPECTED_PRESTIGE_ORDER = [
  'HBO Max',
  'HBO',
  'PBS',
  'ABC News',
  'U2',
  'Amazon News',
  'Music Box Films',
  'Monument Releasing',
  'Cargo Film & Releasing',
  'AZPM',
  'HBODocs',
  'GrasshalmClips',
  'Lenny Cooke (Movie)',
];

describe('/press load — PRES-01 / PRES-02', () => {
  it('returns 13 groups in prestige order', async () => {
    const data = await callLoad();
    expect(data.groups.length).toBe(13);
    expect(data.groups.map((g) => g.network)).toEqual(EXPECTED_PRESTIGE_ORDER);
  });
});

describe('/press render — D-12, D-13, D-14, D-15, D-16', () => {
  it('renders h1 with exact text "Press" (D-12 step 1)', async () => {
    const data = await callLoad();
    component = mount(Page, { target: makeHost(), props: { data } });
    const h1 = host.querySelector('h1');
    expect(h1?.textContent?.trim()).toBe('Press');
  });

  it('renders 13 <section> elements with h2 labels in prestige order', async () => {
    const data = await callLoad();
    component = mount(Page, { target: makeHost(), props: { data } });
    const sections = Array.from(host.querySelectorAll('section'));
    expect(sections.length).toBe(13);
    const h2Texts = sections.map((s) => s.querySelector('h2')?.textContent?.trim() ?? '');
    expect(h2Texts).toEqual(EXPECTED_PRESTIGE_ORDER);
  });

  it('renders 13 credit anchors total, each pointing to /watch/[id] with hover prefetch (D-13)', async () => {
    const data = await callLoad();
    component = mount(Page, { target: makeHost(), props: { data } });
    const creditLinks = Array.from(host.querySelectorAll('a[href^="/watch/"]'));
    expect(creditLinks.length).toBe(13);
    for (const a of creditLinks) {
      expect(a.getAttribute('data-sveltekit-preload-data')).toBe('hover');
      expect(a.getAttribute('href')).toMatch(/^\/watch\/.+$/);
    }
  });

  it('no section h2 carries a count suffix (D-16)', async () => {
    const data = await callLoad();
    component = mount(Page, { target: makeHost(), props: { data } });
    const h2s = Array.from(host.querySelectorAll('h2'));
    for (const h of h2s) {
      // Verify the heading does NOT end with parenthesized digit count like " (1)" or " (13)".
      expect(h.textContent?.trim() ?? '').not.toMatch(/\(\d+\)\s*$/);
    }
  });

  it('container uses max-w-3xl editorial width (D-14)', async () => {
    // 04-05: landmark <main> lives once in +layout.svelte (D-05); page wrapper is a <div>.
    const data = await callLoad();
    component = mount(Page, { target: makeHost(), props: { data } });
    const container = host.querySelector('.max-w-3xl');
    expect(container?.className).toContain('max-w-3xl');
    expect(container?.className).toContain('px-4');
    expect(container?.className).toContain('sm:px-6');
    expect(container?.className).toContain('lg:px-8');
  });

  it('renders the cinematic title band: h1 inside <header>, exactly one accent rule (Phase 3 D-05/D-06)', async () => {
    const data = await callLoad();
    component = mount(Page, { target: makeHost(), props: { data } });
    const bandH1 = host.querySelector('header h1');
    expect(bandH1).not.toBeNull();
    expect(bandH1?.textContent?.trim()).toBe('Press');
    const rules = Array.from(host.querySelectorAll('div')).filter(
      (d) => d.className.includes('w-12') && d.className.includes('h-0.5')
    );
    expect(rules.length).toBe(1);
  });

  // Phase 4 (Plan 04-03) — structural a11y (QUAL-02). axe STRUCTURE only;
  // contrast proven by the computed table + --color-muted, not jsdom (Pitfall 1).
  it('has no structural a11y violations (axe; contrast proven elsewhere)', async () => {
    const data = await callLoad();
    component = mount(Page, { target: makeHost(), props: { data } });
    const results = await axe(host, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results).toHaveNoViolations();
  });
});
