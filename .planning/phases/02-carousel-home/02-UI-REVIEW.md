# Phase 02 — UI Review

**Audited:** 2026-06-14
**Baseline:** 02-UI-SPEC.md (approved design contract)
**Screenshots:** Not captured — no dev server detected on ports 3000, 5173, or 8080. Audit is code-only.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | All spec-declared strings match exactly; no generic fallbacks |
| 2. Visuals | 3/4 | Strong hierarchy and focal point; `text-neutral-500` uploader meta at contrast risk on dark canvas |
| 3. Color | 4/4 | Accent confined to row headings and CategoryTag only; all 8 tokens present; zero hardcoded hex |
| 4. Typography | 4/4 | Exactly 4 sizes (xs/sm/base/xl) plus display (6xl/8xl/9xl) within spec; exactly 2 weights |
| 5. Spacing | 3/4 | Scale matches spec almost perfectly; `[scroll-padding-inline:1rem]` is an arbitrary value not on the declared 4px scale |
| 6. Experience Design | 3/4 | Blur-up loading, error page, prefers-reduced-motion all present; no visible empty-track guard for edge case; `text-neutral-500` uploader meta is a flagged Phase 4 item per spec |

**Overall: 21/24**

---

## Top 3 Priority Fixes

1. **`text-neutral-500` uploader meta contrast** — Users reading the uploader credit below each card title on the dark `neutral-950` canvas may fail AA at smaller sizes. The spec flags this as Phase 4 work but names `neutral-400` as the fix. Bump `text-neutral-500` to `text-neutral-400` in `src/lib/components/VideoCard.svelte:66` before Phase 4 closes the QUAL-02 gate, or it will block the contrast audit.

2. **`[scroll-padding-inline:1rem]` is an arbitrary spacing value** — The declared spacing scale uses Tailwind multiples of 4 (gap-1/2/4/6/8). The track's `[scroll-padding-inline:1rem]` is equivalent to 16px (md / gap-4) but expressed as an arbitrary value, which bypasses the token system. Replace with `scroll-pl-4 scroll-pr-4` (Tailwind v4 logical-property utility) or move the value into the `@theme` block. File: `src/lib/components/CarouselRow.svelte:150`.

3. **No SSR-rendered empty-row fallback message for a fully empty catalog** — The spec explicitly states "the build is the right place to fail," but the home page renders a bare `<div class="mx-auto max-w-7xl …">` with no content if `data.rows` is empty at runtime (SSR/ISR cache edge case or test harness). The `+page.ts` loader guards at the row level (empty rows dropped), but `+page.svelte` has no `{#if data.rows.length === 0}` branch. This is low-probability on a build-time catalog but worth a one-line guard to prevent a visually broken blank page in any edge scenario.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)

All spec-declared strings are implemented verbatim with no gaps:

- **Hero CTA:** `▷ PLAY REEL` — matches spec exactly (`src/lib/components/HeroPoster.svelte:66`).
- **Hero name:** `Michelle Ngo` — matches spec (`HeroPoster.svelte:56`).
- **Hero tagline:** `Filmmaker & Producer` (rendered via `&amp;`) — matches spec (`HeroPoster.svelte:59`).
- **Row headings:** Injected directly as `{category}` from the data layer — exact category taxonomy names, not abbreviated or recased (`CarouselRow.svelte:78`).
- **Arrow aria-labels:** `Scroll ${category} left` / `Scroll ${category} right` — matches spec pattern ("Scroll {Category} left/right") exactly (`CarouselRow.svelte:86,108`).
- **Empty row copy:** Correct — no message rendered; empty categories produce no row at all (enforced in `+page.ts:48`).
- **Error state:** No runtime copy needed — build-time static data means no async failure surface. The `+error.svelte` page handles 404s with non-generic copy ("That page doesn't exist (yet).").

No generic labels ("Submit", "Click Here", "No data", "Try again") detected in any Phase 2 component.

---

### Pillar 2: Visuals (3/4)

**Strengths:**
- Clear focal point: HeroPoster with display-scale name (`text-6xl md:text-8xl lg:text-9xl`) over a full-bleed poster image establishes immediate identity.
- Visual hierarchy is well-structured: H1 (hero name) → H2 (category rows, accent-tinted) → H3 (card titles, medium weight) → meta (label, xs).
- Arrow buttons use inline SVG chevrons with `aria-hidden="true"` on the glyph and accessible name on the `<button>` — correct pattern.
- Edge fade gradients (`from-neutral-950 to-transparent`, `aria-hidden="true"`) signal overflow without color noise.
- HeroPoster height cap (`min-h-[60vh] md:min-h-[70vh]`) lets the first carousel row peek above the fold per UI-01 contract.
- Scroll cue `⌄` is `aria-hidden`, bottom-center, appropriate visual affordance.

