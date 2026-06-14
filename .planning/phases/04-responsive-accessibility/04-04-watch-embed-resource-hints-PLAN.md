---
phase: 04-responsive-accessibility
plan: 04
type: execute
wave: 2
depends_on: [01]
files_modified:
  - src/routes/watch/[id]/+page.svelte
  - src/routes/watch/[id]/page.test.ts
autonomous: true
requirements: [QUAL-03]

must_haves:
  truths:
    - "The watch page warms the player connection with preconnect + dns-prefetch hints for player.vimeo.com and www.youtube.com"
    - "The watch iframe keeps loading=\"lazy\" (no click-to-play facade introduced)"
    - "The watch route still renders 0 structural a11y violations and stays prerender-safe"
  artifacts:
    - path: "src/routes/watch/[id]/+page.svelte"
      provides: "preconnect/dns-prefetch resource hints in <svelte:head>; lazy iframe preserved"
      contains: "rel=\"preconnect\""
  key_links:
    - from: "watch/[id]/+page.svelte <svelte:head> preconnect"
      to: "the lazy <iframe src={video.embed}>"
      via: "warmed TCP+TLS connection to the embed origin before playback"
      pattern: "rel=\"preconnect\""
---

<objective>
The QUAL-03 embed/LCP pass (D-09/D-10). Add `<link rel="preconnect">` (+ `dns-prefetch`
fallback) for the two confirmed embed origins to the watch page `<svelte:head>`, and verify the
existing `loading="lazy"` iframe stays intact (NO click-to-play facade — D-09 upholds Phase 3
D-33).

Confirmed embed hosts from `videos.json` (RESEARCH §Pattern 5): ONLY `player.vimeo.com` and
`www.youtube.com`. Both get a `preconnect` (with `crossorigin`) + a `dns-prefetch` fallback.
`crossorigin` is REQUIRED on preconnect to these third-party origins — without it the browser
opens a wasted second connection (RESEARCH §Pitfall 3). Absolute external origins are NOT
affected by SvelteKit `base` (D-10) — do not prefix with `base`.

Home/carousel surfaces render ZERO iframes, so home LCP is already protected; this plan only
warms the intentional `/watch` playback connection.

Purpose: cheap responsiveness/LCP win on first play without changing embed behavior.
Output: 4 resource-hint links on the watch head + a paired test asserting the hints + the
preserved lazy iframe.

BINDING (RESEARCH §Validation Architecture): real LCP timing has no jsdom measurement and is
deferred (no Lighthouse this phase). The test asserts hint/lazy PRESENCE; the LCP note lives in
the manual audit (Plan 04-05). Do not claim LCP is measured here.
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@.planning/phases/04-responsive-accessibility/04-CONTEXT.md
@.planning/phases/04-responsive-accessibility/04-RESEARCH.md
@.planning/phases/04-responsive-accessibility/04-VALIDATION.md

<interfaces>
<!-- D-10 hints to add verbatim, in the EXISTING <svelte:head> (alongside the JSON-LD already there). -->
From RESEARCH §Pattern 5 — resource hints (place in watch/[id]/+page.svelte <svelte:head>):
```svelte
<!-- D-10: warm the player connection before the lazy iframe requests it -->
<link rel="preconnect" href="https://player.vimeo.com" crossorigin />
<link rel="dns-prefetch" href="https://player.vimeo.com" />
<link rel="preconnect" href="https://www.youtube.com" crossorigin />
<link rel="dns-prefetch" href="https://www.youtube.com" />
```

From src/routes/watch/[id]/+page.svelte (current — iframe ALREADY lazy at lines 77-84; D-33/D-09 facade-free):
```svelte
<iframe src={video.embed} title={video.title} loading="lazy"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowfullscreen class="absolute inset-0 w-full h-full border-0"></iframe>
```
The <svelte:head> already contains <title>, <meta description>, and a VideoObject JSON-LD
{@html} block — APPEND the hints; do not remove or reorder the existing head content.

