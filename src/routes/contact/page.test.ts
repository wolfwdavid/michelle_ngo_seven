import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { mockPageContact } = vi.hoisted(() => ({
  mockPageContact: {
    url: new URL('http://localhost/contact/'),
    route: { id: '/contact' as string | null },
  },
}));
vi.mock('$app/state', () => ({ page: mockPageContact }));
vi.mock('$app/paths', () => ({ base: '' }));

import { mount, unmount } from 'svelte';
import { axe } from 'vitest-axe';
import Page from './+page.svelte';

let host: HTMLElement;
let component: ReturnType<typeof mount> | undefined;
beforeEach(() => {
  mockPageContact.url = new URL('http://localhost/contact/');
  mockPageContact.route = { id: '/contact' };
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

describe('/contact — CONT-01 / D-37 composition', () => {
  it('renders h1 with exact text "Contact"', () => {
    component = mount(Page, { target: makeHost(), props: {} });
    const h1 = host.querySelector('h1');
    expect(h1?.textContent?.trim()).toBe('Contact');
  });

  it('container uses max-w-2xl editorial width (D-37)', () => {
    // 04-05: landmark <main> lives once in +layout.svelte (D-05); page wrapper is a <div>.
    component = mount(Page, { target: makeHost(), props: {} });
    const container = host.querySelector('.max-w-2xl');
    expect(container?.className).toContain('max-w-2xl');
    expect(container?.className).toContain('mx-auto');
  });

  it('renders <ContactBlock /> with 5 channels in D-36 order (Email → Phone → IMDb → LinkedIn → Vimeo)', () => {
    component = mount(Page, { target: makeHost(), props: {} });
    const linkTexts = Array.from(host.querySelectorAll('a')).map((a) => a.textContent?.trim());
    expect(linkTexts).toEqual(['mynogo@gmail.com', '(917) 566-1976', 'IMDb', 'LinkedIn', 'Vimeo']);
  });

  it('does NOT render a <form> element (contact form Out of Scope; D-33 mailto: is the channel)', () => {
    component = mount(Page, { target: makeHost(), props: {} });
    const form = host.querySelector('form');
    expect(form).toBeNull();
  });

  it('renders the cinematic title band: h1 inside <header>, exactly one accent rule (Phase 3 D-05/D-06)', () => {
    component = mount(Page, { target: makeHost(), props: {} });
    const bandH1 = host.querySelector('header h1');
    expect(bandH1).not.toBeNull();
    expect(bandH1?.textContent?.trim()).toBe('Contact');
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
