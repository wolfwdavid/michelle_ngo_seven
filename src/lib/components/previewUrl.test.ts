import { describe, expect, it } from 'vitest';
// RED: ./previewUrl does not exist yet — Plan 06-02 will land buildPreviewUrl.
// This unresolved import is the intended Wave 0 failure that pins the contract.
import { buildPreviewUrl } from './previewUrl';
import { getById, videos, type Video } from '$lib/data';

// ---------------------------------------------------------------------------
// Phase 6 Wave 0 (TDD/Nyquist): the muted-autoplay URL contract for the
// hover-preview feature (HOVER-01 params+merge, HOVER-04 always-muted).
//
// Pure helper — no mount, mirrors the _pressCredits.test.ts idiom (direct call).
// Authored BEFORE src/lib/components/previewUrl.ts exists; the import above is
// the RED bar. The file must EXECUTE under Vitest, not pass.
//
// Fixtures (already in videos.json):
//   Vimeo:   getById('264677021') → https://player.vimeo.com/video/264677021
//   YouTube: getById('9Zmw69UZSsI') → https://www.youtube.com/embed/9Zmw69UZSsI
// ---------------------------------------------------------------------------

function parse(u: string): URLSearchParams {
  return new URL(u).searchParams;
}

function vimeoFixture(): Video {
  const v = getById('264677021');
  if (!v) throw new Error('test fixture missing: vimeo:264677021');
  return v;
}

function youtubeFixture(): Video {
  const v = getById('9Zmw69UZSsI');
  if (!v) throw new Error('test fixture missing: youtube:9Zmw69UZSsI');
  return v;
}

describe('buildPreviewUrl — HOVER-01 Vimeo params', () => {
  it('adds autoplay=1, muted=1, loop=1 to the Vimeo embed', () => {
    const p = parse(buildPreviewUrl(vimeoFixture()));
    expect(p.get('autoplay')).toBe('1');
    expect(p.get('muted')).toBe('1');
    expect(p.get('loop')).toBe('1');
  });
});

describe('buildPreviewUrl — HOVER-01 YouTube params', () => {
  it('adds autoplay=1, mute=1, playsinline=1, loop=1 and playlist=<id>', () => {
    const p = parse(buildPreviewUrl(youtubeFixture()));
    expect(p.get('autoplay')).toBe('1');
    expect(p.get('mute')).toBe('1');
    expect(p.get('playsinline')).toBe('1');
    expect(p.get('loop')).toBe('1');
    // Single-video loop requires playlist=<videoId> (path-extracted from /embed/<id>).
    expect(p.get('playlist')).toBe('9Zmw69UZSsI');
  });
});

describe('buildPreviewUrl — HOVER-01 merge preserves existing query', () => {
  it('keeps an existing ?h=abc123 and still adds autoplay=1, with exactly one "?"', () => {
    const seeded = {
      ...vimeoFixture(),
      embed: 'https://player.vimeo.com/video/264677021?h=abc123',
    } as Video;
    const out = buildPreviewUrl(seeded);
    expect(parse(out).get('h')).toBe('abc123');
    expect(parse(out).get('autoplay')).toBe('1');
    expect(parse(out).get('muted')).toBe('1');
    // No double "?" — the merge must reuse the existing query string.
    expect((out.match(/\?/g) ?? []).length).toBe(1);
  });
});

describe('buildPreviewUrl — HOVER-04 every preview is muted', () => {
  it('every video in the catalog yields a muted preview URL', () => {
    for (const v of videos) {
      const p = parse(buildPreviewUrl(v));
      if (v.source === 'vimeo') {
        expect(p.get('muted'), `vimeo ${v.id} missing muted=1`).toBe('1');
      } else if (v.source === 'youtube') {
        expect(p.get('mute'), `youtube ${v.id} missing mute=1`).toBe('1');
      } else {
        // Exhaustive: `v` narrows to `never` here (source is 'vimeo' | 'youtube').
        // This defensive branch guards against a future source being added without
        // a muted param; cast keeps the diagnostic string compiling.
        throw new Error(`unexpected source for ${(v as { id: string }).id}`);
      }
    }
  });
});
