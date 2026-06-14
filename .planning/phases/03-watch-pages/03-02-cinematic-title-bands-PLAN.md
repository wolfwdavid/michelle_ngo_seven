---
phase: 03-watch-pages
plan: 02
type: execute
wave: 1
depends_on: []
files_modified:
  - src/lib/components/PageTitleBand.svelte
  - src/lib/components/PageTitleBand.test.ts
  - src/routes/about/+page.svelte
  - src/routes/about/page.test.ts
  - src/routes/press/+page.svelte
  - src/routes/press/page.test.ts
  - src/routes/contact/+page.svelte
  - src/routes/contact/page.test.ts
autonomous: true
requirements: [PAGE-01, PAGE-03, PAGE-04]
must_haves:
  truths:
    - "About, Press, and Contact each open with a cinematic title band: a large uppercase h1 over generous dark vertical space with a subtle accent rule, no background imagery"
    - "About keeps its verbatim first-person bio and Person JSON-LD, with no headshot"
    - "Press keeps its 13 network-grouped credit sections with /watch/[id] links"
    - "Contact stays info-only (ContactBlock), with no <form> element"
    - "Body content stays in a narrow reading column (About/Contact max-w-2xl, Press max-w-3xl) below the band"
  artifacts:
    - path: "src/lib/components/PageTitleBand.svelte"
      provides: "Shared cinematic title band: uppercase h1 + generous py + subtle accent rule, no imagery, no new tokens"
      min_lines: 8
    - path: "src/routes/about/+page.svelte"
      provides: "About restyled with PageTitleBand; verbatim bio + ContactBlock + Person JSON-LD intact"
      contains: "PageTitleBand"
    - path: "src/routes/press/+page.svelte"
      provides: "Press restyled with PageTitleBand; network-grouped credit sections + watch links intact"
      contains: "PageTitleBand"
    - path: "src/routes/contact/+page.svelte"
      provides: "Contact restyled with PageTitleBand; ContactBlock info-only, no form"
      contains: "PageTitleBand"
  key_links:
    - from: "src/routes/about/+page.svelte"
      to: "src/lib/components/PageTitleBand.svelte"
      via: "import + render the page h1 as a band"
      pattern: "PageTitleBand"
    - from: "src/routes/contact/+page.svelte"
      to: "src/lib/components/ContactBlock.svelte"
      via: "info-only contact, no form"
      pattern: "ContactBlock"
---

<objective>
Restyle `/about`, `/press`, and `/contact` from the inherited `_four` editorial header into
`_seven`'s cinematic title-band look (PAGE-01, PAGE-03, PAGE-04 / D-05..D-07). Extract a shared
`PageTitleBand.svelte` so all three pages read as one product: a large uppercase `<h1>` over
generous dark vertical space with an optional subtle accent rule and NO background imagery.
All body content (bio, credits, ContactBlock) stays in its existing narrow reading column.

Purpose: Unify the fork's three editorial pages into the dark cinematic system without
introducing any new color/type/font token (UI-12) and without changing any page's content,
JSON-LD, links, or the no-form contract.
Output: `PageTitleBand.svelte` (+ unit test), the three restyled pages, and their updated tests.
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
<!-- Current state of the three pages + the contracts their tests lock. Use directly. -->

CURRENT src/routes/about/+page.svelte (key facts to PRESERVE):
- Person JSON-LD in <svelte:head> via `{@html ...}` (IMDB_URL/LINKEDIN_URL/VIMEO_URL consts) — KEEP verbatim.
- `<main class="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">`
- `<h1 class="text-3xl md:text-4xl font-bold uppercase tracking-wider">About</h1>`
- The verbatim approved bio `<p class="mt-8 text-base md:text-lg leading-relaxed text-neutral-200">...</p>` (D-10) — KEEP word-for-word.
- `<ContactBlock />` in a `<div class="mt-10 md:mt-12">`.

