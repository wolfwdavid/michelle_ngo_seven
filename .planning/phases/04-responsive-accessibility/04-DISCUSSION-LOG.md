# Phase 4: Responsive & Accessibility - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-14
**Phase:** 04-responsive-accessibility
**Areas discussed:** Verification approach, Carousel keyboard model, Contrast fix scope, Watch-page embed / LCP

---

## Gray Area Selection

| Option | Description | Selected |
|--------|-------------|----------|
| Verification approach | How to prove AA contrast + keyboard nav pass | ✓ |
| Carousel keyboard model | Plain tabbing vs roving-tabindex + arrow keys | ✓ |
| Contrast fix scope | One flagged item vs full muted-text sweep | ✓ |
| Watch-page embed / LCP | Direct lazy iframe vs click-to-play facade | ✓ |

**User's choice:** All four areas.

---

## Verification Approach

| Option | Description | Selected |
|--------|-------------|----------|
| vitest-axe + manual checklist | jest-axe asserts on existing vitest tests + documented manual checklist; reuse 168-test harness, no new infra | ✓ |
| Playwright + axe + Lighthouse | Real-browser E2E + Lighthouse CI budgets; most rigorous, new tooling weight | |
| Manual checklist only | No new automated a11y deps; thorough manual audit | |

**User's choice:** vitest-axe + manual checklist → **D-01**

| Option | Description | Selected |
|--------|-------------|----------|
| AA on text + interactive, document exceptions | 4.5:1 text / 3:1 large+UI; decorative/disabled documented | ✓ |
| Hard zero-violation gate | 0 axe violations everywhere, no exceptions | |

**User's choice:** Pragmatic AA with documented exceptions → **D-02**

---

## Carousel Keyboard Model

| Option | Description | Selected |
|--------|-------------|----------|
| Keep plain tabbing + add skip link | Cards stay natural tab-stops; add 'Skip to main content'; honors Phase 2 no-roving-tabindex | ✓ |
| Roving tabindex + arrow keys | One stop per row, arrows move/scroll; reverses Phase 2 decision, adds complexity | |
| Plain tabbing, no skip link | Leave model as-is, just verify | |

**User's choice:** Keep plain tabbing + add skip link → **D-04**

| Option | Description | Selected |
|--------|-------------|----------|
| Just one global skip link | Single 'Skip to main content' past nav | ✓ |
| Skip link + skip-the-carousels | Also bypass the ~56 card stops to footer | |

**User's choice:** One global skip link only → **D-05**

---

## Contrast Fix Scope

| Option | Description | Selected |
|--------|-------------|----------|
| Full muted-text sweep + token | Audit all neutral-400/500/600 text, standardize to one AA-safe --color-muted token | ✓ |
| Fix only the flagged item | Just bump VideoCard uploader meta neutral-500→400 | |

**User's choice:** Full muted-text sweep + token → **D-07**

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, lighten/adjust as needed | Muted greys may visibly lighten to pass AA; dark look preserved | ✓ |
| Preserve look, exceptions instead | Keep palette; enlarge/bold or document exceptions | |

**User's choice:** Slight visual changes acceptable → **D-08**

---

## Watch-Page Embed / LCP

| Option | Description | Selected |
|--------|-------------|----------|
| Keep direct lazy iframe (D-33) | Home has zero iframes; /watch lazy iframe sufficient; no click friction; verify + preconnect | ✓ |
| Add click-to-play facade | Poster + play button swaps in iframe; lighter payload but adds a click, reverses D-33 | |

**User's choice:** Keep direct lazy iframe → **D-09**

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, preconnect Vimeo + YouTube | preconnect/dns-prefetch player origins on watch head | ✓ |
| No resource hints | Rely on loading="lazy" alone | |

**User's choice:** Add preconnect hints → **D-10**

---

## Closing

| Option | Description | Selected |
|--------|-------------|----------|
| Create context | Lock all decisions and write CONTEXT.md | ✓ |
| Discuss responsive more | Talk breakpoints/mobile menu/layouts first | |

**User's choice:** Create context (QUAL-01 responsive locked as audit-driven, D-03).

## Claude's Discretion

- vitest-axe wiring details, manual checklist format.
- Exact `--color-muted` OKLCH value/naming; optional muted-strong split.
- Skip-link styling + `#main` target + mount point in `+layout.svelte`.
- Which CDN hostnames to preconnect beyond the two player origins.
- Specific overflow fixes found during the responsive walk; reduced-motion extension.

## Deferred Ideas

- Playwright/axe E2E + Lighthouse CI budgets (consider near Phase 5).
- Click-to-play facade on /watch (revisit only if LCP regresses post-launch).
- Roving-tabindex / arrow-key carousel traversal.
- v2 hover-preview autoplay and other v2 items.
