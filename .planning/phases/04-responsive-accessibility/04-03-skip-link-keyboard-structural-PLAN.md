---
phase: 04-responsive-accessibility
plan: 03
type: execute
wave: 2
depends_on: [01]
files_modified:
  - src/routes/+layout.svelte
  - src/lib/components/CarouselRow.svelte
  - src/routes/layout.test.ts
  - src/lib/components/CarouselRow.test.ts
  - src/lib/components/CategoryChips.test.ts
  - src/lib/components/TopNav.test.ts
  - src/routes/page.test.ts
  - src/routes/work/page.test.ts
  - src/routes/about/page.test.ts
  - src/routes/press/page.test.ts
  - src/routes/contact/page.test.ts
autonomous: true
requirements: [QUAL-01, QUAL-02]

must_haves:
  truths:
    - "A single global Skip to main content link is the FIRST focusable element and targets #main"
    - "A <main id=\"main\"> landmark wraps the routed page content in +layout.svelte"
    - "Every audited route/component has a vitest-axe structural assertion (0 violations) plus keyboard/focus-class and responsive-class proxy asserts"
    - "CarouselRow uses the scroll-px-4 scale utility instead of the arbitrary [scroll-padding-inline:1rem]"
  artifacts:
    - path: "src/routes/+layout.svelte"
      provides: "Global skip link + <main id=\"main\"> landmark"
      contains: "href=\"#main\""
    - path: "src/lib/components/CarouselRow.svelte"
      provides: "scroll-px-4 (replaces arbitrary scroll-padding-inline)"
      contains: "scroll-px-4"
    - path: "src/routes/layout.test.ts"
      provides: "skip-link-first-focusable + main#main landmark assertions"
      exports: []
  key_links:
    - from: "src/routes/+layout.svelte skip link a[href='#main']"
      to: "<main id='main'> landmark in the same layout"
      via: "in-page fragment anchor"
      pattern: "id=\"main\""
---

<objective>
The keyboard/landmark/structure pass (D-04/D-05, QUAL-02) plus the UI-REVIEW spacing cleanup
and the structural-a11y assertion sweep across all audited surfaces.

Source changes (only two files):
1. `+layout.svelte` (D-05): add ONE global "Skip to main content" link as the FIRST child
   (before `<TopNav />`), and wrap `{@render children()}` in a `<main id="main">` landmark.
   The layout currently renders `{@render children()}` with NO `<main>` — the skip target is
   MISSING and must be created (RESEARCH §Pitfall 4). Reuse the EXACT existing focus-ring
   class string; use Tailwind `sr-only` / `focus:not-sr-only`.
2. `CarouselRow.svelte:150` (UI-REVIEW item): replace the arbitrary
   `[scroll-padding-inline:1rem]` with the scale utility `scroll-px-4` (CategoryChips.svelte:41
   already uses `scroll-px-4` — copy that). Behavior identical (16px logical scroll padding).

D-04 (binding): do NOT introduce roving-tabindex / arrow-key card traversal. Keep plain native
tabbing. This plan VERIFIES focus order/structure; it does not rebuild navigation.

Test changes: add vitest-axe structural assertions (`toHaveNoViolations`) + keyboard/focus-class
+ responsive-class proxy assertions to the audited routes/components, EXCLUDING VideoCard.test.ts
and Footer.test.ts (owned by Plan 04-02). These assertions are STRUCTURE-only and independent of
Plan 04-02's color edits — no file-write overlap (this plan never edits TopNav.svelte source).

Purpose: prove QUAL-02 keyboard/landmark conformance via axe + jsdom structure, and add the
QUAL-01 responsive-class proxies (real reflow is the manual walk in Plan 04-05).
Output: skip link + landmark live, scroll-px-4 clean, structural axe asserts across the suite.

BINDING (RESEARCH §Pitfall 1): axe proves STRUCTURE only (roles/names/landmarks/list semantics)
— it does NOT prove contrast or real reflow under jsdom. Do not claim either via axe.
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
@.planning/phases/02-carousel-home/02-UI-SPEC.md

<interfaces>
<!-- The EXACT focus-ring string to reuse verbatim (do NOT invent a second focus style). -->
Shared focus-ring class string (used by VideoCard <a>, arrow buttons, chips):
```
focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950
```

From src/routes/+layout.svelte (current — NO <main> wrapper; skip link target missing):
```svelte
<TopNav />
{@render children()}
<Footer />
```

From RESEARCH §Pattern 4 — skip link + landmark (Tailwind v4 sr-only/focus:not-sr-only):
```svelte
<a href="#main"
   class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50
          focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-neutral-950
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white
          focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950">
  Skip to main content
</a>
<TopNav />
<main id="main">{@render children()}</main>
<Footer />
```

From src/lib/components/CarouselRow.svelte:150 (the track <ul> — replace the arbitrary value):
```svelte
class="flex gap-2 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-none [scroll-padding-inline:1rem] motion-reduce:scroll-auto"
```
Target: `[scroll-padding-inline:1rem]` → `scroll-px-4` (CategoryChips.svelte:41 precedent).