CURRENT src/routes/press/+page.svelte (key facts to PRESERVE):
- `<main class="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">`
- `<h1 class="text-3xl md:text-4xl font-bold uppercase tracking-wider">Press</h1>`
- `{#each data.groups as group}` → `<section><h2 ...>{group.network}</h2><ul>{#each group.videos}<li><a href={`${base}/watch/${video.id}`} data-sveltekit-preload-data="hover" ...>{video.title}</a></li></ul></section>` — KEEP structure, links, preload attr.
- `<div class="mt-10 md:mt-12 space-y-12 md:space-y-16">` section rhythm.
- eslint-disable svelte/no-navigation-without-resolve header — KEEP.

CURRENT src/routes/contact/+page.svelte (key facts to PRESERVE):
- `<main class="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">`
- `<h1 ...>Contact</h1>` + `<ContactBlock />`. NO `<form>` anywhere (D-09).

EXISTING test assertions that MUST still pass (do not regress):
- about/page.test.ts: h1 text === 'About'; a >=80-char first-person bio paragraph exists; main.className contains max-w-2xl mx-auto px-4 sm:px-6 lg:px-8; ContactBlock link texts === ['mynogo@gmail.com','(917) 566-1976','IMDb','LinkedIn','Vimeo'].
- press/page.test.ts: h1 text === 'Press'; 13 <section> with h2 in prestige order; 13 a[href^="/watch/"] each with data-sveltekit-preload-data="hover"; no h2 ends with "(N)"; main.className contains max-w-3xl px-4 sm:px-6 lg:px-8.
- contact/page.test.ts: h1 text === 'Contact'; main.className contains max-w-2xl mx-auto; ContactBlock link texts as above; NO <form>.

