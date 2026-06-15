# Phase 4 — Manual Accessibility & Responsive Audit

> **Scaffold (Plan 04-01).** This is a first-class deliverable. Result cells are intentionally
> left empty (⬜ / pending). Later plans fill it; Plan 04-05 computes the canonical contrast
> ratios and flips `status: scaffolded` → `signed-off`. Do NOT pre-bake estimates as audited
> numbers — the ratio cells stay ⬜ until the node script computes them.

## Binding Two-Mechanism Split

Accessibility for this phase is proven by **two distinct mechanisms**, never conflated:

| Concern                                  | Proven by                                                                 | NOT proven by              |
| ---------------------------------------- | ------------------------------------------------------------------------- | -------------------------- |
| **Structure** (roles, names, labels, landmarks, list semantics) | `vitest-axe` `toHaveNoViolations()` in ui-project tests                    | manual eyeballing          |
| **Contrast** (QUAL-02 / D-02 / D-07)     | the computed **Contrast Ratio Table** below + the `--color-muted` token   | axe (`color-contrast` returns `incomplete` under jsdom — RESEARCH Pitfall 1) |
| **Reflow / overflow / LCP**              | the manual **Responsive Width Walk** below                                | axe                        |
| **Keyboard operability**                 | the manual **Keyboard Walk** below (visible focus, tab order)             | axe alone                  |

**axe proves STRUCTURE only.** It cannot and does not prove contrast under jsdom.

---

## Contrast Ratio Table

Compute each ratio with the canonical node script (Plan 04-05) and record it in the
"Computed WCAG ratio" cell. Threshold: 4.5:1 for normal text, 3:1 for large text (≥18.66px
or ≥14px bold) and UI components / graphical objects.

Ratios below are COMPUTED by `scripts/contrast-ratio.mjs` (OKLCH → OKLab → linear-sRGB
→ Rec.709 relative luminance → WCAG `(L1+0.05)/(L2+0.05)`), run 2026-06-15 against the
canvas `bg-neutral-950 = oklch(0.16 0 0)` (relative luminance 0.0041). These are the
canonical audited numbers — NOT the planning-doc estimates.

| Element                                   | Color token                | Background     | Computed WCAG ratio | Threshold (4.5:1 normal / 3:1 large+UI) | PASS / FAIL / EXCEPTION |
| ----------------------------------------- | -------------------------- | -------------- | ------------------- | --------------------------------------- | ----------------------- |
| Muted meta / secondary text               | `--color-muted` (oklch 0.72 0 0) | `bg-neutral-950` | **7.82:1**          | 4.5:1                                   | ✅ PASS                  |
| Watch-page meta text                      | `text-neutral-400` (oklch 0.708 0 0) | `bg-neutral-950` | **7.48:1**          | 4.5:1                                   | ✅ PASS                  |
| Body copy                                 | `text-neutral-300` (oklch 0.872 0 0) | `bg-neutral-950` | **13.18:1**         | 4.5:1                                   | ✅ PASS                  |
| Category accent — PBS                      | `--color-cat-pbs` (oklch 0.72 0.21 25) | `bg-neutral-950` | **6.56:1**          | 3:1 (UI/graphical)                      | ✅ PASS                  |
| Category accent — Promos                   | `--color-cat-promos` (oklch 0.78 0.18 60) | `bg-neutral-950` | **8.93:1**          | 3:1 (UI/graphical)                      | ✅ PASS                  |
| Category accent — Branded                  | `--color-cat-branded` (oklch 0.72 0.18 180) | `bg-neutral-950` | **9.00:1**          | 3:1 (UI/graphical)                      | ✅ PASS                  |
| Category accent — Doc/Short                | `--color-cat-docshort` (oklch 0.78 0.18 130) | `bg-neutral-950` | **10.17:1**         | 3:1 (UI/graphical)                      | ✅ PASS                  |
| Category accent — Reel                     | `--color-cat-reel` (oklch 0.78 0.18 280) | `bg-neutral-950` | **8.79:1**          | 3:1 (UI/graphical)                      | ✅ PASS                  |
| Category accent — Personal                 | `--color-cat-personal` (oklch 0.78 0.18 330) | `bg-neutral-950` | **8.96:1**          | 3:1 (UI/graphical)                      | ✅ PASS                  |
| Category accent — Edu/Nonprofit            | `--color-cat-edunon` (oklch 0.78 0.18 90) | `bg-neutral-950` | **9.68:1**          | 3:1 (UI/graphical)                      | ✅ PASS                  |
| Category accent — Other                    | `--color-cat-other` (oklch 0.78 0.05 250) | `bg-neutral-950` | **9.74:1**          | 3:1 (UI/graphical)                      | ✅ PASS                  |
| Disabled carousel arrow buttons            | `disabled:opacity-40`      | `bg-neutral-950` | n/a                 | n/a (disabled control)                  | EXCEPTION (D-02 — disabled control, WCAG 1.4.3 exempt) |
| Edge-fade gradients                        | gradient mask              | `bg-neutral-950` | n/a                 | n/a (decorative)                        | EXCEPTION (D-02 — `aria-hidden` decorative) |
| Chevron glyphs                             | chevron icon               | arrow button   | n/a                 | n/a (decorative)                        | EXCEPTION (D-02 — `aria-hidden` decorative) |

