import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { load, entries } from './+page';
import { videos, producerReelId, categoryToSlug } from '$lib/data';
import type { Video } from '$lib/data';

// Phase 5 D-05 mocks: $app/state + $app/paths. vi.hoisted lifts mockPageW
// alongside the vi.mock() factory (Vitest 4 idiom — see TopNav.test.ts lines 11-17
// for the canonical reference pattern). Distinct identifier (`mockPageW`) avoids
// any future collision if more test files share the worker.
const { mockPageW } = vi.hoisted(() => ({
  mockPageW: { url: new URL('http://localhost/'), route: { id: null as string | null } },
}));
vi.mock('$app/state', () => ({ page: mockPageW }));
vi.mock('$app/paths', () => ({ base: '' }));

import { mount, unmount } from 'svelte';
import { axe } from 'vitest-axe';
import Page from './+page.svelte';

// SvelteKit's PageLoad generic widens the awaited return to `void | (... & Record<string, any>)`,
// which blocks direct property access. Narrowing through a small helper preserves the
// real runtime shape while keeping the static `import { load }` form. Plan 03-01's
// downstream contract requires removing the lazy `loadPage()` indirection AND the
// `@ts-expect-error` directive — this narrow is the route-test equivalent. The
// parallel /work/page.test.ts uses the identical pattern.
async function callLoad(
  event: Parameters<typeof load>[0]
): Promise<{ video: Video; rail: Video[] }> {
  const result = await load(event);
  if (!result) throw new Error('load() returned void');
  return result as { video: Video; rail: Video[] };
}

describe('/watch/[id] +page.ts load — FILT-01 (D-31, D-32, D-33)', () => {
  it('valid id returns the matching video', async () => {
    const result = await callLoad({
      params: { id: producerReelId },
    } as Parameters<typeof load>[0]);
    expect(result.video.id).toBe(producerReelId);
    expect(result.video.category).toBe('Reel');
  });

  it('unknown id throws 404 (D-32)', async () => {
    await expect(
      load({ params: { id: 'does-not-exist-xyz' } } as Parameters<typeof load>[0])
    ).rejects.toMatchObject({ status: 404 });
  });
});

