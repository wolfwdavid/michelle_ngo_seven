<!--
  Phase 3 D-10..D-20: single-link card with aspect-video thumb, blur-up fade-in,
  colored category tag, h3 title (line-clamp-2), and uploader meta. Used by
  /work, /work/[category], and the /watch rail. ONE component, no variants.

  Decisions implemented:
    D-10 thumb aspect-video 16:9
    D-11 meta order: tag -> title -> uploader
    D-12 typography: tag text-xs bold uppercase tracked, title text-sm md:text-base, uploader text-xs neutral-500
    D-13 single <a> wraps the whole card (no nested <a>; chip is <span>)
    D-14 data-sveltekit-preload-data="hover"
    D-15 thumbnail URL used as-is from videos.json
    D-16 solid-color fade-in (bg-neutral-900 wrapper + opacity-0 -> opacity-100 on load)
    D-17 first-8 eager via eager prop, all others lazy; decoding async
    D-18 alt={video.title}
    D-19 h3 for card titles
    D-06 hover: title underlines + thumb opacity 90 (group-hover)
    D-07 focus ring: white 2px + 2px offset on dark bg

  Phase 4 D-07 (QUAL-02): uploader meta text-neutral-500 (~4.0:1 FAIL) → text-muted
  (semantic --color-muted oklch(0.72 0 0) ≈ 7.82:1 on bg-neutral-950, clears AA 4.5:1).

  ESLint: svelte/no-navigation-without-resolve disabled for this file —
  the href is built from `$app/paths` base + video.id (already base-path
  safe). The rule would require resolve('/watch/[id]', { id }), which is
  the SvelteKit 2.27+ typed-routes API; we're using the older string
  concatenation pattern locked in by Phase 1's BASE_PATH wiring.
