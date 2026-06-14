---
phase: 04-responsive-accessibility
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - package.json
  - pnpm-lock.yaml
  - vitest-setup-ui.ts
  - .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md
autonomous: true
requirements: [QUAL-01, QUAL-02, QUAL-03]
nyquist_role: wave-0-infra

must_haves:
  truths:
    - "vitest-axe is installed (pnpm) and its toHaveNoViolations matcher is registered in the ui project"
    - "pnpm check passes with the new matcher (TS sees toHaveNoViolations on Assertion)"
    - "A manual a11y audit artifact exists with empty tables ready to fill: contrast, responsive walk, keyboard walk, documented exceptions"
  artifacts:
    - path: "vitest-setup-ui.ts"
      provides: "vitest-axe matcher registration + TS module augmentation"
      contains: "vitest-axe/extend-expect"
    - path: ".planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md"
      provides: "Scaffolded manual audit checklist (first-class deliverable)"
      contains: "Contrast Ratio Table"
    - path: "package.json"
      provides: "vitest-axe devDependency pinned"
      contains: "vitest-axe"
  key_links:
    - from: "vitest-setup-ui.ts"
      to: "every ui-project *.test.ts"
      via: "setupFiles in vite.config.ts test.projects[ui]"
      pattern: "vitest-axe/extend-expect"
---

<objective>
Wave 0 test infrastructure + manual-audit scaffold. Install `vitest-axe`, register its
`toHaveNoViolations` matcher through the EXISTING `vitest-setup-ui.ts` (the only setup file
loaded by the `ui` Vitest project), add the TS module augmentation so `pnpm check` stays
green, and scaffold the `04-A11Y-AUDIT.md` manual checklist artifact that later plans fill.

This plan unblocks every axe assertion the Wave 1 fix plans add. It is intentionally
infra-only: no source component is touched here.

Purpose: stand up the automated structural-a11y mechanism (axe) + the manual-verification
deliverable (audit doc) before any fix lands — the Phase 2/3 "Wave 0 first" precedent.
Output: a passing `pnpm test && pnpm check` with vitest-axe wired, plus an empty-but-complete
`04-A11Y-AUDIT.md`.

CRITICAL CONSTRAINT (RESEARCH §Pitfall 1, binding): axe's `color-contrast` rule does NOT run
under jsdom — it returns `incomplete`, never `violation`. axe proves STRUCTURE only (roles,
names, labels, landmarks, list semantics). Contrast (QUAL-02 / D-02 / D-07) is proven by the
computed ratio table in `04-A11Y-AUDIT.md` + the `--color-muted` token (Plan 04-02), NEVER by
an axe assert. Do NOT add any task or comment claiming "axe proves contrast."
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@.planning/ROADMAP.md
@.planning/phases/04-responsive-accessibility/04-CONTEXT.md
@.planning/phases/04-responsive-accessibility/04-RESEARCH.md
@.planning/phases/04-responsive-accessibility/04-VALIDATION.md

<interfaces>
<!-- Current ui-project setup file (append to it; keep the IO stub). -->
From vitest-setup-ui.ts (existing — DO NOT remove the IntersectionObserver stub):
```ts
import { vi } from 'vitest';
class IntersectionObserverStub { /* observe/disconnect/unobserve/takeRecords ... */ }
globalThis.IntersectionObserver = IntersectionObserverStub as unknown as typeof IntersectionObserver;
```

From vite.config.ts (the ui project loads this setup file — single registration point):
```ts
test: { name: 'ui', environment: 'jsdom', globals: false,
        setupFiles: ['./vitest-setup-ui.ts'] }
```
NOTE: `globals: false` — tests import { describe, expect, it } from 'vitest' explicitly.
The matcher augmentation must therefore augment the 'vitest' module's Assertion interface.

