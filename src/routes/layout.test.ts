import { afterEach, describe, expect, it, vi } from 'vitest';

// +layout.svelte reads `base` from $app/paths (favicon/OG hrefs) — mock it so the
// mount is hermetic regardless of BASE_PATH (same idiom as the other layout-adjacent
// tests). TopNav (mounted by the layout) reads $app/state's `page` rune — mock it too;
// the IntersectionObserver stub it attaches on `/` is provided globally by
// vitest-setup-ui.ts.
const { mockPage } = vi.hoisted(() => ({
  mockPage: {
    url: new URL('http://localhost/'),
    route: { id: '/' as string | null },
  },
}));
vi.mock('$app/state', () => ({ page: mockPage }));
vi.mock('$app/paths', () => ({ base: '' }));

import { createRawSnippet, mount, unmount } from 'svelte';
import { axe } from 'vitest-axe';
import Layout from './+layout.svelte';

let host: HTMLElement;
let component: ReturnType<typeof mount> | undefined;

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

// A minimal routed-content snippet so the layout has something to render inside
// <main id="main">. createRawSnippet is the Svelte 5 way to hand a snippet to a
// component under test without authoring a .svelte fixture.
function pageContent() {
  return createRawSnippet(() => ({
    render: () => `<p>routed page content</p>`,
  }));
}

function mountLayout() {
  component = mount(Layout, {
    target: makeHost(),
    props: { children: pageContent() },
  });
}

describe('+layout.svelte — D-05 skip link + main landmark (QUAL-02)', () => {
  it('renders a "Skip to main content" link targeting #main', () => {
    mountLayout();
    const skip = host.querySelector('a[href="#main"]');
    expect(skip).not.toBeNull();
    expect(skip?.textContent?.trim()).toBe('Skip to main content');
  });

  it('the skip link is the FIRST focusable element in the layout', () => {
    mountLayout();
    const focusables = host.querySelectorAll('a, button, [tabindex]');
    const first = focusables[0] as HTMLElement | undefined;
    expect(first).toBeDefined();
    expect(first?.getAttribute('href')).toBe('#main');
  });

  it('the skip link uses the visually-hidden-until-focus pattern + the shared focus-ring class', () => {
    mountLayout();
    const skip = host.querySelector('a[href="#main"]');
    const cls = skip?.className ?? '';
    expect(cls).toContain('sr-only');
    expect(cls).toContain('focus:not-sr-only');
    // Exact shared focus-ring string (no second focus style invented).
    expect(cls).toContain('focus-visible:ring-2');
    expect(cls).toContain('focus-visible:ring-white');
    expect(cls).toContain('focus-visible:ring-offset-2');
    expect(cls).toContain('focus-visible:ring-offset-neutral-950');
  });

  it('renders a <main id="main"> landmark wrapping the routed content (skip target)', () => {
    mountLayout();
    const main = host.querySelector('main#main');
    expect(main).not.toBeNull();
    // The routed content lives inside the landmark.
    expect(main?.textContent).toContain('routed page content');
  });

  it('has no structural a11y violations (axe — structure only; contrast proven elsewhere)', async () => {
    mountLayout();
    const results = await axe(host, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results).toHaveNoViolations();
  });
});
