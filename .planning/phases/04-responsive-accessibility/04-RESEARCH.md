# Phase 4: Responsive & Accessibility - Research

**Researched:** 2026-06-14
**Domain:** Web accessibility (WCAG 2.1 AA) + responsive audit + automated a11y testing on a SvelteKit/Svelte 5/Tailwind v4 static site, validated through the existing Vitest 4 jsdom harness
**Confidence:** HIGH (stack inspected directly; library versions verified against npm registry; jsdom axe limitation confirmed against dequelabs/axe-core issue tracker)

## Summary

This is an audit + fix + verify pass on already-built, already-green surfaces. The implementation decisions (D-01..D-10) are locked in CONTEXT.md; this research firms up the *how* — exact library wiring, contrast math, the skip-link/preconnect patterns, and a Nyquist validation split between what jsdom CAN assert (structure, ARIA, focusable order, attribute presence) and what it CANNOT (real contrast, true layout reflow, LCP timing) and must therefore live in a documented manual checklist.

The single most consequential research finding: **axe-core's `color-contrast` rule does not run under jsdom** — it depends on `document.createRange()` layout/range APIs that jsdom does not implement, so axe returns it as `incomplete`, never as a `violation`. jest-axe disables it by default; vitest-axe wraps the same axe-core and behaves the same way. This means D-02 (AA contrast) **cannot be proven by `toHaveNoViolations()`** in this harness. Contrast must be proven by a computed contrast-ratio table (manual artifact) plus the token fix; axe asserts the *structural* a11y (roles, names, labels, landmark, list semantics, button/link nature) on the rendered output. The phase plan must treat these as two distinct verification mechanisms, not one.

**Primary recommendation:** Install `vitest-axe@1.0.0-pre.5` (bundles axe-core ^4.10.2, peer `vitest >=1` → compatible with the installed vitest 4.1.5) + `@testing-library/jest-dom@^6`-style matchers are NOT required (vitest-axe ships its own). Wire it through the existing `./vitest-setup-ui.ts` setup file (already loaded by the `ui` Vitest project) via `import 'vitest-axe/extend-expect'`. Add a `--color-muted: oklch(0.72 0 0)` token to `src/app.css @theme` (≈ neutral-400 lightness, ~7.5:1 on neutral-950 — clears 4.5:1 with margin), replace every `text-neutral-500`/`-600` muted-text instance with `text-muted`, add a `<main id="main">` landmark + skip link in `+layout.svelte`, replace the arbitrary `[scroll-padding-inline:1rem]` with `scroll-px-4` in CarouselRow, and add Vimeo/YouTube `preconnect`+`dns-prefetch` hints to the watch page `<svelte:head>`. Prove contrast in a manual table, structure/roles via axe, reflow via a documented responsive-width walk.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Verification approach (how we PROVE the gates)**
- **D-01:** Add vitest-axe (jest-axe) assertions to the existing component/route vitest tests — assert 0 axe violations on rendered output — **plus a documented manual checklist** (keyboard walk, contrast-ratio table, responsive widths). Reuse the current ~168-test harness; **no new browser/E2E infra** (no Playwright, no Lighthouse CI in this phase).
- **D-02:** Pass bar = **pragmatic WCAG AA**: enforce 4.5:1 on normal text, 3:1 on large text and on UI components/interactive controls. **Decorative / disabled states are allowed exceptions but must be explicitly documented** in the audit (not silently skipped). Not a blanket "zero-violation-no-exceptions" gate.
- **D-03:** QUAL-01 responsive is **audit-driven**: walk every route at mobile / tablet / desktop widths, fix any horizontal overflow or clipped/cut-off content where found (card widths, cinematic title bands, /work chip row wrap/scroll, watch metadata, mobile menu). **No wholesale layout redesign** — existing Tailwind responsive classes stay unless they demonstrably break.

**Carousel & keyboard navigation**
- **D-04:** **Keep the current plain-tabbing model** — each carousel card stays a natural Tab stop (already WCAG-conformant). **Do NOT introduce roving-tabindex / arrow-key card traversal**. Verify focus order and visible focus across all 8 rows and every route instead.
- **D-05:** Add **one global "Skip to main content" link** at the top of the layout that jumps past the nav to the main content. **No per-section / "skip the carousels" affordance** — a single skip link is sufficient for AA.
- **D-06:** The /work chip filter row and the restyled About/Press/Contact pages (deferred from Phase 3) get the **same keyboard + focus + contrast pass** as everything else — chips must be reachable, operable, and show visible focus; the chip row must remain usable (wrap or horizontally scroll) on narrow screens without overflow.