-->
<script lang="ts">
  /* eslint-disable svelte/no-navigation-without-resolve */
  import { flushSync, onDestroy } from 'svelte';
  import { base } from '$app/paths';
  import type { Video } from '$lib/data';
  import CategoryTag from './CategoryTag.svelte';
  import { buildPreviewUrl } from './previewUrl';

  type Props = {
    video: Video;
    /** First 8 cards above the fold pass eager={true} (D-17). */
    eager?: boolean;
    /** Additive (Phase 2 / UI-SPEC Pitfall 3): extra classes for the track <li> (default ''). */
    class?: string;
    /**
     * Opt-in (D-03a): only CarouselRow passes preview={true}. Default false →
     * byte-identical render elsewhere (/work grid, /watch rail). When true, a
     * ~500ms hover/focus intent mounts a single muted iframe over the poster;
     * leaving for ~150ms tears it down. The iframe element only exists while
     * active (D-08 zero-eager-iframe gate).
     */
    preview?: boolean;
  };
  let { video, eager = false, class: className = '', preview = false }: Props = $props();

  let loaded = $state(false);

  // Hover/focus preview lifecycle (HOVER-01). `active` gates the iframe's
  // existence (D-08); `playable` crossfades the poster out once the iframe
  // fires 'load' (D-04 pragmatic readiness).
  let active = $state(false);
  let playable = $state(false);
  let enterTimer: ReturnType<typeof setTimeout> | undefined;
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;

  function arm() {
    // HOVER-02: when preview is off (reduced-motion / no-hover path threaded
    // from CarouselRow), never start a timer — the feature stays fully dormant.
    if (!preview) return;
    clearTimeout(leaveTimer);
    // flushSync: the {#if active} iframe mounts in the same tick the timer fires
    // (the fake-timer lifecycle tests query the DOM right after advancing).
    enterTimer = setTimeout(() => flushSync(() => (active = true)), 500);
  }

  function disarm() {
    clearTimeout(enterTimer);
    leaveTimer = setTimeout(
      () =>
        flushSync(() => {
          active = false;
          playable = false;
        }),
      150
    );
  }

  // Clear any in-flight intent timers if the card unmounts mid-delay (no leak).
  $effect(() => () => {
    clearTimeout(enterTimer);
    clearTimeout(leaveTimer);
  });

  // Pointer intent (HOVER-01). We deliberately do NOT use the declarative
  // `onpointerenter`/`onpointerleave` attributes: Svelte 5 defers attaching
  // pointer/touch/wheel listeners to a microtask (a Chrome cloneNode workaround),
  // so a hover that fires before that microtask — including the very first frame
  // after mount — would be missed. Instead we register ONE document-level
  // CAPTURE listener synchronously at component init. Capture phase reaches the
  // document for every event targeting a descendant (even non-bubbling
  // pointerenter/pointerleave), so this fires reliably and immediately. We scope
  // it to THIS card via a per-instance `data-preview-id` rendered on the <a>
  // (the template renders synchronously, so the attribute is present right away —
  // unlike `bind:this`, which is assigned in a deferred render effect). Focus
  // uses the delegated onfocusin/onfocusout below (those attach synchronously).
  const previewId = `vc-${Math.random().toString(36).slice(2)}`;

  function onDocPointer(event: PointerEvent) {
    const target = event.target as Element | null;
    if (!target?.closest?.(`[data-preview-id="${previewId}"]`)) return;
    if (event.type === 'pointerenter') arm();
    else disarm();
  }

  // D-03a / HOVER-03: register the capture listener synchronously at init so it is
  // live before the very first hover (and before a synchronous test dispatch right
  // after mount). We do NOT gate registration on the init value of `preview`:
  // CarouselRow computes its `canPreview` boolean inside a post-mount $effect, so
  // a card legitimately mounts with preview=false and flips to true once the
  // hover-capability/reduced-motion media queries are read. The behavior gate lives
  // in arm() (`if (!preview) return`), which reads the CURRENT reactive prop — so a
  // reduced-motion/touch card (preview stays false) never arms, while a capable card
  // (preview becomes true) arms on the next hover. The data-preview-id marker is
  // likewise always rendered so closest() can scope the handler to this card.
  // The listener is a no-op on surfaces that never enable preview (/work, /watch):
  // arm() early-returns, so no iframe is ever mounted there (byte-identical output).
  if (typeof document !== 'undefined') {
    document.addEventListener('pointerenter', onDocPointer, true);
    document.addEventListener('pointerleave', onDocPointer, true);
    onDestroy(() => {
      document.removeEventListener('pointerenter', onDocPointer, true);
      document.removeEventListener('pointerleave', onDocPointer, true);
    });
  }
</script>

<li class={className}>
  <a
    href={`${base}/watch/${video.id}`}
    data-sveltekit-preload-data="hover"
    class="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
    data-preview-id={preview ? previewId : undefined}
    onfocusin={arm}
    onfocusout={disarm}
  >
    <div class="relative aspect-video overflow-hidden bg-neutral-900">
      <img
        src={video.thumbnail}
        alt={video.title}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        class="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-90"
        class:opacity-100={loaded}
        onload={() => (loaded = true)}
      />
      {#if active}
        <!--
          D-08: the iframe element ONLY exists while active — initial render
          and the preview:false path ship zero iframes (QUAL-03). Absolute
          inset-0 over the same fixed aspect-video box → no layout shift (D-02).
          aria-hidden + tabindex=-1 keep the card a single tab stop (D-13).
        -->
        <iframe
          src={buildPreviewUrl(video)}
          title={video.title}
          tabindex="-1"
          aria-hidden="true"
          allow="autoplay; muted; encrypted-media; picture-in-picture"
          class="absolute inset-0 h-full w-full border-0 transition-opacity duration-300"
          class:opacity-0={!playable}
          class:opacity-100={playable}
          onload={() => (playable = true)}
        ></iframe>
      {/if}
    </div>
    <div class="mt-2 space-y-0.5">
      <CategoryTag category={video.category} />
      <h3 class="line-clamp-2 text-sm font-medium md:text-base group-hover:underline">
        {video.title}
      </h3>
      <p class="text-xs text-muted">{video.uploader}</p>
    </div>
  </a>
</li>