Existing watch test: src/routes/watch/[id]/page.test.ts already asserts the iframe src===video.embed
(source-agnostic) + loading="lazy" (Phase 3 CONT-03). Extend it; keep those assertions.
</interfaces>
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Add preconnect/dns-prefetch hints to the watch head; verify lazy iframe preserved</name>
  <read_first>
    - src/routes/watch/[id]/+page.svelte (the <svelte:head> at lines 57-71 + the iframe at 77-84 + the decision-comment header)
    - src/routes/watch/[id]/page.test.ts (existing CONT-03 assertions: iframe src + loading="lazy" — keep them)
    - .planning/phases/04-responsive-accessibility/04-RESEARCH.md §Pattern 5 + §Pitfall 3 (crossorigin requirement)
    - .planning/phases/04-responsive-accessibility/04-CONTEXT.md (D-09 keep lazy/no facade; D-10 only the two hosts)
  </read_first>
  <behavior>
    - The rendered watch page head contains a `link[rel="preconnect"][href="https://player.vimeo.com"]`
      WITH a `crossorigin` attribute, plus a `link[rel="dns-prefetch"][href="https://player.vimeo.com"]`.
    - Same pair for `https://www.youtube.com` (preconnect+crossorigin, dns-prefetch).
    - The iframe STILL has `loading="lazy"` and `src` equal to `video.embed` (no facade, no autoplay-by-default change).
    - The watch route mounts with 0 axe structural violations (regression guard).
  </behavior>
  <action>
    1. In `src/routes/watch/[id]/+page.svelte`, APPEND the four resource-hint links from
       RESEARCH §Pattern 5 inside the EXISTING `<svelte:head>` (after the JSON-LD block is fine;
       order among head links does not matter). Use the EXACT markup:
       ```svelte
       <!-- Phase 4 D-10: warm the player connection before the lazy iframe requests it.
            crossorigin is required (RESEARCH Pitfall 3) — without it the browser opens a
            wasted second connection. Absolute origins are not base-path affected (D-10). -->
       <link rel="preconnect" href="https://player.vimeo.com" crossorigin />
       <link rel="dns-prefetch" href="https://player.vimeo.com" />
       <link rel="preconnect" href="https://www.youtube.com" crossorigin />
       <link rel="dns-prefetch" href="https://www.youtube.com" />
       ```
       Do NOT change the iframe (it is already `loading="lazy"`, D-09/D-33 facade-free) and do
       NOT add any other hosts (only the two confirmed from videos.json). Update the decision-
       comment header to record the Phase 4 D-10 addition.
    2. EXTEND `src/routes/watch/[id]/page.test.ts` using the file's existing mount idiom:
       - Assert the iframe STILL has `loading="lazy"` (keep/confirm existing CONT-03 assertion).
       - Assert the head/document contains the preconnect link for `player.vimeo.com` with a
         `crossorigin` attribute, and the dns-prefetch link; same for `www.youtube.com`.
         NOTE (RESEARCH §Validation Map): `<svelte:head>` content is hoisted to `document.head`,
         not into the mount `host` — query `document.head.querySelectorAll('link[rel="preconnect"]')`
         (or `document.querySelectorAll`) rather than `host.querySelector`. Clean up any head
         links in afterEach if the harness requires it (mirror existing head-assertion tests).
       - Add a vitest-axe structural assertion on the mounted page host (0 violations).
  </action>
  <verify>
    <automated>cd michelle_ngo_seven && grep -q 'rel="preconnect" href="https://player.vimeo.com" crossorigin' src/routes/watch/\[id\]/+page.svelte && grep -q 'rel="preconnect" href="https://www.youtube.com" crossorigin' src/routes/watch/\[id\]/+page.svelte && grep -q 'loading="lazy"' src/routes/watch/\[id\]/+page.svelte && pnpm test src/routes/watch && pnpm check</automated>
  </verify>
  <acceptance_criteria>
    - `+page.svelte` contains `rel="preconnect" href="https://player.vimeo.com" crossorigin`
    - `+page.svelte` contains `rel="dns-prefetch" href="https://player.vimeo.com"`
    - `+page.svelte` contains the matching pair for `https://www.youtube.com`
    - `+page.svelte` STILL contains `loading="lazy"` on the iframe (no facade introduced)
    - `+page.svelte` contains NO preconnect host other than player.vimeo.com / www.youtube.com (grep for `rel="preconnect"` returns exactly 2)
    - `page.test.ts` asserts both preconnect hosts + the lazy iframe + `toHaveNoViolations`
    - `pnpm test src/routes/watch` exits 0
    - `pnpm check` exits 0
  </acceptance_criteria>
  <done>Four resource-hint links (Vimeo+YouTube preconnect with crossorigin + dns-prefetch) on the watch head; lazy iframe untouched; paired test asserts hints + lazy + axe structure; check green.</done>
</task>

</tasks>

<verification>
- Watch head carries exactly two `rel="preconnect"` links (player.vimeo.com, www.youtube.com), both `crossorigin`, each with a `dns-prefetch` fallback.
- Iframe keeps `loading="lazy"`; no click-to-play facade (D-09/D-33).
- Watch test asserts the hints + lazy + 0 axe structural violations; `pnpm test src/routes/watch` + `pnpm check` green.
- Prerender-safe: hints are static markup in <svelte:head>, no window/document at module scope.
- Real LCP measurement deferred to the manual audit note (Plan 04-05) — not claimed here.
</verification>

<success_criteria>
- D-10 resource hints (Vimeo + YouTube, preconnect+crossorigin + dns-prefetch) on the watch page.
- D-09 upheld: lazy iframe preserved, no facade.
- Paired watch test green; `pnpm check` green.
</success_criteria>

<output>
After completion, create `.planning/phases/04-responsive-accessibility/04-04-SUMMARY.md`.
</output>
