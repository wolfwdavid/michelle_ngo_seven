import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mount, unmount } from 'svelte';
import PageTitleBand from './PageTitleBand.svelte';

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

describe('PageTitleBand — shared cinematic title band (Phase 3 D-05/D-06/D-07)', () => {
  it('renders an <h1> whose trimmed text equals the title prop', () => {
    component = mount(PageTitleBand, { target: makeHost(), props: { title: 'About' } });
    const h1 = host.querySelector('h1');
    expect(h1?.textContent?.trim()).toBe('About');
  });

  it('h1 carries the display-title type tokens (text-3xl md:text-4xl font-bold uppercase tracking-wider)', () => {
    component = mount(PageTitleBand, { target: makeHost(), props: { title: 'About' } });
    const h1 = host.querySelector('h1');
    expect(h1?.className).toContain('text-3xl');
    expect(h1?.className).toContain('md:text-4xl');
    expect(h1?.className).toContain('font-bold');
    expect(h1?.className).toContain('uppercase');
    expect(h1?.className).toContain('tracking-wider');
  });

  it('renders exactly one subtle accent rule (w-12 h-0.5 bg-white/20)', () => {
    component = mount(PageTitleBand, { target: makeHost(), props: { title: 'About' } });
    const rules = Array.from(host.querySelectorAll('div')).filter(
      (d) =>
        d.className.includes('w-12') &&
        d.className.includes('h-0.5') &&
        d.className.includes('bg-white/20')
    );
    expect(rules.length).toBe(1);
  });

  it('the band wrapper is a <header> with generous dark vertical space (py-12 md:py-16)', () => {
    component = mount(PageTitleBand, { target: makeHost(), props: { title: 'About' } });
    const header = host.querySelector('header');
    expect(header).not.toBeNull();
    expect(header?.className).toContain('py-12');
    expect(header?.className).toContain('md:py-16');
  });
});