From package.json (pnpm ONLY; engine-strict + frozen lockfile from Phase 1):
```json
"packageManager": "pnpm@11.0.9", "engines": { "node": ">=22" }
"scripts": { "test": "vitest run --passWithNoTests", "check": "svelte-kit sync && svelte-check --tsconfig ./tsconfig.json" }
```
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Install vitest-axe and register the matcher in the existing ui setup file</name>
  <read_first>
    - package.json (confirm pnpm@11.0.9, engines.node>=22, "test"/"check" scripts)
    - vitest-setup-ui.ts (the file being appended to — keep the IntersectionObserver stub intact)
    - vite.config.ts lines 92-111 (confirm ui project setupFiles=['./vitest-setup-ui.ts'], globals:false)
    - .planning/phases/04-responsive-accessibility/04-RESEARCH.md §Standard Stack + §Pattern 1 + §Pitfall 5
  </read_first>
  <action>
    1. Install the exact pinned version with pnpm (NEVER npm — engine-strict + frozen lockfile):
       `pnpm add -D vitest-axe@1.0.0-pre.5`
       Before installing, confirm the pre tag is still current:
       `pnpm view vitest-axe dist-tags` — expect `pre: 1.0.0-pre.5`. If a stable `1.x` has
       shipped, install that instead and note it in the SUMMARY. It bundles axe-core ^4.10.2;
       do NOT add a second top-level axe-core pin.
    2. APPEND to `vitest-setup-ui.ts` (below the existing IntersectionObserver stub — do not
       delete or reorder the stub):
       ```ts
       // Phase 4 D-01: register vitest-axe's toHaveNoViolations matcher for the ui project.
       // axe proves STRUCTURE only — color-contrast does NOT run under jsdom (RESEARCH Pitfall 1);
       // contrast is proven by the computed table in 04-A11Y-AUDIT.md + the --color-muted token.
       import 'vitest-axe/extend-expect';
       ```
    3. Add the TS module augmentation so `pnpm check` (svelte-check) sees the matcher
       (RESEARCH §Pitfall 5 — green tests / red check otherwise). Because the project runs
       `globals: false`, augment the 'vitest' module. Append to `vitest-setup-ui.ts`:
       ```ts
       // TS augmentation: surface vitest-axe matchers on vitest's Assertion type so
       // `expect(results).toHaveNoViolations()` type-checks under `pnpm check`.
       import type { AxeMatchers } from 'vitest-axe/matchers';
       declare module 'vitest' {
         // eslint-disable-next-line @typescript-eslint/no-empty-object-type
         interface Assertion<T = any> extends AxeMatchers {}
         interface AsymmetricMatchersContaining extends AxeMatchers {}
       }
       ```
       If `vitest-axe/matchers` does not export `AxeMatchers`, fall back to the augmentation
       form documented in the vitest-axe README (the package ships its own matcher types) —
       the binding requirement is only that `pnpm check` passes. Record the exact form used
       in the SUMMARY.
  </action>
  <verify>
    <automated>cd michelle_ngo_seven && pnpm check && pnpm test</automated>
  </verify>
  <acceptance_criteria>
    - `package.json` devDependencies contains `"vitest-axe"` (grep `vitest-axe` package.json returns a match)
    - `pnpm-lock.yaml` references vitest-axe (grep `vitest-axe` pnpm-lock.yaml returns a match)
    - `vitest-setup-ui.ts` contains the literal string `vitest-axe/extend-expect`
    - `vitest-setup-ui.ts` still contains `globalThis.IntersectionObserver` (stub preserved)
    - `vitest-setup-ui.ts` contains `declare module 'vitest'`
    - `pnpm check` exits 0
    - `pnpm test` exits 0 (existing ~168-test suite still green; no test relies on the matcher yet)
  </acceptance_criteria>
  <done>vitest-axe installed via pnpm, matcher registered once in the existing setup file, TS augmentation present, `pnpm check` and `pnpm test` both green.</done>
</task>

