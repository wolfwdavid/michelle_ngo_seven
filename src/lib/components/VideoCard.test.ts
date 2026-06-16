import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, unmount } from 'svelte';
import { axe } from 'vitest-axe';
import VideoCard from './VideoCard.svelte';
import { getById, type Video } from '$lib/data';
// RED: ./previewUrl does not exist yet (lands in Plan 06-02). This unresolved
// import is part of this file's intended Wave 0 failure.
import { buildPreviewUrl } from './previewUrl';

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

function reel(): Video {
  const v = getById('264677021');
  if (!v) throw new Error('test fixture missing: vimeo:264677021');
  return v;
}

function yt(): Video {
  const v = getById('9Zmw69UZSsI');
  if (!v) throw new Error('test fixture missing: youtube:9Zmw69UZSsI');
  return v;
}

describe('VideoCard — GRID-01 (thumb + title + tag + uploader)', () => {
  it('renders thumb img with the video thumbnail URL', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    const img = host.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe(reel().thumbnail);
  });

  it('renders title as h3 with the video title', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    const h3 = host.querySelector('h3');
    expect(h3?.textContent?.trim()).toBe(reel().title);
  });

  it('renders uploader text', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    expect(host.textContent).toContain(reel().uploader);
  });

  it('renders category tag with the video category text', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    expect(host.textContent).toContain(reel().category);
  });

  it('alt attribute matches video.title (D-18)', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    const img = host.querySelector('img');
    expect(img?.getAttribute('alt')).toBe(reel().title);
  });
});

describe('VideoCard — GRID-03 lazy loading (D-17)', () => {
  it('eager prop defaults to false → loading="lazy"', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    const img = host.querySelector('img');
    expect(img?.getAttribute('loading')).toBe('lazy');
  });

  it('eager={true} → loading="eager" (first 8 above the fold)', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel(), eager: true } });
    const img = host.querySelector('img');
    expect(img?.getAttribute('loading')).toBe('eager');
  });

  it('decoding="async" on every thumb (D-17)', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    expect(host.querySelector('img')?.getAttribute('decoding')).toBe('async');
  });

  it('thumb wrapper uses aspect-video class (D-10) and bg-neutral-900 (D-16)', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    const wrapper = host.querySelector('img')?.parentElement;
    expect(wrapper?.className).toMatch(/aspect-video/);
    expect(wrapper?.className).toMatch(/bg-neutral-900/);
  });

  it('img has transition-opacity class for D-16 fade-in', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    expect(host.querySelector('img')?.className).toMatch(/transition-opacity/);
  });
});

describe('VideoCard — GRID-04 click target (D-13, D-14)', () => {
  it('whole card is a single <a> link', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    // The card itself wraps everything in an <a>.
    const links = host.querySelectorAll('a');
    expect(links.length).toBe(1);
  });

  it('href ends with /watch/<video.id> (BASE_PATH-safe)', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    const a = host.querySelector('a');
    expect(a?.getAttribute('href')).toMatch(/\/watch\/264677021$/);
  });

  it('has data-sveltekit-preload-data="hover" attribute (D-14)', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    const a = host.querySelector('a');
    expect(a?.getAttribute('data-sveltekit-preload-data')).toBe('hover');
  });

  it('category chip on the card is NOT a nested <a> (D-13 — invalid HTML)', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    // The chip should be a <span>, not an <a>. Total <a> count is 1 (the outer card).
    expect(host.querySelectorAll('a').length).toBe(1);
  });
});

describe('VideoCard — Phase 4 QUAL-02 muted contrast token (D-07)', () => {
  it('uploader meta uses the semantic text-muted token (not the failing text-neutral-500)', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    const uploader = Array.from(host.querySelectorAll('p')).find(
      (p) => p.textContent?.trim() === reel().uploader
    );
    expect(uploader, 'uploader <p> not found').toBeDefined();
    expect(uploader?.className).toMatch(/text-muted/);
    // The original text-xs size class is preserved (only the color class changed).
    expect(uploader?.className).toMatch(/text-xs/);
  });

  it('renders NO text-neutral-500 anywhere in the card output (swept to text-muted)', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    expect(host.innerHTML).not.toContain('text-neutral-500');
  });

  it('passes axe structural checks (vitest-axe — STRUCTURE only, not contrast)', async () => {
    // VideoCard's root is an <li> (it's always rendered inside a CarouselRow/page <ul>).
    // Mount into a real <ul> so axe's listitem rule reflects production nesting, not the
    // isolated-mount artifact. axe proves STRUCTURE only (RESEARCH Pitfall 1) — color
    // contrast is NOT validated under jsdom; the numeric AA proof is in 04-A11Y-AUDIT.md.
    const ul = document.createElement('ul');
    makeHost().appendChild(ul);
    component = mount(VideoCard, { target: ul, props: { video: reel() } });
    expect(await axe(host)).toHaveNoViolations();
  });
});

