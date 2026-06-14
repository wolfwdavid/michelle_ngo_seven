---
phase: 04-responsive-accessibility
plan: 05
type: execute
wave: 3
depends_on: [02, 03, 04]
files_modified:
  - .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md
  - scripts/contrast-ratio.mjs
autonomous: false
requirements: [QUAL-01, QUAL-02, QUAL-03]

must_haves:
  truths:
    - "The contrast table is filled with COMPUTED WCAG ratios (not estimates) and every text/UI pair is PASS or a documented EXCEPTION"
    - "Every route is walked at 375/768/1280px with no horizontal overflow or clipped content recorded"
    - "The keyboard walk confirms skip-link-first, visible focus, and logical tab order across nav, 8 carousel rows, chips, footer"
    - "The full phase gate (pnpm test && pnpm check && pnpm build) is green and the audit is signed off"
  artifacts:
    - path: ".planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md"
      provides: "Completed, signed-off manual audit (contrast table + responsive walk + keyboard walk + exceptions)"
      contains: "status: signed-off"
    - path: "scripts/contrast-ratio.mjs"
      provides: "Canonical OKLCH→sRGB→WCAG ratio computation (records the audited number)"
      contains: "0.2126"
  key_links:
    - from: "scripts/contrast-ratio.mjs computed ratio for oklch(0.72 0 0)"
      to: "the --color-muted PASS row in 04-A11Y-AUDIT.md"
      via: "computed (not estimated) ratio recorded in the table"
      pattern: "color-muted"
---

<objective>
The phase deliverable: complete and sign off the manual `04-A11Y-AUDIT.md`, and run the full
phase gate green. This is where QUAL-01 (real reflow), QUAL-02 (real AA contrast + visible
focus), and QUAL-03 (LCP note) are PROVEN by the mechanisms jsdom/axe cannot: a computed
contrast-ratio table, a responsive-width walk, and a keyboard walk.

Depends on Plans 02 (token+sweep), 03 (skip link/landmark/structural asserts), and 04 (resource
hints) all being merged — you are auditing the FIXED site, not the pre-fix site.

This plan has a checkpoint: the responsive-width walk and visible-focus keyboard walk require a
real browser (`pnpm dev`), which only the user can perform. The agent automates everything it
can first (computes the canonical ratios, fills the contrast table, runs the full gate, drafts
the walk grids), then the user confirms the visual/keyboard walk and signs off.

Purpose: turn "tests are green" into "the release-readiness audit is signed off with computed
numbers." Output: a completed `04-A11Y-AUDIT.md` (status: signed-off) + a reusable contrast
script + a green `pnpm test && pnpm check && pnpm build`.

BINDING: the contrast table must record COMPUTED ratios from the script — never the ~estimates
carried in the planning docs (RESEARCH §Sources tertiary). axe green is NOT contrast proof.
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
@.planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md
@src/app.css