Test mount idiom (existing — match exactly; globals:false so import from 'vitest'):
```ts
import { mount, unmount } from 'svelte';
import { axe } from 'vitest-axe';
vi.mock('$app/paths', () => ({ base: '' }));
const host = document.createElement('div'); document.body.appendChild(host);
const c = mount(Component, { target: host, props: {...} });
expect(await axe(host)).toHaveNoViolations();
unmount(c); host.remove();
```
Route page.test.ts files already mock $app/state / $app/navigation / $app/environment and
import `{ load }` then `Page` — reuse their existing `data` to feed `props: { data }`.
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Add global skip link + <main id="main"> landmark; clean CarouselRow scroll-padding</name>
  <read_first>
    - src/routes/+layout.svelte (entire file — the skip link is the FIRST child, before <TopNav />)
    - src/lib/components/CarouselRow.svelte line 150 + the decision-comment header
    - src/lib/components/CategoryChips.svelte line 41 (the scroll-px-4 precedent to copy)
    - .planning/phases/04-responsive-accessibility/04-RESEARCH.md §Pattern 4 + §Pitfall 4 + §Anti-Patterns (exact focus-ring string)
    - .planning/phases/04-responsive-accessibility/04-CONTEXT.md (D-05 single skip link; D-04 no roving-tabindex)
  </read_first>
  <action>
    1. In `src/routes/+layout.svelte`:
       a. Add as the FIRST element inside the template (before `<TopNav />`) the skip link
          from RESEARCH §Pattern 4 verbatim — `<a href="#main">Skip to main content</a>` with
          the `sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50
          focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-neutral-950` styling
          PLUS the EXACT shared focus-ring string (do NOT invent a new focus style).
       b. Wrap `{@render children()}` in `<main id="main"> ... </main>` (the skip target —
          currently MISSING; this also satisfies axe's landmark/region rule).
       c. Keep `<TopNav />` between the skip link and `<main>`, and `<Footer />` after `</main>`.
       d. Update the top decision-comment block to record the Phase 4 D-05 addition
          (skip link + main landmark) — the project's de-facto changelog pattern.
       Prerender-safe: pure markup, no window/document at module scope (adapter-static).
    2. In `src/lib/components/CarouselRow.svelte:150`, replace `[scroll-padding-inline:1rem]`
       with `scroll-px-4` (keep every other class in the string unchanged). Add a Phase 4 line
       to the decision-comment header noting the UI-REVIEW scale-utility cleanup.
  </action>
  <verify>
    <automated>cd michelle_ngo_seven && grep -q 'href="#main"' src/routes/+layout.svelte && grep -q '<main id="main"' src/routes/+layout.svelte && grep -q 'scroll-px-4' src/lib/components/CarouselRow.svelte && (grep -c 'scroll-padding-inline' src/lib/components/CarouselRow.svelte | grep -qx '0') && pnpm check</automated>
  </verify>
  <acceptance_criteria>
    - `src/routes/+layout.svelte` contains `href="#main"` AND `<main id="main"`
    - The skip link contains `sr-only` and `focus:not-sr-only` and the exact `focus-visible:ring-2 focus-visible:ring-white` string
    - The skip link appears in the file BEFORE the `<TopNav />` tag (first focusable)
    - `src/lib/components/CarouselRow.svelte` contains `scroll-px-4` and ZERO `scroll-padding-inline`
    - `pnpm check` exits 0
  </acceptance_criteria>
  <done>Global skip link is first focusable targeting #main; <main id="main"> wraps children; CarouselRow uses scroll-px-4; check green.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Layout skip-link/landmark test + structural-a11y assertion sweep</name>
  <read_first>
    - src/routes/+layout.svelte (the just-added skip link + main landmark — the contract under test)
    - src/lib/components/CarouselRow.test.ts (existing mount idiom, vi.mock('$app/paths'), at-start arrow-disabled assertions to extend)
    - src/lib/components/CategoryChips.test.ts (existing chip render/aria-pressed assertions to extend)
    - src/lib/components/TopNav.test.ts (existing IO-stubbed mount to extend with axe)
    - src/routes/page.test.ts, src/routes/work/page.test.ts, src/routes/about/page.test.ts, src/routes/press/page.test.ts, src/routes/contact/page.test.ts (existing mocks + load+Page mount idiom)
    - .planning/phases/04-responsive-accessibility/04-VALIDATION.md §Per-Task Verification Map (what jsdom CAN prove)
    - .planning/phases/04-responsive-accessibility/04-RESEARCH.md §Pattern 2 + §Pattern 3 (axe on mounted node; optional rule scoping)
  </read_first>
  <behavior>
    - NEW src/routes/layout.test.ts: mounting the layout (or a representative skip-link fixture)
      shows `a[href="#main"]` is the first focusable element and a `main#main` landmark exists;
      axe reports 0 structural violations (landmark/region rule satisfied).
    - CarouselRow.test.ts: `axe(host)` → 0 violations; track <ul role="list"> present; cards are
      native <a> carrying the shared focus-ring class; arrow buttons are <button> with aria-label
      "Scroll PBS American Portrait left/right"; at-start left arrow is disabled+tabindex=-1
      (existing assertion — keep); responsive card-width classes `w-[70vw] sm:w-64 md:w-72 lg:w-80`
      present (QUAL-01 proxy); zero <iframe> (QUAL-03 — keep existing assertion).
    - CategoryChips.test.ts: `axe(host)` → 0 violations; chips are <button type="button"> with
      aria-pressed; each carries the shared focus-ring class; the chip <ul> carries the
      responsive scroll classes `overflow-x-auto scroll-px-4` (QUAL-01 proxy + no-overflow intent).
    - TopNav.test.ts: `axe(host)` → 0 violations (nav landmark, link names).
    - Each route page.test.ts (home, work, about, press, contact): `axe(host)` → 0 violations
      on the mounted page with its real `data`.
  </behavior>
  <action>
    For EACH file below, add assertions using the existing mount/unmount idiom in that file
    (do NOT introduce @testing-library; axe accepts the host node directly). Import
    `import { axe } from 'vitest-axe';` and `import { mount, unmount } from 'svelte';` as the
    file needs. Optionally pass `{ rules: { 'color-contrast': { enabled: false } } }` to
    `axe(host, ...)` to self-document that contrast is proven elsewhere (RESEARCH §Pattern 3).

    1. CREATE `src/routes/layout.test.ts`: mount `+layout.svelte` (pass a minimal `children`
       snippet, or if mounting the layout snippet is impractical under Svelte 5, mount a tiny
       fixture that renders the same skip-link markup) and assert: `a[href="#main"]` exists and
       is the first focusable (`querySelectorAll('a,button,[tabindex]')[0]` is the skip link),
       `main#main` exists, and `expect(await axe(host)).toHaveNoViolations()`. Mock `$app/paths`
       (`{ base: '' }`) as other layout-adjacent tests do.
    2. EXTEND `src/lib/components/CarouselRow.test.ts`: add the axe structural assertion + the
       responsive-card-width-class assertion + the focus-ring-class-on-card assertion. Keep all
       existing assertions (at-start disabled arrow, zero-iframe, aria-labels).
    3. EXTEND `src/lib/components/CategoryChips.test.ts`: add axe + assert chips carry the shared
       focus-ring string + the <ul> has `overflow-x-auto` and `scroll-px-4`.
    4. EXTEND `src/lib/components/TopNav.test.ts`: add the axe structural assertion (IO stub is
       already global — do not re-stub). NOTE: assert STRUCTURE only here, never color — this
       file is independent of Plan 04-02's TopNav.svelte color edit.
    5. EXTEND each route test (`page.test.ts`, `work/page.test.ts`, `about/page.test.ts`,
       `press/page.test.ts`, `contact/page.test.ts`): add an `axe(host)` 0-violations assertion
       on the page mounted with its existing `data` (reuse each file's load()/mock setup).
  </action>
  <verify>
    <automated>cd michelle_ngo_seven && pnpm test && pnpm check</automated>
  </verify>
  <acceptance_criteria>
    - `src/routes/layout.test.ts` exists and contains `href="#main"`, `main#main` (or `#main` query), and `toHaveNoViolations`
    - `grep -l toHaveNoViolations` matches: CarouselRow.test.ts, CategoryChips.test.ts, TopNav.test.ts, page.test.ts, work/page.test.ts, about/page.test.ts, press/page.test.ts, contact/page.test.ts, layout.test.ts (9 files)
    - CarouselRow.test.ts asserts `w-[70vw]` and `sm:w-64` card-width classes
    - CategoryChips.test.ts asserts `overflow-x-auto` and `scroll-px-4` on the chip <ul>
    - `pnpm test` exits 0 (full suite green, including the new axe asserts)
    - `pnpm check` exits 0
  </acceptance_criteria>
  <done>layout.test.ts proves skip-link-first + main landmark + axe-clean; 8 existing test files gain axe structural asserts + QUAL-01/02 proxies; full suite + check green.</done>
</task>

</tasks>

<verification>
- Skip link is the first focusable element targeting `#main`; `<main id="main">` landmark exists.
- CarouselRow track uses `scroll-px-4`; zero `scroll-padding-inline` arbitrary value remains.
- 9 test files assert `toHaveNoViolations` (structural axe) + keyboard/focus + responsive-class proxies.
- `pnpm test && pnpm check` green.
- D-04 honored: no roving-tabindex / arrow-key card traversal introduced (native tabbing only).
</verification>

<success_criteria>
- One global skip link (`sr-only` / `focus:not-sr-only`, shared focus ring) → `#main`.
- `<main id="main">` wraps `{@render children()}` in +layout.svelte.
- CarouselRow `scroll-px-4` cleanup done (UI-REVIEW item closed).
- Structural axe + keyboard + responsive-class assertions across layout/CarouselRow/CategoryChips/TopNav + 5 routes.
- Real reflow + visible-focus walk deferred to the manual audit (Plan 04-05).
</success_criteria>

<output>
After completion, create `.planning/phases/04-responsive-accessibility/04-03-SUMMARY.md`.
</output>