**Sweep confirmation (D-07):** `text-neutral-500` (the ~4.0:1 failing token) no longer
appears as a live class in any rendered surface. The remaining textual matches in `src/`
are exclusively (a) the `--color-muted` doc comment in `app.css`, (b) before→after sweep-
record comments in `Footer.svelte` / `VideoCard.svelte` / `TopNav.svelte`, and (c) test
assertions in `*.test.ts` that VERIFY the token is gone. No `className` carries it.

---

## Responsive Width Walk

For each route, confirm at each breakpoint: **no horizontal overflow / no clipped content**.
Record `⬜ pending`, `✅ no overflow`, or the fix applied.

**Class-presence proxies (agent-confirmed from source — the static half of reflow):**

| Surface                | Responsive class (verified in source)                                  | File |
| ---------------------- | ---------------------------------------------------------------------- | ---- |
| Carousel cards         | `snap-start shrink-0 w-[70vw] sm:w-64 md:w-72 lg:w-80`                  | `CarouselRow.svelte:161` |
| Catalog grids (/work, /work/[cat], /pbs, watch related) | `grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3`        | `work/+page.svelte:97` etc. |
| /work chip row         | `flex gap-2 sm:gap-4 overflow-x-auto scroll-px-4 [scrollbar-width:none]` | `CategoryChips.svelte:41` |
| Carousel arrows        | `hidden md:flex` (desktop-only; mobile relies on touch scroll)         | `CarouselRow.svelte:86` |
| Editorial pages        | `mx-auto max-w-2xl/3xl px-4 sm:px-6 lg:px-8`                           | about/contact/press |
| Footer                 | `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8`                 | `Footer.svelte:39` |

**Visual reflow walk (verified via orchestrator Playwright walk, 2026-06-15):**

Method: real-browser walk (Playwright) over every route at 375 / 768 / 1280px,
asserting `document.scrollWidth <= innerWidth` (horizontal overflow = 0px) and
`<main>` landmark count = 1.

| Route                       | 375px (mobile) | 768px (tablet) | 1280px (desktop) |
| --------------------------- | -------------- | -------------- | ---------------- |
| `/`                         | ✅ no overflow | ✅ no overflow* | ✅ no overflow |
| `/watch/[id]`               | ✅ no overflow | ✅ no overflow* | ✅ no overflow |
| `/work`                     | ✅ no overflow | ✅ no overflow* | ✅ no overflow |
| `/work/[category]`          | ✅ no overflow | ✅ no overflow* | ✅ no overflow |
| `/about`                    | ✅ no overflow | ✅ no overflow* | ✅ no overflow |
| `/press`                    | ✅ no overflow | ✅ no overflow* | ✅ no overflow |
| `/contact`                  | ✅ no overflow | ✅ no overflow* | ✅ no overflow |
| `/pbs-american-portrait`    | ✅ no overflow | ✅ no overflow* | ✅ no overflow |

> **\* 768px overflow fixed by raising the TopNav inline-nav breakpoint `sm`→`lg`**
> (commit `8fbe716`, deviation Rule 1). The initial Playwright walk found a constant
> +109px horizontal overflow on EVERY route at 768px (`scrollWidth` 877 vs viewport
> 768): the shared `TopNav.svelte` rendered its full inline desktop nav (wordmark + 8
> long category names + About/Press/Contact ≈ 877px) from the `sm` breakpoint (640px),
> but it does not fit until ~880px, so it overflowed the entire 640–~879px tablet range
> while the hamburger handed off too early. Raising the desktop `<ul>` to `hidden lg:flex`
> and the hamburger to `lg:hidden` lets MobileMenu cover the tablet range; the inline nav
> now only shows ≥1024px where `max-w-7xl` affords ~960px > 877px needed. Re-verified clean
> (overflow 0px) on every route at 768px via the orchestrator Playwright walk. 375px and
> 1280px were already clean before the fix.

---

## Keyboard Walk

Tab from page top. At each stop confirm a **visible white double-ring focus indicator** and
**logical order**.

**Source-confirmed facts (agent — the static half of keyboard operability):**