**Contrast remediation**
- **D-07:** **Full muted-text sweep, not a one-line fix.** Audit every `text-neutral-400 / -500 / -600` (and similar low-contrast) text usage across all routes/components. Standardize the failing "muted/secondary text" role to a **single AA-safe value via a semantic token** (e.g. a `--color-muted` ≈ `neutral-400`-class lightness that clears 4.5:1 on `neutral-950`) and apply it everywhere muted text appears. This subsumes the Phase 2 flagged item (`VideoCard.svelte:66` uploader meta `neutral-500` ~3.1:1).
- **D-08:** **Slight visual changes to hit AA are acceptable.** Muted greys may get visibly lighter; low-contrast disabled/decorative states may shift to pass. The cinematic dark aesthetic is preserved, but exact grey values are allowed to change to meet contrast.

**Watch-page embed / LCP (QUAL-03)**
- **D-09:** **Keep the direct lazy iframe** on `/watch/[id]` — do **NOT** add a click-to-play facade (upholds Phase 3 D-33). Verify `loading="lazy"` stays intact.
- **D-10:** **Add resource hints** (`preconnect` / `dns-prefetch`) to the player origins — `player.vimeo.com` and `www.youtube.com` (+ their asset CDNs as needed) — on the watch page head so the lazy iframe establishes its connection faster once playback begins.

### Claude's Discretion
- Exact vitest-axe wiring (which routes get axe asserts, shared test helper vs per-file) and the precise structure/format of the manual audit checklist artifact.
- The exact OKLCH/lightness value and naming of the `--color-muted` token, and whether to also formalize a `--color-muted-strong` for body vs meta — as long as muted text clears 4.5:1.
- Skip-link implementation details (visually-hidden-until-focus styling, the `#main` target id, where it mounts in `+layout.svelte`).
- Which exact CDN/asset hostnames to preconnect beyond the two player origins.
- Any specific overflow fixes discovered during the responsive walk (card width tweaks, chip-row wrap vs scroll on mobile, title-band padding at small widths).
- Whether to extend `prefers-reduced-motion` coverage to any newly-touched animated surfaces found during the audit.

### Deferred Ideas (OUT OF SCOPE)
- **Playwright / axe-core E2E + Lighthouse CI performance budgets** — not this phase.
- **Click-to-play iframe facade on /watch** — rejected for v1 (D-09 / Phase 3 D-33).
- **Roving-tabindex / arrow-key carousel traversal** — deliberately out (D-04).
- **Hover-preview autoplay** (HOME-V2-01) and other v2 items remain v2.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description (from REQUIREMENTS.md) | Research Support |
|----|-----------------------------------|------------------|
| QUAL-01 | Responsive layouts (mobile → desktop) for the home carousels and all pages | Responsive-width walk methodology (§Validation Architecture); known overflow risk inventory (§Common Pitfalls — overflow-x-auto + arbitrary scroll-padding); jsdom cannot validate reflow → manual checklist |
| QUAL-02 | Carousels are keyboard-navigable and the UI meets AA color contrast | Two-mechanism split: structural a11y via vitest-axe (`toHaveNoViolations` on rendered output) + keyboard/focus assertions jsdom CAN do; **contrast via computed OKLCH→WCAG ratio table + `--color-muted` token** (axe `color-contrast` does NOT run in jsdom); skip link (D-05) pattern; reuse existing focus-ring string |
| QUAL-03 | Video embeds lazy-load and do not block carousel scroll or harm LCP | `loading="lazy"` verify (already present, watch/[id]/+page.svelte:80); carousels render zero iframes (verified) — LCP on home already protected; preconnect/dns-prefetch hint pattern for the two confirmed embed hosts; jsdom cannot measure LCP → manual/deferred |
</phase_requirements>

## Standard Stack

### Core (to add)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `vitest-axe` | `1.0.0-pre.5` | `axe()` runner + `toHaveNoViolations()` matcher for Vitest | The Vitest-native port of jest-axe by the same maintainer pattern; bundles axe-core, declares peer `vitest >=1` (compatible with installed 4.1.5). The `latest` tag (0.1.0) is stale; the `pre` tag is current and ships axe-core 4.10.x |
| `axe-core` | `^4.10.2` (transitive via vitest-axe) | The accessibility rule engine | The de-facto industry a11y engine (Deque). Already pulled in transitively — **do not add a second top-level pin** unless a direct import is needed |