describe('/watch/[id] +page.ts load — FILT-02 rail (D-36, D-37, D-38)', () => {
  it('rail contains other videos in the same category', async () => {
    const result = await callLoad({
      params: { id: producerReelId },
    } as Parameters<typeof load>[0]);
    for (const v of result.rail) {
      expect(v.category).toBe('Reel');
      expect(v.id).not.toBe(producerReelId);
    }
  });

  it('rail excludes the current video (D-37)', async () => {
    const result = await callLoad({
      params: { id: producerReelId },
    } as Parameters<typeof load>[0]);
    const ids = result.rail.map((v) => v.id);
    expect(ids).not.toContain(producerReelId);
  });

  it('rail count = same-category count - 1 (Reel has 4; rail = 3)', async () => {
    const result = await callLoad({
      params: { id: producerReelId },
    } as Parameters<typeof load>[0]);
    expect(result.rail.length).toBe(3);
  });

  it('rail is sorted featured-first then published date desc (D-25)', async () => {
    // Pick a PBS video (18 in that category — plenty of sortable rail items).
    const pbs = videos.find((v) => v.category === 'PBS American Portrait');
    if (!pbs) throw new Error('test fixture missing: any PBS video');
    const result = await callLoad({
      params: { id: pbs.id },
    } as Parameters<typeof load>[0]);
    const nonFeatured = result.rail.filter((v) => !v.featured);
    for (let i = 1; i < nonFeatured.length; i++) {
      expect(
        nonFeatured[i - 1]!.published.localeCompare(nonFeatured[i]!.published)
      ).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('/watch/[id] +page.ts entries — FILT-01 prerender enumeration', () => {
  it('returns one entry per video — count matches videos.length (56)', async () => {
    const list = entries() as Array<{ id: string }>;
    expect(list.length).toBe(56);
  });

  it('every entry has a non-empty id', async () => {
    const list = entries() as Array<{ id: string }>;
    for (const e of list) {
      expect(typeof e.id).toBe('string');
      expect(e.id.length).toBeGreaterThan(0);
    }
  });

  it('entries include the producer reel id (vimeo:264677021)', async () => {
    const ids = (entries() as Array<{ id: string }>).map((e) => e.id);
    expect(ids).toContain('264677021');
  });
});

// ---------------------------------------------------------------------------
// Phase 5 D-05: PBS-only cross-link `→ About the PBS American Portrait project`
// rendered below the description on /watch/[id]. RED-by-skip in Plan 05-01;
// Plan 05-02 Task 3 turns this green by adding the conditional anchor.
// All imports + vi.mock + vi.hoisted live at the TOP of this file (PART A).
// ---------------------------------------------------------------------------

let hostW: HTMLElement;
let componentW: ReturnType<typeof mount> | undefined;
beforeEach(() => {
  mockPageW.url = new URL('http://localhost/');
  mockPageW.route = { id: '/watch/[id]' };
});
afterEach(() => {
  if (componentW) { unmount(componentW); componentW = undefined; }
  hostW?.remove();
});
function makeHostW(): HTMLElement {
  hostW = document.createElement('div');
  document.body.appendChild(hostW);
  return hostW;
}

describe('/watch/[id] — Phase 5 D-05 PBS cross-link', () => {
  it('PBS cross-link present when video.category === "PBS American Portrait"', async () => {
    // Pick the first PBS video in the data (any will do — the link is conditional, not data-dependent).
    const pbs = videos.find((v) => v.category === 'PBS American Portrait');
    if (!pbs) throw new Error('test fixture missing: any PBS video');
    const data = await callLoad({ params: { id: pbs.id } } as Parameters<typeof load>[0]);
    componentW = mount(Page, { target: makeHostW(), props: { data } });
    const crossLink = hostW.querySelector('a[href="/pbs-american-portrait/"]');
    expect(crossLink).not.toBeNull();
    expect(crossLink?.textContent?.trim()).toContain('About the PBS American Portrait project');
  });

  it('PBS cross-link absent when video.category !== "PBS American Portrait"', async () => {
    // Producer reel — category === 'Reel'.
    const data = await callLoad({ params: { id: producerReelId } } as Parameters<typeof load>[0]);
    componentW = mount(Page, { target: makeHostW(), props: { data } });
    const crossLink = hostW.querySelector('a[href="/pbs-american-portrait/"]');
    expect(crossLink).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// CONT-03 (D-08 — verify, do NOT rebuild): the /watch/[id] page already embeds
// the selected video via a SINGLE source-agnostic iframe whose src is exactly
// `video.embed` (Vimeo OR YouTube — no branching/rewrite), with loading="lazy",
// title h1, interactive CategoryTag → /work/[slug], and uploader · year.
// These mount assertions lock that behavior so a future change can't silently
// regress the embed, title, category link, or lazy-loading. No production edit.
// Reuses the existing callLoad / mount / makeHostW / afterEach idiom above.
// ---------------------------------------------------------------------------
describe('/watch/[id] — CONT-03 embed + metadata (mount)', () => {
  it('embeds the video via a single source-agnostic iframe (src === video.embed) with loading=lazy', async () => {
    const data = await callLoad({ params: { id: producerReelId } } as Parameters<typeof load>[0]);
    componentW = mount(Page, { target: makeHostW(), props: { data } });

    // Exactly one iframe — proves the one player handles both Vimeo and YouTube.
    const iframes = hostW.querySelectorAll('iframe');
    expect(iframes.length).toBe(1);

    const iframe = iframes[0]!;
    // Exact equality proves NO source branching/rewrite — the full embed URL is used verbatim.
    expect(iframe.getAttribute('src')).toBe(data.video.embed);
    expect(iframe.getAttribute('loading')).toBe('lazy');
    expect(iframe.getAttribute('title')).toBe(data.video.title);
    expect(iframe.hasAttribute('allowfullscreen')).toBe(true);
  });

  it('renders the video title in the h1', async () => {
    const data = await callLoad({ params: { id: producerReelId } } as Parameters<typeof load>[0]);
    componentW = mount(Page, { target: makeHostW(), props: { data } });
    expect(hostW.querySelector('h1')?.textContent?.trim()).toBe(data.video.title);
  });

  it('shows uploader · year metadata', async () => {
    const data = await callLoad({ params: { id: producerReelId } } as Parameters<typeof load>[0]);
    componentW = mount(Page, { target: makeHostW(), props: { data } });
    const year = data.video.published.slice(0, 4);
    const hasMeta = Array.from(hostW.querySelectorAll('p')).some((p) => {
      const t = p.textContent ?? '';
      return t.includes(data.video.uploader) && t.includes(year);
    });
    expect(hasMeta).toBe(true);
  });

  it('renders an interactive CategoryTag linking to the category /work slug', async () => {
    const data = await callLoad({ params: { id: producerReelId } } as Parameters<typeof load>[0]);
    componentW = mount(Page, { target: makeHostW(), props: { data } });
    const slug = categoryToSlug(data.video.category);
    // base is mocked to '' so CategoryTag emits href="/work/<slug>" (no trailing slash).
    const link =
      hostW.querySelector(`a[href="/work/${slug}"]`) ??
      hostW.querySelector(`a[href="/work/${slug}/"]`);
    expect(link).not.toBeNull();
    expect(link?.textContent?.trim()).toBe(data.video.category);
  });

  it('a YouTube-source video embeds via the same single iframe (src === video.embed)', async () => {
    const yt = videos.find((v) => v.embed.includes('youtube'));
    if (!yt) {
      // No YouTube embed in the catalog — nothing to prove; do not fail.
      return;
    }
    const data = await callLoad({ params: { id: yt.id } } as Parameters<typeof load>[0]);
    componentW = mount(Page, { target: makeHostW(), props: { data } });
    const iframes = hostW.querySelectorAll('iframe');
    expect(iframes.length).toBe(1);
    expect(iframes[0]!.getAttribute('src')).toBe(yt.embed);
  });
});

// ---------------------------------------------------------------------------
// QUAL-03 (D-09 / D-10): the /watch/[id] head warms the player connection with
// preconnect (+ crossorigin) + dns-prefetch hints for the two confirmed embed
// origins (player.vimeo.com, www.youtube.com), while the embed iframe KEEPS
// loading="lazy" (NO click-to-play facade — D-09 upholds Phase 3 D-33).
// NOTE (RESEARCH §Validation Map): <svelte:head> content is hoisted to
// document.head, not into the mount host — query document.head, not hostW.
// Clean up the injected head links in afterEach so they don't leak across tests.
// ---------------------------------------------------------------------------
describe('/watch/[id] — QUAL-03 resource hints + lazy embed (D-09/D-10)', () => {
  afterEach(() => {
    // Remove any preconnect/dns-prefetch links the mounted page hoisted into <head>
    // so they don't accumulate across mounts in the shared jsdom document.
    for (const el of Array.from(
      document.head.querySelectorAll('link[rel="preconnect"], link[rel="dns-prefetch"]')
    )) {
      el.remove();
    }
  });

  it('head has a Vimeo preconnect (with crossorigin) + dns-prefetch fallback', async () => {
    const data = await callLoad({ params: { id: producerReelId } } as Parameters<typeof load>[0]);
    componentW = mount(Page, { target: makeHostW(), props: { data } });

    const preconnect = document.head.querySelector(
      'link[rel="preconnect"][href="https://player.vimeo.com"]'
    );
    expect(preconnect).not.toBeNull();
    expect(preconnect!.hasAttribute('crossorigin')).toBe(true);

    const dnsPrefetch = document.head.querySelector(
      'link[rel="dns-prefetch"][href="https://player.vimeo.com"]'
    );
    expect(dnsPrefetch).not.toBeNull();
  });

  it('head has a YouTube preconnect (with crossorigin) + dns-prefetch fallback', async () => {
    const data = await callLoad({ params: { id: producerReelId } } as Parameters<typeof load>[0]);
    componentW = mount(Page, { target: makeHostW(), props: { data } });

    const preconnect = document.head.querySelector(
      'link[rel="preconnect"][href="https://www.youtube.com"]'
    );
    expect(preconnect).not.toBeNull();
    expect(preconnect!.hasAttribute('crossorigin')).toBe(true);

    const dnsPrefetch = document.head.querySelector(
      'link[rel="dns-prefetch"][href="https://www.youtube.com"]'
    );
    expect(dnsPrefetch).not.toBeNull();
  });

  it('emits ONLY the two confirmed embed origins as preconnect hints (no others)', async () => {
    const data = await callLoad({ params: { id: producerReelId } } as Parameters<typeof load>[0]);
    componentW = mount(Page, { target: makeHostW(), props: { data } });

    const hosts = Array.from(document.head.querySelectorAll('link[rel="preconnect"]'))
      .map((l) => l.getAttribute('href'))
      .sort();
    expect(hosts).toEqual(['https://player.vimeo.com', 'https://www.youtube.com']);
  });

  it('keeps the embed iframe lazy — no click-to-play facade (D-09)', async () => {
    const data = await callLoad({ params: { id: producerReelId } } as Parameters<typeof load>[0]);
    componentW = mount(Page, { target: makeHostW(), props: { data } });

    const iframes = hostW.querySelectorAll('iframe');
    expect(iframes.length).toBe(1);
    expect(iframes[0]!.getAttribute('loading')).toBe('lazy');
    expect(iframes[0]!.getAttribute('src')).toBe(data.video.embed);
  });

  it('watch route mounts with 0 axe structural violations (regression guard)', async () => {
    const data = await callLoad({ params: { id: producerReelId } } as Parameters<typeof load>[0]);
    componentW = mount(Page, { target: makeHostW(), props: { data } });

    // jsdom can't run color-contrast/layout rules (they return "incomplete",
    // not "violation") — this asserts STRUCTURE only (RESEARCH Pitfall 1).
    // iframes:false — the watch page renders a real <iframe>; axe-core otherwise
    // tries to postMessage into the cross-origin embed frame ("Respondable target
    // must be a frame in the current window") which jsdom can't service. We only
    // need to scan the host document's own structure, not inside the embed.
    expect(await axe(hostW, { iframes: false })).toHaveNoViolations();
  });
});