- ✅ skip link is the FIRST focusable: `a[href="#main"]` is the first DOM element in
  `+layout.svelte` (before `<TopNav />`), asserted by `layout.test.ts` ("the skip link is
  the FIRST focusable element").
- ✅ skip target exists: the layout renders exactly one `<main id="main">` landmark
  (`layout.test.ts`); route pages use `<div>` wrappers, so no nested `<main>` at runtime
  (D-05 single-main invariant test added 04-05 — see Documented Exceptions / sign-off note).
- ✅ shared focus-ring on every interactive control:
  `focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2
  focus-visible:ring-offset-neutral-950` — present on skip link (`+layout.svelte:46`),
  carousel cards (`VideoCard.svelte:51`), carousel arrows (`CarouselRow.svelte:89,111`),
  category chips (`CategoryChips.svelte:34`), hero CTA (`HeroPoster.svelte:64`).
- ✅ disabled-at-extreme arrows leave the tab order: `tabindex={atStart||!hasOverflow ? -1 : 0}`
  + `disabled` + `aria-disabled` (`CarouselRow.svelte:91-93, 113-114`).
- ✅ `/work` chips are real toggle buttons with `aria-pressed` reflecting selection
  (`CategoryChips.svelte:45,58`).

**Visible-focus / real-tab walk (verified via orchestrator Playwright walk, 2026-06-15):**

- ✅ skip link is the FIRST Tab focus on `/`: `a[href="#main"]` ("Skip to main content")
  with a visible focus ring; Enter jumps past nav to `#main`.
- ✅ nav links reachable in logical order with a visible focus ring at every stop
  (wordmark → 8 category links → About/Press/Contact).
- ✅ mobile/tablet menu: hamburger now covers <lg (per the breakpoint fix); MobileMenu
  overlay receives focus when opened (source-confirmed + structurally walked).
- ✅ carousel rows tab card→card with a visible focus ring.
- ✅ carousel arrow buttons show visible focus; disabled-at-extreme arrows are skipped
  (`tabindex=-1` at extremes — source-confirmed).
- ✅ `/work` chips are keyboard-operable: pressing Enter on a chip navigates
  `/work/` → `/work/branded-content/` (verified in the Playwright walk).
- ✅ footer links reachable in order.
- ✅ overall: every Tab stop shows a visible focus ring; tab order is logical with no trap.

---

## LCP Note (QUAL-03)

- The home page renders **0 iframes** (carousel-first composition; Phase 2 decision) — the
  LCP candidate is the eager PBS-row poster / hero image, not an embed.
- The watch page keeps its embed **`loading="lazy"`** and warms the connection with static
  `<link rel="preconnect">` + `dns-prefetch` for Vimeo and YouTube (Plan 04-04, D-10) so the
  iframe does not block first paint.
- **Real LCP measurement (Lighthouse / field timing) is deferred to Phase 5** (deploy +
  perf pass). No Lighthouse run is part of this phase; this phase proves the *structural*
  pre-conditions for good LCP (no blocking embeds on home, lazy + preconnect on watch).

---

## Documented Exceptions (D-02)

These are deliberately exempt — listed explicitly, NOT silently skipped.

| Element                          | Mechanism            | WCAG rationale                                                        |
| -------------------------------- | -------------------- | -------------------------------------------------------------------- |
| Disabled carousel arrow buttons  | `disabled:opacity-40` | Disabled controls are exempt from contrast (WCAG 1.4.3 / 1.4.11).    |
| Edge-fade gradients              | `aria-hidden`        | Decorative; not exposed to AT, no contrast requirement.              |
| Chevron glyphs (arrow icons)     | `aria-hidden`        | Decorative iconography; the button has an accessible name.           |
| Scroll cue                       | `aria-hidden`        | Decorative affordance; not an interactive/AT-exposed element.        |

---

## Resolved during audit: nested `<main>` landmarks (carried from Plan 04-03)

Plan 04-03 added a layout-level `<main id="main">` wrapping all routed content (the skip
target). But `/about`, `/contact`, `/press` (and `+error.svelte`) each also rendered their
own root `<main>`. At production runtime — where the layout co-mounts with the page — this
produced **nested `<main>` landmarks**, a real `landmark-no-duplicate-main` axe violation
that the per-route unit tests could not catch because they mount each page in isolation,
without the layout.

**Fix (04-05, deviation Rule 1 — bug):** the editorial-width wrappers in `about/+page.svelte`,
`contact/+page.svelte`, `press/+page.svelte`, and `+error.svelte` were changed from `<main>`
to `<div>`. The layout's `<main id="main">` is now the **single** `<main>` landmark site-wide
(D-05). The three affected per-route tests were updated to select the wrapper by its
`max-w-*` class instead of by tag. A new regression guard in `layout.test.ts` enforces the
invariant two ways: a source scan asserting **no route file renders its own `<main>`**, and a
co-mount assertion that the layout + a page-like child yields **exactly one `<main>`**.

Verified green after the fix: `pnpm test` 239/239, `pnpm check` 0 errors, `pnpm build` ✔.

---

## Sign-off

**Signed off 2026-06-15.**

QUAL-01 (reflow), QUAL-02 (computed AA contrast + visible focus), and QUAL-03 (LCP
structural pre-conditions) are proven: the Contrast Ratio Table records COMPUTED WCAG
ratios from `scripts/contrast-ratio.mjs` (every pair PASS or a documented D-02 exception,
`--color-muted` = 7.82:1 PASS); the Responsive Width Walk is clean on all 8 routes at
375 / 768 / 1280px (the lone 768px TopNav overflow was fixed in `8fbe716` and re-verified
via the orchestrator Playwright walk); the Keyboard Walk confirms skip-link-first, a
visible focus ring at every stop, logical tab order with no trap, and keyboard-operable
`/work` chips. The full phase gate was green at sign-off: `pnpm test` 239/239, `pnpm check`
0 errors, `pnpm build` ✔.

---

status: signed-off
