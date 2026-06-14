---
phase: 03-watch-pages
plan: 03
type: execute
wave: 1
depends_on: []
files_modified:
  - src/routes/watch/[id]/page.test.ts
autonomous: true
requirements: [CONT-03]
must_haves:
  truths:
    - "The watch page embeds the selected video via a single source-agnostic iframe whose src is exactly video.embed (Vimeo or YouTube), with loading=lazy"
    - "The watch page shows the video title (h1), an interactive CategoryTag linking to /work/[slug], uploader · year, and the optional description"
    - "The 'More in {category}' rail renders same-category VideoCards and is hidden when empty"
  artifacts:
    - path: "src/routes/watch/[id]/page.test.ts"
      provides: "Explicit CONT-03 mount assertions: iframe src===video.embed, loading=lazy, h1 title, CategoryTag href, uploader·year (plus existing load/rail/PBS tests)"
      contains: "loading"
  key_links:
    - from: "src/routes/watch/[id]/page.test.ts"
      to: "src/routes/watch/[id]/+page.svelte"
      via: "mount + assert iframe src === data.video.embed"
      pattern: "video.embed|\\.embed"
---

<objective>
Verify CONT-03 against the UI-SPEC Watch contract by adding explicit automated assertions to
the existing watch-page mount test. The `/watch/[id]` page already satisfies CONT-03 (D-08 —
verify, do NOT rebuild): a single source-agnostic iframe uses the full `video.embed` URL
(Vimeo or YouTube — no branching), with `loading="lazy"`, title, interactive CategoryTag,
uploader·year, optional description, and a "More in {category}" rail. This plan adds the
missing explicit proofs so CONT-03 is automatically guarded — no production code changes.

Purpose: Lock the already-correct watch behavior with grep-verifiable tests so a future change
can't silently regress the embed, title, category link, or lazy-loading.
Output: Extended `src/routes/watch/[id]/page.test.ts`. No `.svelte` changes (verify-only).
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/03-watch-pages/03-CONTEXT.md
@.planning/phases/03-watch-pages/03-UI-SPEC.md

<interfaces>
<!-- The watch page is VERIFY-ONLY (D-08). These are the existing facts your tests assert. -->

From src/routes/watch/[id]/+page.svelte (DO NOT MODIFY — assert against it):
- Player: `<div class="relative aspect-video bg-neutral-900">` inside `<div class="mx-auto max-w-5xl">`,
  with `<iframe src={video.embed} title={video.title} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen class="absolute inset-0 w-full h-full border-0"></iframe>`.
- Metadata: `<h1 class="text-2xl md:text-3xl font-medium">{video.title}</h1>`, then
  `<CategoryTag category={video.category} href={`${base}/work/${categorySlug}`} />`,
  then `<p class="text-sm text-neutral-400">{video.uploader} · {year}</p>`,
  then optional `<p class="text-sm text-neutral-300 whitespace-pre-line ...">{video.description}</p>`.
- year = video.published.slice(0,4); categorySlug = categoryToSlug(video.category).
- Rail hidden when rail.length === 0; otherwise `<h2><a href={`${base}/work/${categorySlug}`}>More in {video.category} →</a></h2>` + VideoCard grid.

EXISTING src/routes/watch/[id]/page.test.ts already covers (KEEP intact):
- load(): valid id returns matching video; unknown id throws 404; rail same-category, excludes current, count, sort.
- entries(): 56 entries, non-empty ids, includes producer reel id.
- Mount: PBS cross-link present/absent by category.
- Test idiom: vi.hoisted mockPageW, vi.mock $app/state + $app/paths(base ''); callLoad helper returns {video, rail}; mount(Page,{target,props:{data}}); makeHostW/afterEach cleanup.

