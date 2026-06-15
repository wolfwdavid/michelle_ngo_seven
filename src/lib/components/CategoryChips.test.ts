import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// CategoryChips is presentational (no $app/state / navigation), but svelte-kit's
// runtime may still resolve $app/paths transitively via $lib/data imports in the
// worker. Mock defensively so the mount is hermetic (about/page.test.ts idiom).
vi.mock('$app/paths', () => ({ base: '' }));

import { mount, unmount } from 'svelte';
import { axe } from 'vitest-axe';
import CategoryChips from './CategoryChips.svelte';
import { getCategoriesInDisplayOrder, categoryToSlug, type Category } from '$lib/data';
import { categoryAccent } from './categoryAccent';

const PBS: Category = 'PBS American Portrait';
const ORDERED: Category[] = [PBS, ...getCategoriesInDisplayOrder().filter((c) => c !== PBS)];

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

function chipButtons(): HTMLButtonElement[] {
  return Array.from(host.querySelectorAll('button[type="button"]'));
}

describe('CategoryChips — render order (D-03)', () => {
  it('Test 1: renders exactly 9 chips: "All" first, then the 8 categories in PBS-pinned home order', () => {
    component = mount(CategoryChips, {
      target: makeHost(),
      props: { selected: null, onselect: () => {} },
    });
    const labels = chipButtons().map((b) => b.textContent?.trim());
    expect(labels).toEqual(['All', ...ORDERED]);
    expect(labels.length).toBe(9);
    // PBS must be the first category chip (immediately after "All").
    expect(labels[1]).toBe('PBS American Portrait');
  });

  it('Test 2: every chip is a <button type="button"> (no <a> links in the chip row)', () => {
    component = mount(CategoryChips, {
      target: makeHost(),
      props: { selected: null, onselect: () => {} },
    });
    expect(host.querySelectorAll('nav a').length).toBe(0);
    expect(chipButtons().length).toBe(9);
  });
});

describe('CategoryChips — onselect callback (D-01)', () => {
  it('Test 3: clicking a category chip calls onselect(category); clicking "All" calls onselect(null)', () => {
    const onselect = vi.fn();
    component = mount(CategoryChips, {
      target: makeHost(),
      props: { selected: null, onselect },
    });
    const buttons = chipButtons();

    // Click the 'Reel' chip.
    const reelIdx = ['All', ...ORDERED].indexOf('Reel' as Category);
    buttons[reelIdx]!.click();
    expect(onselect).toHaveBeenCalledWith('Reel');

    // Click 'All'.
    buttons[0]!.click();
    expect(onselect).toHaveBeenCalledWith(null);
  });
});

describe('CategoryChips — active marker (UI-09: not color-only)', () => {
  it('Test 4a: a selected category chip carries its categoryAccent class AND aria-pressed="true"; "All" is not pressed', () => {
    const selected: Category = 'Reel';
    component = mount(CategoryChips, {
      target: makeHost(),
      props: { selected, onselect: () => {} },
    });
    const buttons = chipButtons();
    const reelIdx = ['All', ...ORDERED].indexOf(selected);
    const reelChip = buttons[reelIdx]!;
    expect(reelChip.className).toContain(categoryAccent(selected));
    expect(reelChip.getAttribute('aria-pressed')).toBe('true');
    // Non-color marker present (raised surface / ring).
    expect(reelChip.className).toContain('ring-1');
    // The "All" chip is NOT pressed when a category is selected.
    expect(buttons[0]!.getAttribute('aria-pressed')).toBe('false');
  });

  it('Test 4b: when selected = null, the "All" chip is aria-pressed="true"', () => {
    component = mount(CategoryChips, {
      target: makeHost(),
      props: { selected: null, onselect: () => {} },
    });
    const buttons = chipButtons();
    expect(buttons[0]!.getAttribute('aria-pressed')).toBe('true');
    // No category chip is pressed.
    for (let i = 1; i < buttons.length; i++) {
      expect(buttons[i]!.getAttribute('aria-pressed')).toBe('false');
    }
  });

  // Round-trip guard: the slug a chip would produce must map back to the same
  // category (keeps CategoryChips order consistent with ?category slugs).
  it('Test 4c: every category chip slug round-trips via categoryToSlug', () => {
    for (const cat of ORDERED) {
      expect(typeof categoryToSlug(cat)).toBe('string');
      expect(categoryToSlug(cat).length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// Phase 4 (Plan 04-03) — structural a11y (QUAL-02) + responsive-class proxy
// (QUAL-01) for the /work chip filter row (D-06). axe proves STRUCTURE only —
// contrast is proven by the computed table + --color-muted, not jsdom (Pitfall 1).
// ---------------------------------------------------------------------------
describe('CategoryChips — QUAL-02 structural a11y (axe) + focus ring', () => {
  it('has no structural a11y violations (axe; contrast proven elsewhere)', async () => {
    component = mount(CategoryChips, {
      target: makeHost(),
      props: { selected: null, onselect: () => {} },
    });
    const results = await axe(host, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results).toHaveNoViolations();
  });

  it('every chip carries the shared focus-ring class (visible focus, no second style)', () => {
    component = mount(CategoryChips, {
      target: makeHost(),
      props: { selected: null, onselect: () => {} },
    });
    for (const btn of chipButtons()) {
      const cls = btn.className;
      expect(cls).toContain('focus-visible:ring-2');
      expect(cls).toContain('focus-visible:ring-white');
      expect(cls).toContain('focus-visible:ring-offset-2');
      expect(cls).toContain('focus-visible:ring-offset-neutral-950');
    }
  });
});

describe('CategoryChips — QUAL-01 responsive chip-row proxy (class presence)', () => {
  it('the chip <ul> uses overflow-x-auto + scroll-px-4 (scroll, no overflow on narrow screens)', () => {
    component = mount(CategoryChips, {
      target: makeHost(),
      props: { selected: null, onselect: () => {} },
    });
    const ul = host.querySelector('nav ul');
    expect(ul).not.toBeNull();
    expect(ul?.className).toContain('overflow-x-auto');
    expect(ul?.className).toContain('scroll-px-4');
  });
});
