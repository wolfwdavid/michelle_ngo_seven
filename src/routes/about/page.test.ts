import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Mock $app/state + $app/paths BEFORE Page import (Phase 5 pattern).
const { mockPageAbout } = vi.hoisted(() => ({
  mockPageAbout: {
    url: new URL('http://localhost/about/'),
    route: { id: '/about' as string | null },
  },
}));
vi.mock('$app/state', () => ({ page: mockPageAbout }));
vi.mock('$app/paths', () => ({ base: '' }));

import { mount, unmount } from 'svelte';
import { axe } from 'vitest-axe';
import Page from './+page.svelte';

let host: HTMLElement;
let component: ReturnType<typeof mount> | undefined;
beforeEach(() => {
  mockPageAbout.url = new URL('http://localhost/about/');
  mockPageAbout.route = { id: '/about' };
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

describe('/about — ABT-01 / ABT-02 / D-22 composition', () => {
  it('renders h1 with exact text "About"', () => {
    component = mount(Page, { target: makeHost(), props: {} });
    const h1 = host.querySelector('h1');
    expect(h1?.textContent?.trim()).toBe('About');
  });

  it('renders a bio paragraph at least 80 chars long with at least one first-person token (D-17)', () => {
    component = mount(Page, { target: makeHost(), props: {} });
    const paragraphs = Array.from(host.querySelectorAll('p'));
    // Find a paragraph that's long enough to be the bio (placeholder "Coming soon." is 12 chars).
    const bio = paragraphs.find((p) => (p.textContent?.trim().length ?? 0) >= 80);
    expect(bio, 'bio paragraph (>=80 chars) not found').toBeDefined();
    const text = bio?.textContent ?? '';
    // D-17 first-person voice: at least one of the canonical first-person tokens.
    expect(
      /\bI'?m\b|\bI\s+(make|love|work|am)\b|\bmy\b/.test(text),
      `bio paragraph did not contain a first-person token: "${text.slice(0, 80)}..."`
    ).toBe(true);
  });

  it('container uses max-w-2xl editorial width (D-21)', () => {
    // 04-05: the landmark <main> now lives once in +layout.svelte (D-05); this page's
    // editorial-width wrapper is a plain <div> to avoid nested <main> at runtime.
    component = mount(Page, { target: makeHost(), props: {} });
    const container = host.querySelector('.max-w-2xl');
    expect(container?.className).toContain('max-w-2xl');
    expect(container?.className).toContain('mx-auto');
    expect(container?.className).toContain('px-4');
    expect(container?.className).toContain('sm:px-6');
    expect(container?.className).toContain('lg:px-8');
  });

  it('renders <ContactBlock /> with 5 channels in D-36 order (Email → Phone → IMDb → LinkedIn → Vimeo)', () => {
    component = mount(Page, { target: makeHost(), props: {} });
    const linkTexts = Array.from(host.querySelectorAll('a')).map((a) => a.textContent?.trim());
    expect(linkTexts).toEqual(['mynogo@gmail.com', '(917) 566-1976', 'IMDb', 'LinkedIn', 'Vimeo']);
  });

  it('renders the cinematic title band: h1 inside <header>, exactly one accent rule (Phase 3 D-05/D-06)', () => {
    component = mount(Page, { target: makeHost(), props: {} });
    const bandH1 = host.querySelector('header h1');
    expect(bandH1).not.toBeNull();
    expect(bandH1?.textContent?.trim()).toBe('About');
    const rules = Array.from(host.querySelectorAll('div')).filter(
      (d) => d.className.includes('w-12') && d.className.includes('h-0.5')
    );
    expect(rules.length).toBe(1);
  });

  // Phase 4 (Plan 04-03) — structural a11y (QUAL-02). axe STRUCTURE only;
  // contrast proven by the computed table + --color-muted, not jsdom (Pitfall 1).
  it('has no structural a11y violations (axe; contrast proven elsewhere)', async () => {
    component = mount(Page, { target: makeHost(), props: {} });
    const results = await axe(host, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results).toHaveNoViolations();
  });
});