UI-SPEC band contract (the restyle target — within existing tokens, NO new tokens):
- Band: generous dark space `py-12 md:py-16` (may go up to `py-16 md:py-24`); uppercase h1 `text-3xl md:text-4xl font-bold uppercase tracking-wider`; subtle accent rule `mt-4 w-12 h-0.5 bg-white/20` (neutral default; if tinted, fixed `bg-cat-pbs` — NEVER per-page cycling).
- Body below band stays narrow: About/Contact max-w-2xl, Press max-w-3xl (D-07).
- Secondary text starts at text-neutral-400, never neutral-500 (UI-10). Do NOT introduce new neutral-500.
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Create shared PageTitleBand.svelte + unit test; restyle About and Contact to use it</name>
  <files>src/lib/components/PageTitleBand.svelte, src/lib/components/PageTitleBand.test.ts, src/routes/about/+page.svelte, src/routes/about/page.test.ts, src/routes/contact/+page.svelte, src/routes/contact/page.test.ts</files>
  <read_first>
    - src/routes/about/+page.svelte (preserve JSON-LD + verbatim bio + ContactBlock; restyle header into band)
    - src/routes/contact/+page.svelte (preserve ContactBlock, no form; restyle header into band)
    - src/routes/about/page.test.ts (assertions that must still pass: h1, bio, max-w-2xl on main, ContactBlock order)
    - src/routes/contact/page.test.ts (assertions: h1, max-w-2xl, ContactBlock order, no <form>)
    - src/lib/components/ContactBlock.svelte (do NOT modify — shared single source of truth)
    - .planning/phases/03-watch-pages/03-UI-SPEC.md §"Cinematic Title Band"
  </read_first>
  <action>
    1. Create `src/lib/components/PageTitleBand.svelte`:
       ```svelte
       <!-- Shared cinematic title band (Phase 3 D-05/D-06/D-07, UI-12).
            Large uppercase h1 over generous dark space + subtle neutral accent rule.
            No background imagery, no new tokens. Body content stays in the page's
            own narrow reading column below this band. -->
       <script lang="ts">
         let { title }: { title: string } = $props();
       </script>
       <header class="py-12 md:py-16">
         <h1 class="text-3xl md:text-4xl font-bold uppercase tracking-wider">{title}</h1>
         <div class="mt-4 w-12 h-0.5 bg-white/20"></div>
       </header>
       ```
       (Accent rule stays neutral `bg-white/20` per UI default — do NOT tint per page.)
    2. Create `src/lib/components/PageTitleBand.test.ts` (mount idiom from about/page.test.ts):
       - Test 1: passing `title="About"` renders an `<h1>` whose trimmed text === 'About'.
       - Test 2: the h1 className contains `text-3xl`, `md:text-4xl`, `font-bold`, `uppercase`, `tracking-wider`.
       - Test 3: renders exactly one accent rule element whose className contains `w-12` and `h-0.5` and `bg-white/20`.
       - Test 4: the band wrapper is a `<header>` whose className contains `py-12` and `md:py-16`.
    3. Restyle `src/routes/about/+page.svelte`:
       - Import `PageTitleBand from '$lib/components/PageTitleBand.svelte'`.
       - Replace the existing `<h1 ...>About</h1>` line with `<PageTitleBand title="About" />`.
       - KEEP `<main class="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">` (existing test asserts max-w-2xl on main).
       - KEEP the verbatim bio `<p class="mt-8 ...">` VERBATIM (D-10) and the `<ContactBlock />` block, and the Person JSON-LD `<svelte:head>` block — unchanged.
       - Update the top decision comment to note Phase 3 D-05/D-06 band restyle (replace stale `_four` Phase-6 references).
    4. Restyle `src/routes/contact/+page.svelte`:
       - Import PageTitleBand; replace `<h1 ...>Contact</h1>` with `<PageTitleBand title="Contact" />`.
       - KEEP `<main class="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">` and `<ContactBlock />`. Do NOT add a `<form>` (D-09). Update the top decision comment for Phase 3.
    5. Update `src/routes/about/page.test.ts` and `src/routes/contact/page.test.ts` ONLY if the band changes the queried structure: the h1 now lives inside `<header>` rendered by PageTitleBand but is still a descendant of `<main>`, so `host.querySelector('h1')` and `main.className` assertions still hold. Add ONE new assertion to each: `host.querySelector('header h1')` is not null AND there is exactly one `div` with className containing `w-12` and `h-0.5` (locks the band markup). Do NOT weaken any existing assertion.
  </action>
  <verify>
    <automated>cd "C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_seven" && pnpm test -- src/lib/components/PageTitleBand.test.ts src/routes/about/page.test.ts src/routes/contact/page.test.ts && pnpm check</automated>
  </verify>
  <acceptance_criteria>
    - `src/lib/components/PageTitleBand.svelte` exists and contains `<header class="py-12 md:py-16">` and `w-12 h-0.5 bg-white/20` (grep both match).
    - `src/routes/about/+page.svelte` contains `PageTitleBand title="About"` and still contains `max-w-2xl` on `<main`  and the bio token `Music Box Films` (grep all three match — bio preserved verbatim).
    - `src/routes/about/+page.svelte` still contains `application/ld+json` (grep matches — Person JSON-LD intact).
    - `src/routes/contact/+page.svelte` contains `PageTitleBand title="Contact"` and `ContactBlock` and does NOT contain `<form` (grep: first two match, `<form` absent).
    - `pnpm test -- src/lib/components/PageTitleBand.test.ts src/routes/about/page.test.ts src/routes/contact/page.test.ts` exits 0.
    - `pnpm check` exits 0.
  </acceptance_criteria>
  <done>PageTitleBand component + test exist; About and Contact render the band, keep their narrow columns, verbatim bio, JSON-LD, ContactBlock, and no-form contract. Their tests (existing + new band assertions) pass; types clean.</done>
</task>