<interfaces>
<!-- WCAG ratio = (L_lighter+0.05)/(L_darker+0.05); L = sRGB relative luminance (linearized,
     Rec.709 weights) — NOT an OKLCH lightness difference (RESEARCH §Contrast Math / Don't Hand-Roll). -->
Tokens/backgrounds to compute (all on bg-neutral-950 = oklch(0.16 0 0)):
  - --color-muted: oklch(0.72 0 0)   (expected ~7.82:1 — must clear 4.5:1)
  - text-neutral-400 (watch meta)    (expected ~6.95:1 PASS)
  - text-neutral-300 (body copy)     (expected ~12:1 PASS)
  - the 8 --color-cat-* accents (from src/app.css @theme — pre-verified ≥4.5:1; re-record)
Documented EXCEPTIONS (D-02 — record, do NOT "fix"):
  - disabled arrow buttons (disabled:opacity-40) — disabled control, WCAG-exempt
  - edge-fade gradients + chevron glyphs + scroll cue — aria-hidden decorative
Routes to walk (375/768/1280): /, /watch/[id], /work, /work/[category], /about, /press,
  /contact, /pbs-american-portrait
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Compute canonical contrast ratios and fill the contrast table</name>
  <read_first>
    - src/app.css (the live --color-muted value + the 8 --color-cat-* values to compute)
    - .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md (the scaffolded Contrast Ratio Table to fill)
    - .planning/phases/04-responsive-accessibility/04-RESEARCH.md §Contrast Math + §Don't Hand-Roll (the exact luminance formula; do NOT subtract OKLCH lightness)
  </read_first>
  <action>
    1. Create `scripts/contrast-ratio.mjs` — a small node script that converts an
       `oklch(L C H)` triple to linear sRGB, computes Rec.709 relative luminance
       (`0.2126*r + 0.7152*g + 0.0722*b` on clamped linear channels), and prints the WCAG
       ratio `(max(L1,L2)+0.05)/(min(L1,L2)+0.05)` against `oklch(0.16 0 0)` (neutral-950).
       It must accept (or hardcode) the token list above and print one line per token:
       `oklch(...) vs neutral-950: N.NN:1 PASS|FAIL`. Use the standard OKLab→linear-sRGB matrix
       (RESEARCH §Don't Hand-Roll). This is the canonical source for the audited numbers.
    2. Run `node scripts/contrast-ratio.mjs` and capture the output.
    3. Fill the `## Contrast Ratio Table` in `04-A11Y-AUDIT.md` with the COMPUTED ratios (not
       the planning-doc estimates). For each row mark PASS (≥4.5:1 normal / ≥3:1 large+UI) or
       EXCEPTION (disabled/decorative, with rationale). The `--color-muted` row MUST show its
       computed ratio and PASS. Confirm `text-neutral-500` no longer appears anywhere (Plan 04-02
       swept it) — if any survives, STOP and flag it (the sweep is incomplete).
    4. Fill the `## Documented Exceptions (D-02)` section: disabled arrow buttons, aria-hidden
       edge-fade gradients, aria-hidden chevron glyphs, scroll cue — each with the WCAG rationale.
  </action>
  <verify>
    <automated>cd michelle_ngo_seven && node scripts/contrast-ratio.mjs && grep -q 'color-muted' .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md && grep -qE ':1' .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md && (grep -r 'text-neutral-500' src/ | wc -l | grep -qx '0')</automated>
  </verify>
  <acceptance_criteria>
    - `scripts/contrast-ratio.mjs` exists and contains `0.2126` (the luminance red weight — proves real luminance math, not lightness subtraction)
    - `node scripts/contrast-ratio.mjs` prints a ratio for `oklch(0.72 0 0)` that is ≥4.5 (expected ~7.8)
    - The Contrast Ratio Table in 04-A11Y-AUDIT.md has the `--color-muted` row filled with a computed `N.NN:1` value marked PASS
    - The 8 `--color-cat-*` rows are filled with computed ratios
    - `## Documented Exceptions (D-02)` lists disabled buttons + aria-hidden decoratives with rationale
    - `grep -r 'text-neutral-500' src/` returns 0 (sweep confirmed complete)
  </acceptance_criteria>
  <done>contrast-ratio.mjs computes canonical WCAG ratios; the contrast table is filled with computed (not estimated) numbers; --color-muted PASSes; exceptions documented; no text-neutral-500 survives.</done>
</task>

<task type="auto">
  <name>Task 2: Run the full phase gate and draft the responsive + keyboard walk grids</name>
  <read_first>
    - .planning/phases/04-responsive-accessibility/04-VALIDATION.md §Sampling Rate (phase gate = test && check && build + signed audit)
    - .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md (the Responsive Width Walk + Keyboard Walk sections to draft)
  </read_first>
  <action>
    1. Run the full phase gate and capture results: `pnpm test && pnpm check && pnpm build`.
       All three must be green (build proves prerender-safety under adapter-static). If any
       fails, STOP and report — do not sign off.
    2. In `04-A11Y-AUDIT.md`, pre-fill the structural/static facts the agent CAN confirm without
       a browser, leaving the visual cells for the user's checkpoint:
       - Responsive Width Walk: note the responsive Tailwind classes present per surface
         (cards `w-[70vw] sm:w-64 md:w-72 lg:w-80`, grids `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`,
         chip row `overflow-x-auto scroll-px-4`, arrows `hidden md:flex`) as the class-presence
         proxy; mark each route's visual cells `⬜ pending user walk`.
       - Keyboard Walk: confirm from source that the skip link is first focusable + `main#main`
         exists + every interactive control carries the shared focus-ring string + arrow buttons
         disable+`tabindex=-1` at extremes + chips are `aria-pressed` buttons; mark the
         visible-focus/real-tab cells `⬜ pending user walk`.
       - LCP note (QUAL-03): record that home renders 0 iframes and watch keeps lazy + preconnect;
         real LCP measurement deferred to Phase 5 (no Lighthouse this phase).
    3. Leave the audit `status: scaffolded` until the checkpoint passes (Task 3 flips it).
  </action>
  <verify>
    <automated>cd michelle_ngo_seven && pnpm test && pnpm check && pnpm build</automated>
  </verify>
  <acceptance_criteria>
    - `pnpm test` exits 0, `pnpm check` exits 0, `pnpm build` exits 0 (full gate green)
    - 04-A11Y-AUDIT.md Responsive Width Walk lists all 8 routes with class-presence proxies filled and visual cells marked pending
    - 04-A11Y-AUDIT.md Keyboard Walk has the source-confirmable facts filled (skip-link-first, main#main, focus-ring, disabled arrows, aria-pressed chips)
    - The LCP deferral note is present under QUAL-03
  </acceptance_criteria>
  <done>Full phase gate green; responsive + keyboard walk grids drafted with all agent-confirmable facts; visual/keyboard cells await the user checkpoint.</done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <name>Checkpoint: Browser responsive-width walk + visible-focus keyboard walk</name>
  <action>PAUSE for the user. Present the what-built summary and the how-to-verify steps below; the user runs the real-browser responsive + keyboard walk (jsdom/axe cannot prove reflow or visible focus). Do not proceed to Task 3 sign-off until the user replies per the resume-signal.</action>
  <what-built>
    The full Phase 4 a11y/responsive hardening: --color-muted contrast sweep, global skip link +
    <main> landmark, scroll-px-4 cleanup, watch-page resource hints, and structural axe asserts
    across the suite. `pnpm test && pnpm check && pnpm build` are green and the contrast table is
    filled with computed WCAG ratios. What remains is the real-browser verification jsdom cannot
    do: actual reflow at mobile/tablet/desktop and visible-focus keyboard traversal.
  </what-built>
  <how-to-verify>
    1. Start the dev server: `pnpm dev` (note the printed localhost URL).
    2. RESPONSIVE WALK — open DevTools device toolbar and visit each route at 375px, 768px,
       1280px: `/`, `/watch/<any-id>`, `/work`, `/work/<a-category-slug>`, `/about`, `/press`,
       `/contact`, `/pbs-american-portrait`. At each width confirm: NO horizontal scrollbar, NO
       clipped/cut-off content (carousel cards, cinematic title bands, /work chip row,
       watch metadata, mobile menu). Note any overflow you see.
    3. KEYBOARD WALK — on `/`, press Tab from the very top: confirm the FIRST Tab focus is the
       "Skip to main content" link (visible white pill, top-left), Enter jumps past the nav to
       the content. Continue tabbing: nav links → carousel cards (each row, visible white double
       ring) → carousel arrow buttons (skipped when disabled at an extreme) → on `/work` the
       category chips (visible focus, Space/Enter toggles the filter) → footer links. Confirm a
       visible focus ring at every stop and a logical order with no trap.
    4. Reply "approved" if reflow is clean and the keyboard walk passes at every stop. If
       anything overflows or a focus ring is missing, describe the route + width + element so the
       fix can be planned (gap-closure).
  </how-to-verify>
  <resume-signal>Type "approved" (sign-off) or describe the overflow/focus issues found.</resume-signal>
</task>

<task type="auto">
  <name>Task 3: Record the walk results and sign off the audit</name>
  <read_first>
    - .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md (fill the pending cells with the user's checkpoint results)
  </read_first>
  <action>
    1. Fill the pending visual cells in the Responsive Width Walk and the visible-focus cells in
       the Keyboard Walk with the user's checkpoint results (PASS, or the fix applied if the user
       reported an overflow that was corrected — a correction would be its own follow-up edit and
       re-walk; if so, note it).
    2. If the user reported NO issues ("approved"), mark every walked cell PASS.
    3. Flip the audit trailer to `status: signed-off` and add a one-line sign-off note with the
       date and that `pnpm test && pnpm check && pnpm build` were green at sign-off.
    4. Final confirmation grep: the four section headings still present, --color-muted PASS row
       present, exceptions documented, status signed-off.
  </action>
  <verify>
    <automated>cd michelle_ngo_seven && grep -q 'status: signed-off' .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md && grep -q '## Contrast Ratio Table' .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md && grep -q '## Keyboard Walk' .planning/phases/04-responsive-accessibility/04-A11Y-AUDIT.md && pnpm test && pnpm check && pnpm build</automated>
  </verify>
  <acceptance_criteria>
    - 04-A11Y-AUDIT.md contains `status: signed-off`
    - All four sections (Contrast Ratio Table, Responsive Width Walk, Keyboard Walk, Documented Exceptions) are filled (no remaining ⬜ pending in walked cells)
    - The sign-off note records the green gate
    - `pnpm test && pnpm check && pnpm build` exits 0
  </acceptance_criteria>
  <done>04-A11Y-AUDIT.md is complete and signed off with computed contrast ratios + user-confirmed reflow + keyboard walk; full gate green.</done>
</task>

</tasks>

<verification>
- Contrast table: computed WCAG ratios (from scripts/contrast-ratio.mjs), every pair PASS or documented EXCEPTION; --color-muted PASS.
- Responsive walk: all 8 routes × 375/768/1280 recorded clean (user-confirmed) + class-presence proxies.
- Keyboard walk: skip-link-first, visible focus, logical order across nav/carousels/chips/footer (user-confirmed) + source facts.
- `pnpm test && pnpm check && pnpm build` green.
- 04-A11Y-AUDIT.md status: signed-off.
</verification>

<success_criteria>
- Manual audit artifact complete with COMPUTED (not estimated) contrast ratios.
- QUAL-01 reflow + QUAL-02 visible-focus proven by the user walk; QUAL-02 contrast proven by the table; QUAL-03 LCP note recorded.
- Reusable scripts/contrast-ratio.mjs committed.
- Full phase gate green; audit signed off.
</success_criteria>

<output>
After completion, create `.planning/phases/04-responsive-accessibility/04-05-SUMMARY.md`.
</output>