**Issues:**
- **Uploader meta `text-neutral-500` on `neutral-950` canvas** (`VideoCard.svelte:66`): OKLCH `0.55 0 0` on OKLCH `0.16 0 0` is approximately 3.1:1 contrast ratio — below the 4.5:1 AA threshold for normal text. The spec acknowledges this in the Accessibility Contract ("Uploader meta `text-neutral-500` is decorative-secondary but must still clear 4.5:1 on `neutral-950` — verify in Phase 4; bump to `neutral-400` if it fails"). This is correctly deferred to Phase 4 but is a visual deficiency in the current render. The spec anticipates the fix.
- No visual loading skeleton for the carousel rows themselves (the `bg-neutral-900` well in VideoCard provides per-image blur-up, but there is no row-level shimmer). This is acceptable given the spec does not require a skeleton and data is build-time; flagged as minor.

---

### Pillar 3: Color (4/4)

**Dominant (60%) — `bg-neutral-950`:** Correctly the page canvas in `+page.svelte` and `HeroPoster.svelte`. No violations found.

**Secondary (30%) — `bg-neutral-900`:** Used correctly on card thumbnail wells (`VideoCard.svelte:51`) and arrow button surfaces (`CarouselRow.svelte:85,107` via `bg-neutral-900/80`).

**Accent (10%) — `text-cat-*` tokens:** Usage confined to exactly two specified elements:
1. Row section heading `<h2>` via `categoryAccent(category)` in `CarouselRow.svelte:76`.
2. `CategoryTag` span/anchor inside each card via `categoryAccent(category)` in `CategoryTag.svelte:31,38`.

Accent is NOT applied to: card borders, hover backgrounds, edge-fade gradients (correctly `neutral`), the hero CTA (correctly white outline), or body text. Contract honored.

**`categoryAccent.ts`** has all 8 category→class bindings spelled out as string literals — correct Tailwind v4 static-scan pattern (Pitfall 7 avoided).

**Hardcoded colors:** None found. Zero `#rrggbb`, `rgb()`, or inline `oklch()` values in production component files. All color references go through Tailwind utilities.

**Color tokens verified in `app.css`:** All 8 `--color-cat-*` values present and matching spec table exactly (oklch values, hues).

**`text-cat-branded` token:** Spec lists `oklch(0.72 0.18 180)`. `app.css:34` has `oklch(0.72 0.18 180)`. Match confirmed.

---

### Pillar 4: Typography (4/4)

**Sizes in use across Phase 2 components:**

| Class | Spec Role | Used In |
|-------|-----------|---------|
| `text-xs` | Label | CategoryTag, VideoCard uploader |
| `text-sm` / `md:text-base` | Body/Card title | VideoCard title, HeroPoster tagline |
| `text-xl md:text-2xl` | Heading | CarouselRow `<h2>` |
| `text-6xl md:text-8xl lg:text-9xl` | Display | HeroPoster `<h1>` |

Total distinct size steps within components: 4 (xs, sm/base, xl/2xl, 6xl/8xl/9xl). The spec declares exactly 4 roles with these sizes. No violations.

**Weights in use:** `font-medium` (500) and `font-bold` (700) only. Matches the "exactly two" weights contract. No `font-semibold`, `font-light`, or `font-extrabold` found.

**Row heading treatment:** `text-xl md:text-2xl font-bold leading-tight` with `categoryAccent(category)` class — matches spec's "Heading" role exactly (`CarouselRow.svelte:76-78`).

**Heading semantics:** h1 (hero name) → h2 (row category) → h3 (card title) — correct semantic cascade.

---

### Pillar 5: Spacing (3/4)

**Standard scale compliance** — mapping detected classes to spec:

| Detected | Spec Token | Match |
|----------|-----------|-------|
| `gap-2` / `sm:gap-4` (inter-card) | sm=8px / md=16px | Match |
| `mb-8 md:mb-12` (row gap) | xl=32px / 2xl=48px | Match |
| `mt-4 md:mt-6` (heading→track) | md=16px / lg=24px | Match |
| `gap-2` (arrow group) | xs=8px | Match |
| `px-4 sm:px-6 lg:px-8` (container) | md/lg/xl | Match |
| `py-12 md:py-16` (page wrapper) | 2xl=48px / 3xl=64px | Match |
| `w-8 md:w-12` (edge fade width) | Not in spacing scale, visual-only | Acceptable |