<task type="auto">
  <name>Task 2: Restyle Press to use PageTitleBand; lock network-grouped credits + watch links</name>
  <files>src/routes/press/+page.svelte, src/routes/press/page.test.ts</files>
  <read_first>
    - src/routes/press/+page.svelte (preserve data.groups sections, h2 network labels, watch links, preload attr, eslint-disable header)
    - src/routes/press/page.test.ts (assertions that must still pass: h1 'Press', 13 sections in prestige order, 13 watch anchors with hover preload, no count suffix, max-w-3xl on main)
    - src/lib/components/PageTitleBand.svelte (the band component created in Task 1)
    - .planning/phases/03-watch-pages/03-UI-SPEC.md §"Cinematic Title Band" / per-page Press row
  </read_first>
  <action>
    1. In `src/routes/press/+page.svelte`:
       - Add `import PageTitleBand from '$lib/components/PageTitleBand.svelte';` to the existing `<script>` (keep the `eslint-disable svelte/no-navigation-without-resolve` header and `import { base } from '$app/paths';`).
       - Replace `<h1 class="text-3xl md:text-4xl font-bold uppercase tracking-wider">Press</h1>` with `<PageTitleBand title="Press" />`.
       - KEEP `<main class="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">` (existing test asserts max-w-3xl on main).
       - KEEP the entire `<div class="mt-10 md:mt-12 space-y-12 md:space-y-16">` block: the `{#each data.groups as group}` sections, each `<h2 class="text-xl md:text-2xl font-bold uppercase tracking-wider">{group.network}</h2>`, and the `<ul>` of `<a href={`${base}/watch/${video.id}`} data-sveltekit-preload-data="hover" class="text-white hover:underline underline-offset-2">{video.title}</a>` — unchanged. No counts on h2 (D-16).
       - Update the top decision comment to note Phase 3 D-05 band restyle (replace stale `_four` Phase-6 references; keep the eslint rationale note).
    2. In `src/routes/press/page.test.ts`: keep ALL existing assertions. Add ONE new assertion that the page renders the band: `host.querySelector('header h1')?.textContent?.trim()` === 'Press' AND there is exactly one `div` whose className contains `w-12` and `h-0.5`. Do NOT weaken the 13-section / 13-anchor / prestige-order / no-count / max-w-3xl assertions.
  </action>
  <verify>
    <automated>cd "C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_seven" && pnpm test -- src/routes/press/page.test.ts && pnpm check</automated>
  </verify>
  <acceptance_criteria>
    - `src/routes/press/+page.svelte` contains `PageTitleBand title="Press"` (grep matches).
    - `src/routes/press/+page.svelte` still contains `max-w-3xl` on `<main`, `data.groups`, `data-sveltekit-preload-data="hover"`, and `${base}/watch/${video.id}` (grep all match — credit structure + links preserved).
    - `src/routes/press/+page.svelte` still contains the `eslint-disable svelte/no-navigation-without-resolve` header (grep matches).
    - `pnpm test -- src/routes/press/page.test.ts` exits 0 (13 sections in prestige order, 13 watch anchors, no count suffix, max-w-3xl, new band assertion all pass).
    - `pnpm check` exits 0.
  </acceptance_criteria>
  <done>Press renders the cinematic title band over its unchanged 13 network-grouped credit sections and watch links; max-w-3xl reading column preserved. All existing + new band tests pass; types clean.</done>
</task>

</tasks>

<verification>
- `pnpm test -- src/lib/components/PageTitleBand.test.ts src/routes/about/page.test.ts src/routes/press/page.test.ts src/routes/contact/page.test.ts` — all green.
- `pnpm check` — no type errors.
- Manual (Phase gate): `pnpm dev`, open /about, /press, /contact → each opens with the cinematic band; bio verbatim; credits + watch links work; Contact has no form; bodies stay narrow.
</verification>

<success_criteria>
- PAGE-01: About presents the verbatim bio under a cinematic title band, text-only, JSON-LD intact.
- PAGE-03: Press lists network-grouped credits with watch links under a cinematic title band.
- PAGE-04: Contact presents info-only ContactBlock under a cinematic title band, no form.
- One shared PageTitleBand drives all three; no new color/type/font tokens; narrow reading columns preserved.
</success_criteria>

<output>
After completion, create `.planning/phases/03-watch-pages/03-02-SUMMARY.md`
</output>
