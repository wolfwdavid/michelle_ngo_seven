import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, unmount } from 'svelte';
import HeroPoster from './HeroPoster.svelte';

// Mock $app/paths so href assertions are deterministic regardless of BASE_PATH.
vi.mock('$app/paths', () => ({ base: '' }));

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

describe('HeroPoster — HERO-01 LCP attrs', () => {
  it('LCP attrs: <img> has loading="eager" and fetchpriority="high"', () => {
    component = mount(HeroPoster, { target: makeHost(), props: {} });
    const img = host.querySelector('img');
    expect(img?.getAttribute('loading')).toBe('eager');
    expect(img?.getAttribute('fetchpriority')).toBe('high');
  });
});

describe('HeroPoster — HERO-01 preload link', () => {
  it('preload link: <svelte:head> emits <link rel="preload" as="image"> for hero asset', () => {
    component = mount(HeroPoster, { target: makeHost(), props: {} });
    // <svelte:head> appends to document.head, not the host.
    const link = document.head.querySelector('link[rel="preload"][as="image"]');
    expect(link).not.toBeNull();
    expect(link?.getAttribute('fetchpriority')).toBe('high');
  });
});

describe('HeroPoster — HERO-02 name and tagline', () => {
  it('name and tagline: renders <h1>Michelle Ngo</h1> and a <p> containing "Filmmaker & Producer"', () => {
    component = mount(HeroPoster, { target: makeHost(), props: {} });
    const h1 = host.querySelector('h1');
    expect(h1?.textContent?.trim().toLowerCase()).toBe('michelle ngo');
    const text = host.textContent ?? '';
    expect(text).toMatch(/filmmaker\s*&\s*producer/i);
  });
});

describe('HeroPoster — HERO-03 PLAY REEL', () => {
  it('PLAY REEL href: anchor points to /watch/264677021 (producerReelId)', () => {
    component = mount(HeroPoster, { target: makeHost(), props: {} });
    const playReel = Array.from(host.querySelectorAll('a')).find((a) =>
      /play\s*reel/i.test(a.textContent ?? '')
    );
    expect(playReel).toBeDefined();
    expect(playReel?.getAttribute('href')).toMatch(/\/watch\/264677021$/);
  });

  it('PLAY REEL prefetch: anchor has data-sveltekit-preload-data="hover"', () => {
    component = mount(HeroPoster, { target: makeHost(), props: {} });
    const playReel = Array.from(host.querySelectorAll('a')).find((a) =>
      /play\s*reel/i.test(a.textContent ?? '')
    );
    expect(playReel?.getAttribute('data-sveltekit-preload-data')).toBe('hover');
  });
});

describe('HeroPoster — sentinel for TopNav IntersectionObserver (D-14)', () => {
  it('renders a div with id="hero-sentinel" inside the hero section', () => {
    component = mount(HeroPoster, { target: makeHost(), props: {} });
    const sentinel = host.querySelector('#hero-sentinel');
    expect(sentinel).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Phase 2 Wave 0 (TDD/Nyquist): HOME-05 carousel-first height cap.
//
// The home page is YouTube-style carousel-FIRST — the hero must not bury the
// first carousel row below the fold. UI-SPEC §Hero/Intro Band caps the hero to
// a viewport-fraction (min-h-[60vh] md:min-h-[70vh]) instead of full min-h-dvh,
// while keeping #hero-sentinel for TopNav's scroll-transparency observer.
//
// The `not.toMatch(/min-h-dvh/)` assertion is the load-bearing one: it FAILS
// against the inherited full-bleed hero (min-h-dvh) and turns GREEN when Plan
// 02-04 caps the height. This is the RED bar for HOME-05.
// ---------------------------------------------------------------------------
describe('HeroPoster — HOME-05 carousel-first height cap', () => {
  it('hero section is height-capped to viewport-fraction (min-h-[60vh]), NOT full min-h-dvh', () => {
    component = mount(HeroPoster, { target: makeHost(), props: {} });
    const section = host.querySelector('section');
    expect(section?.className).toMatch(/min-h-\[60vh\]/);
    expect(section?.className).not.toMatch(/min-h-dvh/);
  });

  it('retains #hero-sentinel for TopNav scroll-transparency observer', () => {
    component = mount(HeroPoster, { target: makeHost(), props: {} });
    expect(host.querySelector('#hero-sentinel')).not.toBeNull();
  });
});