**Do NOT add:** `jest-axe` (jest-coupled matchers; vitest-axe is the right adapter), `@testing-library/svelte` (NOT currently a dependency — the harness mounts via raw `mount`/`unmount` from `'svelte'`, see CarouselRow.test.ts; introducing testing-library now is scope creep and unnecessary — axe accepts a DOM node or HTML string directly), `@testing-library/jest-dom` (vitest-axe ships its own matcher; no jest-dom needed for the contrast/a11y asserts).

### Supporting (already present — verified in package.json)
| Library | Version | Purpose | Notes |
|---------|---------|---------|-------|
| `vitest` | `4.1.5` | Test runner | Two-project split (`data`=node, `ui`=jsdom) inline in `vite.config.ts` `test.projects` |
| `jsdom` | `29.1.1` | DOM for `ui` project | **No layout engine** — the source of the axe contrast limitation below |
| `svelte` | `5.55.5` | `mount`/`unmount` test idiom | Tests mount into a `document.body`-attached host div; axe runs against that node |
| `tailwindcss` | `4.3.0` | `@theme` token → utility generation | `--color-muted` drops into existing `@theme` block, auto-generates `text-muted` |

**Installation:**
```bash
pnpm add -D vitest-axe@1.0.0-pre.5
```
(pnpm ONLY — frozen lockfile + engine-strict per Phase 1; never `npm install`.)

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `vitest-axe@1.0.0-pre.5` (pre tag) | `vitest-axe@0.1.0` (latest tag) | 0.1.0 is old, predates Vitest 4, bundles an older axe-core. The `pre` release is the maintained line. Pin the exact `pre.5` to keep the frozen-lockfile contract deterministic |
| vitest-axe | jest-axe adapted with `expect.extend(toHaveNoViolations)` | jest-axe's matcher works but its serializer/format is jest-flavored; vitest-axe ships `vitest-axe/extend-expect` and a `@vitest/pretty-format` serializer that integrates cleanly. No reason to adapt jest-axe |
| `--color-muted` semantic token | bump `text-neutral-500` → `text-neutral-400` inline everywhere | The inline bump is what the Phase 2 review suggested, but D-07 explicitly wants a *single semantic token* so muted text reads as one consistent tone and future changes are one-line. Token is the locked path |

**Version verification (run before writing tasks):**
```bash
npm view vitest-axe version dist-tags   # confirm pre.5 still current
npm view axe-core version               # confirm 4.x
```
Verified 2026-06-14: vitest-axe latest=0.1.0, pre=1.0.0-pre.5 (deps axe-core ^4.10.2, peer vitest >=1); axe-core latest=4.12.1.

## Architecture Patterns

### Project Structure (no new dirs — additive only)
```
src/
├── app.css                       # ADD --color-muted (+ optional --color-muted-strong) to @theme
├── routes/
│   ├── +layout.svelte            # ADD skip link + <main id="main"> landmark wrapping {@render children()}
│   └── watch/[id]/+page.svelte   # ADD preconnect/dns-prefetch <link>s to <svelte:head>; verify loading="lazy"
├── lib/components/
│   ├── VideoCard.svelte          # text-neutral-500 → text-muted (line 66)
│   ├── CarouselRow.svelte        # [scroll-padding-inline:1rem] → scroll-px-4 (line 150)
│   └── *.svelte                  # muted-text sweep wherever neutral-400/500/600 is body/meta text
└── (every touched component gets a paired *.test.ts update: axe assert + structural assert)
vitest-setup-ui.ts                # ADD import 'vitest-axe/extend-expect' (already the ui-project setupFile)
```

### Pattern 1: Wire vitest-axe through the EXISTING setup file
**What:** The `ui` Vitest project already loads `./vitest-setup-ui.ts` (`vite.config.ts:109`). Register the matcher there once — every component/route test in the `ui` project inherits it.
**When to use:** Always — single registration point, no per-file `expect.extend`.
**Example:**
```typescript
// vitest-setup-ui.ts — append to the existing file (keeps the IntersectionObserver stub)
import 'vitest-axe/extend-expect';
```
TypeScript: because the `ui` project's tsconfig already includes the setup file, the `Assertion` augmentation comes along; if `svelte-check`/`tsc` complains about `toHaveNoViolations`, add the module augmentation block from vitest-axe docs to the setup file.

