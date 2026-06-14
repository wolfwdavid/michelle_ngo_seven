---
phase: 04-responsive-accessibility
plan: 02
type: execute
wave: 2
depends_on: [01]
files_modified:
  - src/app.css
  - src/lib/components/VideoCard.svelte
  - src/lib/components/Footer.svelte
  - src/lib/components/TopNav.svelte
  - src/routes/pbs-american-portrait/+page.svelte
  - src/lib/components/VideoCard.test.ts
  - src/lib/components/Footer.test.ts
autonomous: true
requirements: [QUAL-02]

must_haves:
  truths:
    - "A single semantic --color-muted token exists in app.css @theme and clears 4.5:1 on bg-neutral-950"
    - "Every failing text-neutral-500 muted-text instance is replaced by text-muted site-wide"
    - "Muted secondary text reads as ONE consistent tone, not a scatter of neutral-400/500/600"
  artifacts:
    - path: "src/app.css"
      provides: "--color-muted semantic token in the @theme block"
      contains: "--color-muted:"
    - path: "src/lib/components/VideoCard.svelte"
      provides: "uploader meta using text-muted (was text-neutral-500, ~4.0:1 FAIL)"
      contains: "text-muted"
  key_links:
    - from: "src/app.css @theme --color-muted"
      to: "text-muted utility used in VideoCard/Footer/TopNav/pbs"
      via: "Tailwind v4 --color-* auto-generates text-* utilities"
      pattern: "text-muted"
---

<objective>
The contrast remediation (D-07/D-08, QUAL-02). Add ONE semantic `--color-muted` token to the
existing `@theme` block in `src/app.css`, then sweep every FAILING muted-text instance
(`text-neutral-500`, ≈4.0:1 on neutral-950 — below AA 4.5:1) to `text-muted` site-wide so
muted/secondary text reads as one consistent AA-safe tone.

Scope is the FULL sweep, not the one-line VideoCard fix the Phase 2 review named. The failing
instances (all `text-neutral-500`) are: `VideoCard.svelte:66` (uploader meta), `Footer.svelte`
section headings + copyright (lines 39, 47, 70, 114), `TopNav.svelte:146` (About/Press/Contact
nav links wrapper), `pbs-american-portrait/+page.svelte:62` (caption). `text-neutral-400`
(≈6.95:1) and `text-neutral-300` (≈12:1) already PASS — leave them; do NOT touch them
(MobileMenu:56, watch meta:92/100, work/[category]:33, +error:22, etc. are all `-400`/`-300`).

Purpose: close the QUAL-02 contrast gate with a single durable token rather than scattered
inline bumps (D-07). Output: `--color-muted` token + `text-muted` applied everywhere muted
text fails, with paired test assertions on VideoCard + Footer.