<task type="auto">
  <name>Task 2: Scaffold the 04-A11Y-AUDIT.md manual checklist artifact</name>
  <read_first>
    - .planning/phases/04-responsive-accessibility/04-RESEARCH.md §Contrast Math + §Validation Architecture (Wave 0 Gaps)
    - .planning/phases/04-responsive-accessibility/04-VALIDATION.md §Manual-Only Verifications
    - .planning/phases/04-responsive-accessibility/04-CONTEXT.md (D-02 exceptions, D-03 routes to walk)
    - src/routes (enumerate the real route set: /, /watch/[id], /work, /work/[category], /about, /press, /contact, /pbs-american-portrait)
  </read_first>
  <action>
    Create `.planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md` as a manual
    checklist artifact (format is Claude's discretion per CONTEXT, but it MUST contain the
    four fillable sections with the EXACT headings below so grep can find them). This is a
    FIRST-CLASS DELIVERABLE (VALIDATION §Wave 0). Scaffold with EMPTY rows / "⬜ pending"
    markers — do NOT pre-fill results or ship estimates as the audited number.

    Required sections (verbatim heading text):

    1. `## Contrast Ratio Table` — columns:
       `Element | Color token | Background | Computed WCAG ratio | Threshold (4.5:1 normal / 3:1 large+UI) | PASS / FAIL / EXCEPTION`.
       Seed rows (leave the ratio cell as ⬜ for Plan 04-05 to compute with the canonical node script):
         - `--color-muted` (oklch 0.72 0 0) on `bg-neutral-950` → ≥4.5 target (expected ~7.8:1)
         - `text-neutral-400` (watch meta) on `bg-neutral-950` → expected ~6.95:1 PASS
         - `text-neutral-300` (body) on `bg-neutral-950` → expected ~12:1 PASS
         - the 8 `--color-cat-*` accent tokens on `bg-neutral-950` (pre-verified ≥4.5:1; re-record)
         - `disabled:opacity-40` arrow buttons → EXCEPTION (disabled control, WCAG-exempt, D-02)
         - edge-fade gradients + chevron glyphs → EXCEPTION (aria-hidden decorative, D-02)

    2. `## Responsive Width Walk` — grid: rows = every route
       (`/`, `/watch/[id]`, `/work`, `/work/[category]`, `/about`, `/press`, `/contact`,
       `/pbs-american-portrait`); columns = `375px (mobile) | 768px (tablet) | 1280px (desktop)`;
       each cell `⬜ no horizontal overflow / no clipped content` or the fix applied.

    3. `## Keyboard Walk` — ordered checklist of Tab stops from page top:
       `⬜ skip link is FIRST focusable` → `⬜ nav links` → `⬜ mobile menu (when open)` →
       `⬜ all 8 carousel rows tab card→card with visible focus` →
       `⬜ carousel arrow buttons reachable, disabled-at-extreme removed from tab order` →
       `⬜ /work chips reachable+operable, visible focus, aria-pressed toggles` →
       `⬜ footer links` — confirm visible white double-ring + logical order at each stop.

    4. `## Documented Exceptions (D-02)` — explicit list: disabled arrow buttons
       (`disabled:opacity-40`), aria-hidden edge-fade gradients, aria-hidden chevron glyphs,
       scroll cue (aria-hidden). Each with WCAG rationale (disabled state / decorative-aria-hidden).
       NOT silently skipped.

    Add a top note block restating the binding two-mechanism split: axe = structure only,
    contrast = this table, reflow/LCP = manual walk. Add a trailer line `status: scaffolded`
    (Plan 04-05 flips it to `signed-off`).
  </action>
  <verify>
    <automated>cd michelle_ngo_seven && test -f .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md && grep -q "## Contrast Ratio Table" .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md && grep -q "## Responsive Width Walk" .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md && grep -q "## Keyboard Walk" .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md && grep -q "## Documented Exceptions" .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md && echo SCAFFOLD_OK</automated>
  </verify>
  <acceptance_criteria>
    - File `.planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md` exists
    - Contains all four headings: `## Contrast Ratio Table`, `## Responsive Width Walk`, `## Keyboard Walk`, `## Documented Exceptions`
    - Contrast table has a `--color-muted` row and at least one `EXCEPTION`-marked row
    - Responsive walk lists all 8 routes and the 375/768/1280 columns
    - Contains the trailer `status: scaffolded`
    - Result cells are unfilled (⬜ / pending) — no computed ratios pre-baked
  </acceptance_criteria>
  <done>04-A11Y-AUDIT.md exists with four empty-but-structured sections; grep finds all four headings; status is `scaffolded`.</done>
</task>

</tasks>

<verification>
- `pnpm check` exits 0 (TS augmentation makes the matcher type-visible).
- `pnpm test` exits 0 (existing suite unaffected; matcher registered but unused yet).
- `04-A11Y-AUDIT.md` exists with the four required headings and is unfilled.
- No source component file was modified (this is infra-only).
</verification>

<success_criteria>
- vitest-axe@1.0.0-pre.5 (or shipped stable 1.x) in devDependencies + pnpm-lock.yaml.
- `import 'vitest-axe/extend-expect'` + `declare module 'vitest'` present in vitest-setup-ui.ts; IO stub preserved.
- `pnpm check && pnpm test` both green.
- `04-A11Y-AUDIT.md` scaffolded with Contrast Ratio Table, Responsive Width Walk, Keyboard Walk, Documented Exceptions; status: scaffolded.
</success_criteria>

<output>
After completion, create `.planning/phases/04-responsive-accessibility/04-01-SUMMARY.md`.
</output>