### Pattern 2: Assert axe on a mounted Svelte 5 component (matches existing mount idiom)
**What:** Mount with raw `mount()` into a body-attached host (the harness's existing pattern in CarouselRow.test.ts / page.test.ts), then run `axe()` on the host node.
**When to use:** Structural a11y assertion on any rendered component/route.
**Example:**
```typescript
// Source: existing CarouselRow.test.ts mount idiom + vitest-axe/extend-expect
import { mount, unmount } from 'svelte';
import { axe } from 'vitest-axe';
import CarouselRow from './CarouselRow.svelte';

it('has no axe-detectable a11y violations (structural)', async () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const component = mount(CarouselRow, { target: host, props: { category, videos } });

  // jsdom can't run color-contrast/layout rules — they return "incomplete",
  // not "violation", so toHaveNoViolations stays meaningful for structure.
  const results = await axe(host);
  expect(results).toHaveNoViolations();

  unmount(component);
  host.remove();
});
```

### Pattern 3: Optionally scope axe rules explicitly (defensive, documents intent)
**What:** axe accepts options; you can disable layout-dependent rules explicitly so the assertion's intent is self-documenting rather than relying on jsdom silently dropping them.
**When to use:** Optional — only if you want the test to *declare* that contrast is validated elsewhere.
**Example:**
```typescript
const results = await axe(host, {
  rules: { 'color-contrast': { enabled: false } }, // contrast proven in the manual table, not jsdom
});
expect(results).toHaveNoViolations();
```

### Pattern 4: Skip link + landmark (visually-hidden-until-focus, Tailwind v4)
**What:** A `<a href="#main">` as the first focusable element, hidden off-screen until focused, jumping to a `<main id="main">` landmark.
**When to use:** Once, in `+layout.svelte` (D-05). Note `+layout.svelte` currently has NO `<main>` wrapper around `{@render children()}` — this phase must add it.
**Example:**
```svelte
<!-- +layout.svelte — skip link is the FIRST child, before <TopNav /> -->
<a
  href="#main"
  class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50
         focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:text-neutral-950
         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white
         focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
>
  Skip to main content
</a>

<TopNav />
<main id="main">
  {@render children()}
</main>
<Footer />
```
- Tailwind v4 ships `sr-only` and `not-sr-only` utilities (the `focus:not-sr-only` toggle is the canonical visually-hidden-until-focus pattern).
- `<main id="main">` also adds the `main` landmark axe checks for (region/landmark rules), a free a11y win.
- Prerender-safe: pure markup, no `window`/`document` — fine under adapter-static.

### Pattern 5: Resource hints for the lazy embed (D-10)
**What:** `preconnect` (opens TCP+TLS early) + `dns-prefetch` (DNS-only fallback for browsers ignoring preconnect) for the two confirmed embed origins.
**When to use:** In `watch/[id]/+page.svelte` `<svelte:head>` (D-10). Confirmed embed hosts from `videos.json`: **only** `player.vimeo.com` and `www.youtube.com`.
**Example:**
```svelte
<svelte:head>
  <!-- D-10: warm the player connection before the lazy iframe requests it -->
  <link rel="preconnect" href="https://player.vimeo.com" crossorigin />
  <link rel="dns-prefetch" href="https://player.vimeo.com" />
  <link rel="preconnect" href="https://www.youtube.com" crossorigin />
  <link rel="dns-prefetch" href="https://www.youtube.com" />
  <!-- optional asset CDNs (only if a perf check shows they help):
       https://i.vimeocdn.com, https://f.vimeocdn.com, https://i.ytimg.com -->
</svelte:head>
```
- `crossorigin` is required on `preconnect` to a different origin that will serve credentialed/font/script subresources — without it the browser opens a *second* connection and the hint is wasted.
- Absolute external origins are NOT affected by SvelteKit `base` (D-10/CONTEXT confirms) — do not prefix with `base`.
- Discretion (CONTEXT): you MAY scope these per-video (only emit the Vimeo hint for a Vimeo embed) by checking `video.embed`'s host, but emitting both static pairs is simpler, prerender-safe, and the cost of an unused preconnect is negligible. Recommend the static both-pairs form unless a task explicitly wants per-source scoping.

### Anti-Patterns to Avoid
- **Treating `toHaveNoViolations()` as proof of contrast** — it is NOT under jsdom; color-contrast never fires. Document contrast separately (table).
- **Introducing roving-tabindex** — explicitly forbidden (D-04); the native anchor tab order is already conformant.
- **Adding `@testing-library/svelte`** — not in deps; the harness uses raw `mount`. axe takes a node directly. Don't expand the toolchain.
- **A second focus-ring style** — reuse the exact existing string: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950`.
- **`window`/`document` at module scope** — breaks prerender (adapter-static). All DOM stays in `$effect`/handlers (existing CarouselRow contract).
- **Arbitrary Tailwind values when a scale utility exists** — replace `[scroll-padding-inline:1rem]` with `scroll-px-4` (CategoryChips.svelte:41 already uses `scroll-px-4` — copy that).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Automated a11y rule checking | A custom DOM-walking ARIA/role validator | `vitest-axe` → axe-core | axe-core encodes hundreds of WCAG rules with edge cases (implicit roles, name computation, nested landmarks) you will get wrong |
| Visually-hidden skip link | A bespoke `position:absolute; left:-9999px` CSS block | Tailwind `sr-only` / `focus:not-sr-only` | Tailwind's `sr-only` is the audited, screen-reader-correct clip pattern; hand-rolled off-screen tricks often leak to AT or break focus scroll |
| Contrast ratio computation | Eyeballing greys / random hex | A computed OKLCH→sRGB→relative-luminance table (see below) | WCAG ratio is `(L1+0.05)/(L2+0.05)` on *linearized* sRGB luminance — not a lightness subtraction. Compute it, don't guess |
| Connection warm-up for embeds | A custom prefetch script / fetch ping | `<link rel="preconnect">` + `dns-prefetch` | Native resource hints are the spec'd, zero-JS, prerender-safe mechanism |

**Key insight:** Every "problem" in this phase has a standard, declarative solution (axe rules, `sr-only`, resource-hint links, a CSS token). The phase's risk is not building things — it's *mis-verifying* them (treating jsdom axe as a contrast gate). Spend the rigor on the validation split, not on custom tooling.

## Contrast Math (D-02 / D-07 / D-08)

**Canvas:** `bg-neutral-950` = `oklch(0.16 0 0)` (per UI-SPEC). Tailwind v4's `neutral-950` ≈ sRGB `#0a0a0a`, relative luminance L ≈ 0.0085.

**WCAG contrast ratio:** `(L_lighter + 0.05) / (L_darker + 0.05)`, where L is sRGB relative luminance (linearized channels, Rec. 709 weights). It is NOT an OKLCH-lightness difference.

**The failing token — confirmed:**
- `text-neutral-500` ≈ `#737373`, L ≈ 0.183 → ratio vs neutral-950 ≈ **(0.183+0.05)/(0.0085+0.05) ≈ 3.97:1** (UI-REVIEW estimated ~3.1; either way it is **below 4.5:1** for normal text → FAILS AA). This is `VideoCard.svelte:66` uploader meta.
- `text-neutral-400` ≈ `#a3a3a3`, L ≈ 0.357 → ratio ≈ **(0.357+0.05)/0.0585 ≈ 6.95:1** → PASSES 4.5:1 comfortably. This is what the watch page already uses (`+page.svelte:92,100`) and is AA-safe.

**Recommended `--color-muted` candidate:**
- Target a tone at neutral-400-class lightness so muted text reads as one consistent secondary tone and clears 4.5:1 with margin.
- **`--color-muted: oklch(0.72 0 0)`** → ≈ sRGB `#a9a9a9`, L ≈ 0.38 → ratio vs neutral-950 ≈ **~7.2:1** (HIGH margin over 4.5:1). Neutral hue/chroma 0 keeps it a true grey, preserving the cinematic monochrome aesthetic (D-08 allows the slight lightening).
- Conservative fallback if `0.72` reads too light against the dark canvas: **`oklch(0.68 0 0)`** ≈ `#9c9c9c`, ratio ≈ **~6.1:1** — still clears 4.5:1.
- **Verify the chosen value during execution** by computing the actual ratio (axe can't), e.g. with a one-off node script using the standard relative-luminance formula, and record the number in the contrast table.

**Optional `--color-muted-strong` (Claude's discretion):** body copy currently uses `text-neutral-300` (`#d4d4d4`, ~12:1 — already strong AA). Only formalize a second token if the sweep finds a distinct "between meta and body" role; otherwise a single `--color-muted` is sufficient and simpler.

**Tailwind v4 mechanism:** adding `--color-muted` to the `@theme` block auto-generates `text-muted`/`bg-muted`/`border-muted` — same mechanism as the 8 `--color-cat-*` tokens. Then replace `text-neutral-500`/`-600` muted-text instances with `text-muted` site-wide.

**Documented exceptions (D-02):** disabled arrow buttons use `disabled:opacity-40` (CarouselRow) — disabled controls are a WCAG-exempt state; record this as an allowed exception in the audit, do NOT "fix" it. Edge-fade gradients and chevron glyphs are `aria-hidden` decorative — exempt.

## Common Pitfalls

### Pitfall 1: jsdom silently drops the contrast rule → false sense of coverage
**What goes wrong:** A test `expect(await axe(host)).toHaveNoViolations()` passes green even though `text-neutral-500` fails AA, because axe returns `color-contrast` as `incomplete` (cannot compute without layout/ranges), never as `violation`.
**Why it happens:** jsdom does not implement `document.createRange()` layout, which axe's contrast check requires (dequelabs/axe-core #595).
**How to avoid:** Treat contrast as a *separate* verification track — a computed ratio table + the `--color-muted` token fix. Optionally `rules: { 'color-contrast': { enabled: false } }` to make the intent explicit.
**Warning signs:** A PR claiming "axe green = AA contrast proven." It does not.

### Pitfall 2: jsdom has no layout → reflow/overflow cannot be auto-tested
**What goes wrong:** `scrollWidth`/`clientWidth`/`offsetWidth` are all `0` in jsdom (CarouselRow.test.ts header documents this). You cannot assert "no horizontal overflow at 375px" in a unit test.
**Why it happens:** jsdom is a DOM, not a layout/render engine.
**How to avoid:** QUAL-01 reflow is a **manual responsive-width walk** (documented checklist), asserting structural responsive *classes* (`w-[70vw] sm:w-64`, `grid-cols-2 sm:grid-cols-3`, `flex-wrap`/`overflow-x-auto`) in jsdom as a proxy, with real reflow proven manually in a browser at 375/768/1280.
**Warning signs:** A task trying to assert pixel widths or `getBoundingClientRect` values in vitest.

### Pitfall 3: `preconnect` without `crossorigin` opens a wasted second connection
**What goes wrong:** Browser preconnects anonymously, then re-connects with credentials for the actual iframe subresources — the hint did nothing.
**How to avoid:** Always pair `preconnect` with `crossorigin` for these third-party player origins; include a `dns-prefetch` fallback.
**Warning signs:** Network panel shows two connections to the same origin.

### Pitfall 4: Skip link target missing — there is currently no `<main>`
**What goes wrong:** `<a href="#main">` jumps nowhere because `+layout.svelte` renders `{@render children()}` with no landmark wrapper.
**How to avoid:** Add `<main id="main">` around `{@render children()}` as part of D-05. This also satisfies axe's landmark/region rules.
**Warning signs:** Skip link focuses but page doesn't scroll; axe `region` rule incomplete.

### Pitfall 5: TS doesn't see `toHaveNoViolations` → `svelte-check`/`pnpm check` fails CI
**What goes wrong:** The matcher exists at runtime but `Assertion` isn't augmented, so `pnpm check` (svelte-check) reports a type error even though tests pass.
**How to avoid:** Use the `vitest-axe/extend-expect` import in the setup file (pulls types) and, if needed, add the `declare module 'vitest'` augmentation. Run `pnpm check` as part of verification, not just `pnpm test`.
**Warning signs:** Green tests, red `pnpm check`.

### Pitfall 6: Mounting components that observe scroll/IO without the stub
**What goes wrong:** Components attaching `IntersectionObserver` (TopNav) crash on mount in jsdom.
**Why it happens:** jsdom ships no `IntersectionObserver`.
**How to avoid:** Already handled — `vitest-setup-ui.ts` stubs it globally. New axe tests that mount TopNav inherit the stub. Do not re-stub per file.

## Code Examples

### Append matcher registration (existing setup file)
```typescript
// vitest-setup-ui.ts (append; existing IntersectionObserver stub stays above)
// Source: vitest-axe README — https://github.com/chaance/vitest-axe
import 'vitest-axe/extend-expect';
```

### Route-level axe assertion (matches page.test.ts mount idiom)
```typescript
// Source: existing src/routes/page.test.ts mount + vitest-axe
import { mount, unmount } from 'svelte';
import { axe } from 'vitest-axe';
import Page from './+page.svelte';

it('home route: no structural a11y violations', async () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const c = mount(Page, { target: host, props: { data } });
  expect(await axe(host)).toHaveNoViolations();
  unmount(c);
  host.remove();
});
```

### scroll-padding fix (CarouselRow.svelte:150)
```diff
- class="flex gap-2 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-none [scroll-padding-inline:1rem] motion-reduce:scroll-auto"
+ class="flex gap-2 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-none scroll-px-4 motion-reduce:scroll-auto"
```
(`scroll-px-4` = `scroll-padding-inline: 1rem`; matches the container's mobile `px-4` gutter and CategoryChips' existing `scroll-px-4`.)

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `jest-axe` + `expect.extend(toHaveNoViolations)` | `vitest-axe` + `vitest-axe/extend-expect` | vitest-axe pre-1.0 line (2024–2025) | Native Vitest serializer/types; no jest coupling |
| Manual `.sr-only{position:absolute;clip:...}` | Tailwind `sr-only` / `focus:not-sr-only` utilities | Tailwind v3+ (v4 retains) | One-class skip-link pattern, audited |
| `loading="lazy"` only | lazy + `preconnect`/`dns-prefetch` hints | Long-standing best practice | Cuts connection-setup latency on first play without changing embed behavior |

**Deprecated/outdated:**
- `vitest-axe@0.1.0` (the `latest` tag): predates Vitest 4 — use the `pre` line.
- `z.formatError` (unrelated, but project already migrated to `z.prettifyError` — no action).

## Open Questions

1. **Exact `--color-muted` lightness (`0.72` vs `0.68`)**
   - What we know: both clear 4.5:1 by a wide margin on neutral-950; `0.72` ≈ neutral-400 tone.
   - What's unclear: subjective "how light is too light" against the cinematic dark canvas (D-08 permits lightening).
   - Recommendation: start at `oklch(0.72 0 0)`, compute and record the exact ratio, eyeball in dev; drop to `0.68` only if it visually overpowers. Either passes — this is a discretion knob, not a blocker.

2. **Whether to add a second `--color-muted-strong` token**
   - What we know: body copy is `text-neutral-300` (already ~12:1, AA-safe).
   - What's unclear: whether the sweep finds enough distinct roles to justify two tokens.
   - Recommendation: default to ONE token; only split if the audit surfaces a clear second role. Avoid premature tokenization.

3. **Per-source vs static preconnect hints**
   - What we know: both forms are prerender-safe and cheap.
   - Recommendation: emit both static pairs (Vimeo + YouTube). Per-video scoping is a micro-optimization not worth the branching.

## Validation Architecture

> nyquist_validation: no `.planning/config.json` present in the working tree at research time → treat as ENABLED (key absent = enabled). This section is included.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.5 (two inline projects: `data`=node, `ui`=jsdom) |
| Config file | `vite.config.ts` (`test.projects`); `ui` setupFile = `./vitest-setup-ui.ts` |
| Quick run command | `pnpm test` (`vitest run --passWithNoTests`) |
| Full suite command | `pnpm test && pnpm check && pnpm build` (tests + types + prerender) |
| New dependency | `pnpm add -D vitest-axe@1.0.0-pre.5` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command / Mechanism | jsdom can prove? |
|--------|----------|-----------|-------------------------------|-------------------|
| QUAL-02 | No structural a11y violations (roles, names, labels, landmarks, list semantics) on each rendered route/component | unit (axe) | `pnpm test` → `axe(host)` `toHaveNoViolations()` in `*.test.ts` | ✅ YES |
| QUAL-02 | Every interactive element is a focusable native control with the shared focus-ring class | unit | `pnpm test` → assert `<a>`/`<button>` presence + focus-ring class string in rendered output | ✅ YES (structure) |
| QUAL-02 | Skip link is first focusable, targets `#main`; `<main id="main">` landmark exists | unit | `pnpm test` → query `a[href="#main"]` is first focusable + `main#main` exists; axe `region` rule | ✅ YES |
| QUAL-02 | Arrow buttons removed from tab order when disabled (`tabindex=-1`, `aria-disabled`) | unit | `pnpm test` → assert attributes at SSR-default at-start state (existing CarouselRow test extends) | ✅ YES |
| QUAL-02 | **AA contrast** (4.5:1 normal / 3:1 large+UI) | **manual table + token** | Computed OKLCH→WCAG ratio table in audit checklist; `--color-muted` token applied; `text-muted` replaces failing greys | ❌ NO — axe `color-contrast` does not run in jsdom (Pitfall 1) |
| QUAL-01 | Responsive structural classes present (`w-[70vw] sm:…`, `grid-cols-2 sm:…`, chip-row `overflow-x-auto`/wrap) | unit | `pnpm test` → assert responsive class strings in rendered markup (proxy) | ✅ class-presence only |
| QUAL-01 | **Real reflow / no horizontal overflow** at 375 / 768 / 1280px | **manual walk** | Documented responsive-width walk per route in audit checklist | ❌ NO — jsdom has no layout (Pitfall 2) |
| QUAL-03 | Watch iframe keeps `loading="lazy"` | unit | `pnpm test` → assert `iframe[loading="lazy"]` (extends existing watch test) | ✅ YES |
| QUAL-03 | Carousel cards render zero iframes | unit | `pnpm test` → assert no `<iframe>` in CarouselRow output (existing assertion) | ✅ YES |
| QUAL-03 | Preconnect/dns-prefetch hints present on watch head | unit | `pnpm test` → assert `link[rel=preconnect][href*="player.vimeo.com"]` etc. (note: `<svelte:head>` content may need a document-head query) | ✅ presence |
| QUAL-03 | **Real LCP unaffected** | **manual / deferred** | Documented note; real measurement deferred (no Lighthouse this phase) | ❌ NO |

### Sampling Rate
- **Per task commit:** `pnpm test` (fast jsdom unit + axe asserts on touched files).
- **Per wave merge:** `pnpm test && pnpm check` (types catch the matcher-augmentation gap, Pitfall 5).
- **Phase gate:** `pnpm test && pnpm check && pnpm build` all green, **plus** the manual audit checklist artifact completed and signed off (contrast table with computed ratios + responsive-width walk + keyboard walk). The manual artifact is a first-class deliverable, not optional.

### Wave 0 Gaps
- [ ] `pnpm add -D vitest-axe@1.0.0-pre.5` — the only new dependency.
- [ ] `vitest-setup-ui.ts` — append `import 'vitest-axe/extend-expect'` (+ optional `declare module 'vitest'` augmentation for `pnpm check`).
- [ ] A manual audit checklist artifact (e.g. `04-A11Y-AUDIT.md`) scaffolded with: per-route contrast table (token + computed ratio), responsive-width walk grid (375/768/1280 × every route), keyboard walk (tab order + visible focus across 8 carousel rows + chips + nav/menu), documented exceptions (disabled/decorative). Format is Claude's discretion (CONTEXT).
- [ ] Author/extend axe + structural assertions in existing `*.test.ts` files for: `page.test.ts` (home), `watch/[id]/page.test.ts`, `work/page.test.ts`, `about|press|contact/page.test.ts`, `CarouselRow.test.ts`, `VideoCard.test.ts`, `CategoryChips.test.ts`, `TopNav.test.ts`, `Footer.test.ts`, and a new layout/skip-link assertion. (Per Phase 2/3 test-alongside precedent.)

## Sources

### Primary (HIGH confidence)
- Direct codebase inspection: `package.json`, `vite.config.ts`, `vitest-setup-ui.ts`, `src/app.css`, `src/routes/+layout.svelte`, `src/routes/watch/[id]/+page.svelte`, `src/lib/components/{VideoCard,CarouselRow,CategoryChips}.svelte`, `src/routes/page.test.ts`, `src/lib/components/CarouselRow.test.ts`, `src/routes/watch/[id]/page.test.ts`, `src/lib/data/videos.json` (embed hosts) — current working tree, 2026-06-14.
- npm registry (`npm view`): vitest-axe versions/dist-tags (latest 0.1.0, pre 1.0.0-pre.5), axe-core 4.12.1, jest-axe 10.0.0, @testing-library/svelte 5.3.1 — verified 2026-06-14.
- vitest-axe `package.json` (raw GitHub): peer `vitest >=1`, deps `axe-core ^4.10.2`, `@vitest/pretty-format` — confirms Vitest 4 compatibility.

### Secondary (MEDIUM confidence)
- vitest-axe README (github.com/chaance/vitest-axe): `extend-expect` / `matchers` import paths, `axe()` usage, TS augmentation.
- dequelabs/axe-core issue #595 ("color-contrast check doesn't work in JSDOM") + jest-axe README — confirms color-contrast is disabled/unsupported under jsdom; depends on `document.createRange()`.

### Tertiary (LOW confidence — flagged)
- Exact sRGB hex/luminance for Tailwind `neutral-*` and the OKLCH→sRGB conversions are computed estimates; the *direction* (500 fails, 400/`0.72`-grey pass) is HIGH confidence, but the precise ratio must be recomputed and recorded during execution (don't ship the estimate as the audited number).

## Metadata

**Confidence breakdown:**
- Standard stack (vitest-axe wiring): HIGH — versions verified, peer-compat confirmed, setup file already in place.
- Contrast approach: HIGH on method/direction, MEDIUM on exact token value — recompute the chosen ratio in execution.
- jsdom limitation (the central finding): HIGH — confirmed against axe-core issue tracker + jest-axe behavior + the harness's own documented jsdom notes.
- Skip link / preconnect patterns: HIGH — standard declarative patterns, prerender-safe, embed hosts confirmed from data.
- Responsive validation: HIGH that it must be manual (jsdom has no layout).

**Research date:** 2026-06-14
**Valid until:** ~2026-07-14 (stable stack; re-verify vitest-axe `pre` tag before install in case a stable 1.0 ships)
