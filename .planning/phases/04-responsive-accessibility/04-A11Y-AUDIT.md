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

| Route                       | 375px (mobile) | 768px (tablet) | 1280px (desktop) |
| --------------------------- | -------------- | -------------- | ---------------- |
| `/`                         | ⬜ pending      | ⬜ pending      | ⬜ pending        |
| `/watch/[id]`               | ⬜ pending      | ⬜ pending      | ⬜ pending        |
| `/work`                     | ⬜ pending      | ⬜ pending      | ⬜ pending        |
| `/work/[category]`          | ⬜ pending      | ⬜ pending      | ⬜ pending        |
| `/about`                    | ⬜ pending      | ⬜ pending      | ⬜ pending        |
| `/press`                    | ⬜ pending      | ⬜ pending      | ⬜ pending        |
| `/contact`                  | ⬜ pending      | ⬜ pending      | ⬜ pending        |
| `/pbs-american-portrait`    | ⬜ pending      | ⬜ pending      | ⬜ pending        |

---

## Keyboard Walk

Tab from page top. At each stop confirm a **visible white double-ring focus indicator** and
**logical order**.

- ⬜ skip link is FIRST focusable
- ⬜ nav links (top nav) reachable in order
- ⬜ mobile menu (when open) — focus moves into menu, all items reachable
- ⬜ all 8 carousel rows tab card→card with visible focus
- ⬜ carousel arrow buttons reachable; disabled-at-extreme buttons removed from tab order
- ⬜ `/work` category chips reachable + operable, visible focus, `aria-pressed` toggles correctly
- ⬜ footer links reachable in order
- ⬜ overall: visible white double-ring + logical order confirmed at every stop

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

status: scaffolded