BINDING (RESEARCH §Pitfall 1): contrast is NOT proven by axe (jsdom can't run color-contrast).
This plan's tests assert the TOKEN/CLASS is present (`text-muted`, no stray `text-neutral-500`);
the numeric AA proof is the computed ratio table in `04-A11Y-AUDIT.md` (Plan 04-05). Do NOT add
a test claiming axe validates the contrast ratio.
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@.planning/phases/04-responsive-accessibility/04-CONTEXT.md
@.planning/phases/04-responsive-accessibility/04-RESEARCH.md
@.planning/phases/02-carousel-home/02-UI-SPEC.md

<interfaces>
<!-- Tailwind v4 @theme mechanism: a --color-NAME var auto-generates text-NAME/bg-NAME/etc.
     Same mechanism as the 8 --color-cat-* tokens already in app.css. -->
From src/app.css (the @theme block to extend — append --color-muted alongside the cat tokens):
```css
@theme {
  --color-cat-pbs: oklch(0.72 0.21 25);
  /* ...7 more --color-cat-* ... */
}
```

From src/lib/components/VideoCard.svelte:66 (the canonical failing instance, ~4.0:1):
```svelte
<p class="text-xs text-neutral-500">{video.uploader}</p>
```

Computed WCAG ratios on bg-neutral-950 (oklch 0.16 0 0), grounded (Plan 04-05 re-records canonically):
  - oklch(0.72 0 0)  ≈ 7.82:1  → chosen --color-muted, clears 4.5:1 with wide margin
  - oklch(0.68 0 0)  ≈ 6.74:1  → conservative fallback if 0.72 reads too light (D-08)
  - text-neutral-500 (~oklch 0.55) ≈ 4.00:1 → FAILS AA normal text → the thing being replaced
</interfaces>
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Add the --color-muted token and update VideoCard + Footer + their tests</name>
  <read_first>
    - src/app.css (the full @theme block; copy the --color-cat-* indentation/format)
    - src/lib/components/VideoCard.svelte (line 66 uploader meta; line 1-25 decision-comment header to update)
    - src/lib/components/Footer.svelte (lines 39, 47, 70, 114 — the four text-neutral-500 instances)
    - src/lib/components/VideoCard.test.ts (existing mount idiom + assertions to extend)
    - src/lib/components/Footer.test.ts (existing mount idiom + assertions to extend)
    - .planning/phases/04-responsive-accessibility/04-RESEARCH.md §Contrast Math (the chosen value + rationale)
  </read_first>
  <behavior>
    - VideoCard renders the uploader `<p>` with class `text-muted` (not `text-neutral-500`).
    - Footer renders its section headings + copyright with `text-muted` (not `text-neutral-500`).
    - No VideoCard/Footer output contains the substring `text-neutral-500`.
    - The `text-xs` size and all other classes on those elements are preserved (only the color class changes).
  </behavior>
  <action>
    1. In `src/app.css`, append a semantic muted token INSIDE the existing `@theme { ... }`
       block, after the 8 `--color-cat-*` lines, with a comment:
       ```css
         /* Phase 4 D-07/D-08: semantic muted/secondary text. Single AA-safe grey replacing
            the failing text-neutral-500 (~4.0:1) sweep-wide. oklch(0.72 0 0) ≈ 7.82:1 on
            bg-neutral-950 — clears AA 4.5:1 with margin; neutral (chroma 0) preserves the
            cinematic monochrome aesthetic. Tailwind v4 auto-generates text-muted from this. */
         --color-muted: oklch(0.72 0 0);
       ```
       (If, during the manual walk in Plan 04-05, 0.72 visually overpowers the dark canvas,
       the documented fallback is `oklch(0.68 0 0)` ≈ 6.74:1 — still AA. Default to 0.72.)
    2. In `src/lib/components/VideoCard.svelte` line 66, change `text-neutral-500` → `text-muted`
       (keep `text-xs` and everything else): `<p class="text-xs text-muted">{video.uploader}</p>`.
       Update the decision-comment header (lines 1-25) to record the Phase 4 change, e.g. append:
       `Phase 4 D-07: uploader meta text-neutral-500 → text-muted (semantic AA token, ~7.82:1).`
    3. In `src/lib/components/Footer.svelte`, replace `text-neutral-500` with `text-muted` at the
       four instances (lines 39, 47, 70 section headings; line 114 copyright row). Preserve all
       other classes on each element (`text-xs uppercase tracking-wider`, the border/padding on 114).
       Add a Phase 4 line to Footer's decision-comment header recording the change.
    4. Extend `src/lib/components/VideoCard.test.ts`: add an assertion that the uploader `<p>`
       carries `text-muted` and that the rendered host HTML does NOT contain `text-neutral-500`.
       Add a vitest-axe structural assertion (mount idiom + `expect(await axe(host)).toHaveNoViolations()`).
       Use the existing mount/unmount + `vi.mock('$app/paths', () => ({ base: '' }))` pattern
       already in the file. Import: `import { axe } from 'vitest-axe';`.
    5. Extend `src/lib/components/Footer.test.ts` similarly: assert `text-muted` present, no
       `text-neutral-500` in output, + a vitest-axe structural assertion.
  </action>
  <verify>
    <automated>cd michelle_ngo_seven && pnpm test src/lib/components/VideoCard.test.ts src/lib/components/Footer.test.ts && pnpm check</automated>
  </verify>
  <acceptance_criteria>
    - `grep -- '--color-muted:' src/app.css` returns a match inside the @theme block
    - `grep 'text-muted' src/lib/components/VideoCard.svelte` returns a match
    - `grep 'text-neutral-500' src/lib/components/VideoCard.svelte` returns 0 matches
    - `grep -c 'text-neutral-500' src/lib/components/Footer.svelte` returns 0
    - `grep 'text-muted' src/lib/components/Footer.svelte` returns ≥1 match
    - VideoCard.test.ts and Footer.test.ts both contain `toHaveNoViolations` and `text-muted`
    - `pnpm test src/lib/components/VideoCard.test.ts src/lib/components/Footer.test.ts` exits 0
    - `pnpm check` exits 0
  </acceptance_criteria>
  <done>--color-muted token added; VideoCard + Footer use text-muted with zero text-neutral-500; paired tests assert the class + axe structure and pass; check green.</done>
</task>

<task type="auto">
  <name>Task 2: Finish the sweep — TopNav nav-link wrapper + PBS caption</name>
  <read_first>
    - src/lib/components/TopNav.svelte (line 146 — the `<li class="ml-2 flex gap-3 text-neutral-500">` wrapping About/Press/Contact links; line 1-N decision-comment header)
    - src/routes/pbs-american-portrait/+page.svelte (line 62 caption `text-neutral-500`)
    - src/app.css (confirm --color-muted is present from Task 1)
    - .planning/phases/04-responsive-accessibility/04-CONTEXT.md (D-07 — full sweep, one consistent tone)
  </read_first>
  <action>
    1. In `src/lib/components/TopNav.svelte` line 146, change the wrapper `<li>` class
       `text-neutral-500` → `text-muted` (keep `ml-2 flex gap-3`). The About/Press/Contact
       anchors inside inherit the muted tone; their `hover:text-white` stays. This is real
       navigation text below AA — it must move to the AA token. Add a Phase 4 line to TopNav's
       decision-comment header recording the change.
    2. In `src/routes/pbs-american-portrait/+page.svelte` line 62, change the caption
       `text-neutral-500` → `text-muted` (keep `mt-2 text-xs`):
       `<p class="mt-2 text-xs text-muted">Description from pbs.org/american-portrait</p>`.
    3. Do a final grep sweep to confirm zero `text-neutral-500` remains anywhere under `src/`.
       (`text-neutral-400` and `text-neutral-300` are intentionally KEPT — they already pass
       AA per RESEARCH §Contrast Math; do not change them.)
    4. The existing TopNav.test.ts / pbs page.test.ts gain their vitest-axe structural assert in
       Plan 04-03 (TopNav) and stay as-is here for pbs — do NOT add new test files in this task;
       this task is the source sweep completion. (TopNav.test.ts is owned by Plan 04-03.)
  </action>
  <verify>
    <automated>cd michelle_ngo_seven && grep -rl 'text-neutral-500' src/ | wc -l | grep -qx '0' && echo NO_FAILING_MUTED && pnpm test && pnpm check</automated>
  </verify>
  <acceptance_criteria>
    - `grep 'text-muted' src/lib/components/TopNav.svelte` returns a match
    - `grep 'text-muted' src/routes/pbs-american-portrait/+page.svelte` returns a match
    - `grep -r 'text-neutral-500' src/` returns 0 matches across the whole src tree
    - `grep -r 'text-neutral-400' src/` STILL returns matches (passing instances untouched — sanity that the sweep was surgical, not a blanket rename)
    - `pnpm test` exits 0
    - `pnpm check` exits 0
  </acceptance_criteria>
  <done>Zero text-neutral-500 anywhere in src/; TopNav nav-links + PBS caption use text-muted; -400/-300 instances untouched; full suite + check green.</done>
</task>

</tasks>

<verification>
- `grep -r 'text-neutral-500' src/` → 0 matches (the failing token is fully swept).
- `--color-muted: oklch(0.72 0 0)` present in app.css @theme.
- VideoCard + Footer tests assert `text-muted` presence, `text-neutral-500` absence, and axe structure; all green.
- `pnpm test && pnpm check` green.
- Numeric AA proof deferred to the contrast table in 04-A11Y-AUDIT.md (Plan 04-05) — NOT claimed via axe here.
</verification>

<success_criteria>
- One semantic `--color-muted` token (oklch 0.72 0 0, ~7.82:1) in app.css.
- All six failing `text-neutral-500` instances (VideoCard:66, Footer:39/47/70/114, TopNav:146, pbs:62) now `text-muted`.
- Passing `text-neutral-400`/`-300` instances left untouched.
- Paired VideoCard/Footer tests green; `pnpm check` green.
</success_criteria>

<output>
After completion, create `.planning/phases/04-responsive-accessibility/04-02-SUMMARY.md`.
</output>
