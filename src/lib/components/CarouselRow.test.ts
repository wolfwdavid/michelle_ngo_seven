import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, unmount } from 'svelte';
import CarouselRow from './CarouselRow.svelte';
import { getByCategory, categoryToSlug, type Category, type Video } from '$lib/data';

// ---------------------------------------------------------------------------
// Phase 2 Wave 0 (TDD/Nyquist): CarouselRow component contract for
// HOME-01..04 + QUAL-02/QUAL-03 (designed).
//
// Authored BEFORE the component exists (Plan 02-03). Until CarouselRow.svelte
// lands, the `import CarouselRow from './CarouselRow.svelte'` is expected to
// fail to resolve — that is the RED bar for this Wave 0 plan. The file must
// EXECUTE under Vitest, not pass.
//
// jsdom note (VALIDATION.md §Validation Architecture): jsdom has no layout, so
// scrollLeft/scrollWidth/clientWidth are 0 and scrollBy/matchMedia are stubbed.
// We assert ONLY what jsdom can observe — structure, classes, ARIA, href,
// iframe-absence, and the SSR-default at-start state (left arrow disabled).
// We do NOT assert live scrollLeft/scrollBy math.
//
// VideoCard reads `base` from $app/paths → mock it so href assertions are
// deterministic regardless of BASE_PATH (same idiom as VideoCard.test.ts).
// ---------------------------------------------------------------------------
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

// PBS is the richest category (18 videos) — using it makes the eager-budget
// cap of ≤5 a meaningful constraint (a 4-video Reel fixture would pass ≤5
// trivially) and pins the literal aria-label strings the plan requires.
const category: Category = 'PBS American Portrait';
function pbsVideos(): Video[] {
  const vids = [...getByCategory(category)];
  if (vids.length === 0) throw new Error('test fixture missing: PBS American Portrait videos');
  return vids;
}

function mountRow(props: { eager?: boolean } = {}) {
  const videos = pbsVideos();
  component = mount(CarouselRow, {
    target: makeHost(),
    props: { category, videos, eager: props.eager ?? false },
  });
  return { videos };
}

describe('CarouselRow — HOME-01 section + accent heading', () => {
  it('<section> has aria-labelledby equal to the <h2> id (^row- slug)', () => {
    mountRow();
    const section = host.querySelector('section');
    const h2 = host.querySelector('h2');
    expect(section).not.toBeNull();
    expect(h2).not.toBeNull();
    const labelledby = section?.getAttribute('aria-labelledby');
    expect(labelledby).toBe(h2?.id);
    expect(labelledby).toMatch(/^row-/);
    expect(labelledby).toBe(`row-${categoryToSlug(category)}`);
  });

  it('<h2> text is the category name and carries the accent class (text-cat-pbs)', () => {
    mountRow();
    const h2 = host.querySelector('h2');
    expect(h2?.textContent?.trim()).toBe(category);
    expect(h2?.className).toMatch(/text-cat-pbs/);
  });
});

describe('CarouselRow — HOME-02 track (ul[role="list"] + scroll classes)', () => {
  it('track is a <ul role="list"> with overflow-x-auto / snap-x / scrollbar-none', () => {
    mountRow();
    const ul = host.querySelector('ul[role="list"]');
    expect(ul).not.toBeNull();
    expect(ul?.className).toMatch(/overflow-x-auto/);
    expect(ul?.className).toMatch(/snap-x/);
    expect(ul?.className).toMatch(/scrollbar-none/);
  });

  it('renders two real <button type="button"> arrows with exact aria-labels', () => {
    mountRow();
    const left = host.querySelector('button[aria-label="Scroll PBS American Portrait left"]');
    const right = host.querySelector('button[aria-label="Scroll PBS American Portrait right"]');
    expect(left).not.toBeNull();
    expect(right).not.toBeNull();
  });

  it('at first render (SSR-default at-start) the LEFT arrow is disabled', () => {
    mountRow();
    const left = host.querySelector(
      'button[aria-label="Scroll PBS American Portrait left"]'
    ) as HTMLButtonElement | null;
    expect(left?.disabled).toBe(true);
    expect(left?.getAttribute('tabindex')).toBe('-1');
  });
});

describe('CarouselRow — HOME-03/04 cards (one watch-link each)', () => {
  it('renders one card per video, each a single /watch/<id> link', () => {
    const { videos } = mountRow();
    // One <a> per card; the watch links account for ALL anchors (no nested/extra <a>).
    expect(host.querySelectorAll('a[href*="/watch/"]').length).toBe(videos.length);
    const watchLinks = Array.from(host.querySelectorAll('a')).filter((a) =>
      /\/watch\/.+$/.test(a.getAttribute('href') ?? '')
    );
    expect(watchLinks.length).toBe(videos.length);
    // Total <a> count equals card count → no nested anchors (HOME-04).
    expect(host.querySelectorAll('a').length).toBe(videos.length);
  });
});

describe('CarouselRow — QUAL-03 performance contract (designed)', () => {
  it('mounts NO <iframe> in any card', () => {
    mountRow();
    expect(host.querySelectorAll('iframe').length).toBe(0);
  });

  it('eager budget: 0 < eager thumbnails <= 5 when eager=true', () => {
    mountRow({ eager: true });
    const eagerImgs = host.querySelectorAll('img[loading="eager"]');
    expect(eagerImgs.length).toBeLessThanOrEqual(5);
    expect(eagerImgs.length).toBeGreaterThan(0);
  });
});

describe('CarouselRow — QUAL-02 keyboard affordance (designed)', () => {
  it('arrows are <button> elements (not divs) with type="button"', () => {
    mountRow();
    const left = host.querySelector(
      'button[aria-label="Scroll PBS American Portrait left"]'
    ) as HTMLButtonElement | null;
    expect(left?.tagName).toBe('BUTTON');
    expect(left?.getAttribute('type')).toBe('button');
  });
});