**Issues:**
- `[scroll-padding-inline:1rem]` (`CarouselRow.svelte:150`): This arbitrary value equals 16px (md = gap-4) but is expressed outside the token system. Tailwind v4 supports `scroll-px-4` for `scroll-padding-inline: 1rem`. The arbitrary bracket form works but bypasses the design system. Should be `scroll-px-4` to match the container's mobile `px-4` gutter (aligning with spec's "scroll-padding-inline equal to the container side padding" instruction). Score impact: minor.

**Positive note:** No arbitrary `[Npx]` or `[Nrem]` values in layout/gap/margin positions. The `w-[70vw]` card width is spec-declared (UI-10: "Card width `~70vw` mobile / `64–80` desktop") and intentionally a viewport unit, not a spacing scale item. `min-h-[60vh]` / `min-h-[70vh]` on HeroPoster are likewise explicitly spec-declared values (UI-01).

---

### Pillar 6: Experience Design (3/4)

**Loading states:**
- Per-image blur-up: `bg-neutral-900` thumbnail well + `opacity-0 → opacity-100` on `onload` (`VideoCard.svelte:50-58`). Present and correct.
- Hero LCP: `loading="eager"` + `fetchpriority="high"` + `<link rel="preload">` in `<svelte:head>` (`HeroPoster.svelte:32,40`). Excellent.
- First PBS row cards: `eager={i === 0}` in `+page.svelte:35` → CarouselRow passes `eager && idx < 5` to VideoCard — correct above-the-fold LCP optimization (UI-07).

**Error states:**
- `+error.svelte` handles route-level 404s with non-generic copy and a recovery link. Present.
- No runtime async fetch on the home page — data is build-time static. No async error surface exists; error state is correctly N/A per spec.

**Empty states:**
- Per-row: loader filters `row.videos.length > 0` before returning rows — no empty heading rendered (`+page.ts:48`). Correct.
- Whole-page guard: `+page.svelte` renders `{#each data.rows as row, i (row.category)}<CarouselRow .../>` with no `{#if data.rows.length === 0}` branch. For a statically prerendered build-time catalog this is safe, but a defensive guard costs one line and prevents a blank page in edge scenarios (test harness, mock data, future streaming SSR).

**Disabled states:**
- Arrow buttons: `disabled` attribute + `aria-disabled` + `tabindex=-1` at scroll extremes (`CarouselRow.svelte:87-89`, `109-111`). Visually: `disabled:opacity-40 disabled:cursor-default`. Full trio implemented correctly.

**Reduced motion:**
- `prefers-reduced-motion` respected in two ways: `$effect` reads `matchMedia` and sets `reduceMotion` (programmatic `scrollBy` uses `behavior: 'auto'`), and `motion-reduce:scroll-auto` on the track overrides CSS `scroll-smooth` (`CarouselRow.svelte:67,150`). Both paths covered.

**Focus visibility:**
- `focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950` applied to both arrow buttons and VideoCard `<a>`. Consistent token across all interactive elements.

**No keyboard trap:** Tab order moves card→card natively through `<a>` focus; arrow buttons are `<button type="button">` in DOM order. No roving-tabindex (spec: "do not over-engineer").

**Minor gap:** The `$effect` reading `matchMedia` runs once at mount and does not add a `change` event listener. If the user toggles reduce-motion preference after mount, `reduceMotion` state will not update until the next component remount. This is a negligible edge case for a portfolio page; flagged as informational.

---

## Registry Safety

Registry audit: 0 third-party blocks. No `components.json` detected — shadcn not initialized. UI-SPEC.md declares no third-party registries. Registry audit skipped per protocol.

---

## Files Audited

**Phase 2 authored / modified (primary scope):**
- `src/routes/+page.svelte`
- `src/routes/+page.ts`
- `src/lib/components/CarouselRow.svelte`
- `src/lib/components/VideoCard.svelte` (additive `class?` prop)
- `src/lib/components/HeroPoster.svelte` (height cap)

**Supporting / reused components examined:**
- `src/lib/components/CategoryTag.svelte`
- `src/lib/components/categoryAccent.ts`
- `src/app.css`
- `src/routes/+error.svelte`

**Planning artifacts read:**
- `.planning/phases/02-carousel-home/02-UI-SPEC.md`
- `.planning/phases/02-carousel-home/02-01-SUMMARY.md`
- `.planning/phases/02-carousel-home/02-02-SUMMARY.md`
- `.planning/phases/02-carousel-home/02-03-SUMMARY.md`
- `.planning/phases/02-carousel-home/02-04-SUMMARY.md`