From $lib/data: `producerReelId` ('264677021', category 'Reel', a Vimeo embed); `videos` array;
each Video has `.embed` (full URL), `.title`, `.uploader`, `.published`, `.category`.
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Add explicit CONT-03 mount assertions to watch/[id]/page.test.ts (verify-only)</name>
  <files>src/routes/watch/[id]/page.test.ts</files>
  <read_first>
    - src/routes/watch/[id]/page.test.ts (current tests + the callLoad / mount / makeHostW idiom — you APPEND a new describe block, keep everything else)
    - src/routes/watch/[id]/+page.svelte (the markup you assert against — DO NOT modify it)
    - .planning/phases/03-watch-pages/03-UI-SPEC.md §"Watch Page — Verify, Do Not Rebuild"
    - src/lib/components/CategoryTag.svelte (to confirm the CategoryTag renders an <a href> when href prop is passed — for the category-link assertion)
  </read_first>
  <action>
    Append a NEW describe block `'/watch/[id] — CONT-03 embed + metadata (mount)'` to
    `src/routes/watch/[id]/page.test.ts`, reusing the existing `callLoad`, `mount`, `makeHostW`,
    and `afterEach` cleanup already in the file. Do NOT modify `+page.svelte` and do NOT remove or
    weaken any existing test. Add these cases:

    1. iframe embed is source-agnostic and lazy (CONT-03 core):
       - `const data = await callLoad({ params: { id: producerReelId } } as ...);`
       - `componentW = mount(Page, { target: makeHostW(), props: { data } });`
       - `const iframe = hostW.querySelector('iframe');`
       - assert `iframe` not null; `iframe.getAttribute('src')` === `data.video.embed` (exact equality — proves no source branching/rewrite);
       - assert `iframe.getAttribute('loading')` === 'lazy';
       - assert `iframe.getAttribute('title')` === `data.video.title`;
       - assert `iframe.hasAttribute('allowfullscreen')` is true.

    2. title h1 matches the video title:
       - assert `hostW.querySelector('h1')?.textContent?.trim()` === `data.video.title`.

    3. uploader · year metadata present:
       - assert some `<p>` textContent contains `data.video.uploader` AND the 4-digit `data.video.published.slice(0,4)` year (use Array.from(hostW.querySelectorAll('p')).some(...)).

    4. interactive CategoryTag links to the category's /work slug:
       - `const slug = categoryToSlug(data.video.category);` (import categoryToSlug from '$lib/data')
       - assert `hostW.querySelector('a[href="/work/' + slug + '/"]') ?? hostW.querySelector('a[href="/work/' + slug + '"]')` is not null
         (base is mocked to '' ; accept with or without trailing slash depending on CategoryTag's href output — inspect CategoryTag.svelte to use the exact form it emits).

    5. (optional robustness) verify a YouTube-source video also embeds via the same single iframe:
       - find a video whose `.embed` includes 'youtube' (`const yt = videos.find(v => v.embed.includes('youtube'));`); if one exists, callLoad with its id, mount, and assert the single `iframe` src === yt.embed (proves the one iframe handles both sources, CONT-03). If none exists in the catalog, skip via `it.skip` with a comment — do not fail.

    Ensure any newly-needed imports (`categoryToSlug`, `videos`) are added to the existing import
    block (the file already imports `videos`, `producerReelId` from '$lib/data').
  </action>
  <verify>
    <automated>cd "C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_seven" && pnpm test -- "src/routes/watch/[id]/page.test.ts" && pnpm check</automated>
  </verify>
  <acceptance_criteria>
    - `src/routes/watch/[id]/page.test.ts` contains a describe block referencing `CONT-03` (grep matches).
    - `src/routes/watch/[id]/page.test.ts` asserts `iframe` `src` equals `data.video.embed` (grep `video.embed` matches in a test context).
    - `src/routes/watch/[id]/page.test.ts` asserts `loading` lazy (grep `'lazy'` matches).
    - `src/routes/watch/[id]/page.test.ts` still contains the existing `entries` 56-count test and the PBS cross-link tests (grep `56` and `pbs-american-portrait` match — existing tests preserved).
    - `src/routes/watch/[id]/+page.svelte` is unchanged (no production edit — this is verify-only; git diff shows no change to the .svelte file).
    - `pnpm test -- "src/routes/watch/[id]/page.test.ts"` exits 0; `pnpm check` exits 0.
  </acceptance_criteria>
  <done>watch/[id]/page.test.ts explicitly verifies CONT-03: single iframe src===video.embed (source-agnostic), loading=lazy, title h1, uploader·year, and interactive category link — with no change to the watch page itself. All watch tests + types green.</done>
</task>

</tasks>

<verification>
- `pnpm test -- "src/routes/watch/[id]/page.test.ts"` — all watch tests (existing load/rail/entries/PBS + new CONT-03 embed) green.
- `pnpm check` — no type errors.
- `git diff --stat src/routes/watch/[id]/+page.svelte` shows zero changes (verify-only, D-08).
- Manual (Phase gate): `pnpm dev`, open a Vimeo watch page and a YouTube watch page → correct player loads and plays with title + metadata + rail.
</verification>

<success_criteria>
- CONT-03 explicitly guarded by automated tests: the watch iframe embeds the correct video.embed (Vimeo or YouTube) with title and metadata.
- No production code change to the watch page (verify-only per D-08).
</success_criteria>

<output>
After completion, create `.planning/phases/03-watch-pages/03-03-SUMMARY.md`
</output>
