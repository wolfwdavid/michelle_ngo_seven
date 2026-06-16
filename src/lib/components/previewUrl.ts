/**
 * Phase 6 (HOVER-01/HOVER-04): pure, source-agnostic muted-autoplay URL builder.
 *
 * Given a catalog Video, returns its `embed` URL augmented with the provider's
 * muted-autoplay query params, MERGED (not clobbered) into any existing
 * query/hash via URLSearchParams — so a Vimeo `?h=<unlisted-hash>` survives and
 * the output keeps exactly one `?`.
 *
 * Branches on `video.source` (the discriminated union) — never sniffs the host.
 * No DOM / window access → safe to import into VideoCard and to unit-test by
 * direct call. The element only renders after hover/focus intent (D-08); this
 * helper just computes the src.
 *
 *   Vimeo:   autoplay=1, muted=1, loop=1
 *   YouTube: autoplay=1, mute=1, playsinline=1, loop=1, playlist=<id>
 *            (single-video loop on YouTube requires playlist=<videoId>)
 *
 * Always muted (HOVER-04): audio is reserved for the watch page.
 */
import type { Video } from '$lib/data';

export function buildPreviewUrl(video: Video): string {
  const url = new URL(video.embed);
  const p = url.searchParams;
  p.set('autoplay', '1');
  if (video.source === 'vimeo') {
    p.set('muted', '1');
    p.set('loop', '1');
  } else {
    p.set('mute', '1');
    p.set('playsinline', '1');
    p.set('loop', '1');
    const id = url.pathname.split('/').pop();
    if (id) p.set('playlist', id);
  }
  return url.toString();
}