describe('VideoCard — Phase 2 additive class prop (UI-SPEC Pitfall 3)', () => {
  it('no class prop → root <li> has empty className (behavior unchanged)', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel() } });
    const li = host.querySelector('li');
    expect(li).not.toBeNull();
    expect(li?.className).toBe('');
  });

  it('class prop is applied to the root <li> (track item width/snap)', () => {
    component = mount(VideoCard, {
      target: makeHost(),
      props: { video: reel(), class: 'snap-start shrink-0 w-[70vw]' },
    });
    const li = host.querySelector('li');
    expect(li?.className).toBe('snap-start shrink-0 w-[70vw]');
  });

  it('class prop does not introduce a second <a> (still single-link card)', () => {
    component = mount(VideoCard, {
      target: makeHost(),
      props: { video: reel(), class: 'w-64' },
    });
    expect(host.querySelectorAll('a').length).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// Phase 6 Wave 0 (TDD/Nyquist): hover-preview lifecycle contract.
//
// These describes are RED until Plan 06-02 adds (a) the `preview` prop, (b) the
// hover/focus intent timers, and (c) the gated {#if active} iframe — plus the
// ./previewUrl helper. They pin:
//   D-08      zero eager iframe even when preview={true} (QUAL-03 non-regression)
//   HOVER-01  hover + keyboard intent → iframe after ~500ms → teardown on leave
//   HOVER-02  preview={false} (the reduced-motion/touch path) never arms
//   a11y      active iframe is inert (aria-hidden, tabindex=-1), single <a> kept
//
// The pre-existing GRID-/Phase-2/Phase-4 describes above are untouched — they
// double as the regression guard that `preview` defaults to OFF (byte-identical
// output on surfaces that never pass the prop).
// ---------------------------------------------------------------------------

describe('VideoCard — D-08 zero-eager-iframe gate (preview:true)', () => {
  it('renders NO iframe before any hover/focus intent, even with preview={true}', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel(), preview: true } });
    // No event fired → still zero iframes (QUAL-03: initial render ships none).
    expect(host.querySelectorAll('iframe').length).toBe(0);
  });
});

describe('VideoCard — HOVER-01 hover intent lifecycle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('pointerenter → ~500ms → exactly one iframe with src===buildPreviewUrl; pointerleave → ~150ms → removed', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel(), preview: true } });
    const a = host.querySelector('a');
    expect(a).not.toBeNull();

    a!.dispatchEvent(new Event('pointerenter', { bubbles: true }));
    vi.advanceTimersByTime(500);

    const iframes = host.querySelectorAll('iframe');
    expect(iframes.length).toBe(1);
    expect(iframes[0]?.getAttribute('src')).toBe(buildPreviewUrl(reel()));

    a!.dispatchEvent(new Event('pointerleave', { bubbles: true }));
    vi.advanceTimersByTime(150);
    expect(host.querySelectorAll('iframe').length).toBe(0);
  });
});

describe('VideoCard — HOVER-01 keyboard-focus parity', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('focusin → ~500ms → one iframe; focusout → ~150ms → removed (operable without a mouse)', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: yt(), preview: true } });
    const a = host.querySelector('a');
    expect(a).not.toBeNull();

    a!.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    vi.advanceTimersByTime(500);
    expect(host.querySelectorAll('iframe').length).toBe(1);

    a!.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    vi.advanceTimersByTime(150);
    expect(host.querySelectorAll('iframe').length).toBe(0);
  });
});

describe('VideoCard — HOVER-02 preview:false never arms', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('pointerenter with preview:false advances 1000ms and still mounts zero iframes', () => {
    component = mount(VideoCard, { target: makeHost(), props: { video: reel(), preview: false } });
    const a = host.querySelector('a');
    expect(a).not.toBeNull();

    a!.dispatchEvent(new Event('pointerenter', { bubbles: true }));
    vi.advanceTimersByTime(1000);
    expect(host.querySelectorAll('iframe').length).toBe(0);
  });
});

describe('VideoCard — HOVER-01/a11y preview iframe is inert', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('active preview iframe carries aria-hidden + tabindex=-1, keeps a single <a>, and passes axe', async () => {
    // VideoCard's root is an <li> (it always renders inside a CarouselRow <ul>).
    // Mount into a real <ul> so axe's listitem rule reflects production nesting,
    // not the isolated-mount artifact — same idiom as the Phase 4 axe test above.
    const ul = document.createElement('ul');
    makeHost().appendChild(ul);
    component = mount(VideoCard, { target: ul, props: { video: reel(), preview: true } });
    const a = host.querySelector('a');
    expect(a).not.toBeNull();

    a!.dispatchEvent(new Event('pointerenter', { bubbles: true }));
    vi.advanceTimersByTime(500);

    const iframe = host.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute('aria-hidden')).toBe('true');
    expect(iframe?.getAttribute('tabindex')).toBe('-1');
    // The preview must NOT introduce a second tab stop / nested anchor (D-13).
    expect(host.querySelectorAll('a').length).toBe(1);

    // axe proves STRUCTURE only; contrast is excluded (jsdom) and iframes ignored.
    vi.useRealTimers();
    expect(
      await axe(host, { rules: { 'color-contrast': { enabled: false } }, iframes: false })
    ).toHaveNoViolations();
  });
});
