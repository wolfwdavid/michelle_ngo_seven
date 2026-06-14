# Phase 4: Responsive & Accessibility - Context

**Gathered:** 2026-06-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Harden the **already-built** `michelle_ngo_seven` site so it (1) reflows cleanly from
mobile to desktop with no horizontal overflow or clipped content, (2) is fully
keyboard-navigable with visible focus, (3) meets WCAG AA color contrast, and (4) keeps
video embeds lazy so they do not block carousel scroll or harm LCP. Covers QUAL-01,
QUAL-02, QUAL-03.

**Critical framing — this is an audit + fix + verify pass, not new feature work.** Every
surface already exists and builds/tests green (home carousels, /watch, /work + chip filter,
About/Press/Contact, global nav/footer). The codebase already carries strong a11y
foundations from Phases 1–3:
- `focus-visible:ring-2 ring-white ring-offset-2` on every interactive element.
- `loading="lazy"` on the `/watch` iframe; home carousels render **zero** iframes.
- `prefers-reduced-motion` honored in the carousel; arrow buttons manage `tabindex`/`disabled`.
- The 8 `--color-cat-*` accent tokens were engineered for ≥4.5:1 on `bg-neutral-950`.

This phase closes the **known, deliberately-deferred a11y debts** and **proves** the
criteria with automated + manual checks. No new pages, no new features, no roving-tabindex
rebuild.

</domain>

<decisions>
## Implementation Decisions

### Verification approach (how we PROVE the gates)
- **D-01:** Add **vitest-axe (jest-axe) assertions to the existing component/route vitest
  tests** — assert 0 axe violations on rendered output — **plus a documented manual
  checklist** (keyboard walk, contrast-ratio table, responsive widths). Reuse the current
  ~168-test harness; **no new browser/E2E infra** (no Playwright, no Lighthouse CI in this
  phase).
- **D-02:** Pass bar = **pragmatic WCAG AA**: enforce 4.5:1 on normal text, 3:1 on large
  text and on UI components/interactive controls. **Decorative / disabled states are
  allowed exceptions but must be explicitly documented** in the audit (not silently
  skipped). Not a blanket "zero-violation-no-exceptions" gate.
- **D-03:** QUAL-01 responsive is **audit-driven**: walk every route at mobile / tablet /
  desktop widths, fix any horizontal overflow or clipped/cut-off content where found (card
  widths, cinematic title bands, /work chip row wrap/scroll, watch metadata, mobile menu).
  **No wholesale layout redesign** — existing Tailwind responsive classes stay unless they
  demonstrably break.

### Carousel & keyboard navigation
- **D-04:** **Keep the current plain-tabbing model** — each carousel card stays a natural
  Tab stop (already WCAG-conformant). **Do NOT introduce roving-tabindex / arrow-key card
  traversal** (honors the explicit Phase 2 anti-pattern decision). Verify focus order and
  visible focus across all 8 rows and every route instead.
- **D-05:** Add **one global "Skip to main content" link** at the top of the layout that
  jumps past the nav to the main content. **No per-section / "skip the carousels"
  affordance** — a single skip link is sufficient for AA.
- **D-06:** The /work chip filter row and the restyled About/Press/Contact pages (deferred
  from Phase 3) get the **same keyboard + focus + contrast pass** as everything else —
  chips must be reachable, operable, and show visible focus; the chip row must remain
  usable (wrap or horizontally scroll) on narrow screens without overflow.

### Contrast remediation
- **D-07:** **Full muted-text sweep, not a one-line fix.** Audit every `text-neutral-400 /
  -500 / -600` (and similar low-contrast) text usage across all routes/components.
  Standardize the failing "muted/secondary text" role to a **single AA-safe value via a
  semantic token** (e.g. a `--color-muted` ≈ `neutral-400`-class lightness that clears
  4.5:1 on `neutral-950`) and apply it everywhere muted text appears. This subsumes the
  Phase 2 flagged item (`VideoCard.svelte:66` uploader meta `neutral-500` ~3.1:1).
- **D-08:** **Slight visual changes to hit AA are acceptable.** Muted greys may get visibly
  lighter; low-contrast disabled/decorative states may shift to pass. The cinematic dark
  aesthetic is preserved, but exact grey values are allowed to change to meet contrast.

### Watch-page embed / LCP (QUAL-03)
- **D-09:** **Keep the direct lazy iframe** on `/watch/[id]` — do **NOT** add a
  click-to-play facade (upholds Phase 3 **D-33**). Rationale: the home/carousel surface
  has zero iframes so LCP there is already protected; `/watch` is intentional playback
  where one click of friction on the "killer feature" is worse than a marginally lighter
  initial payload. Verify `loading="lazy"` stays intact.
- **D-10:** **Add resource hints** (`preconnect` / `dns-prefetch`) to the player origins —
  `player.vimeo.com` and `www.youtube.com` (+ their asset CDNs as needed) — on the watch
  page head so the lazy iframe establishes its connection faster once playback begins.
  Cheap responsiveness/LCP win that does not change the embed behavior.

### Claude's Discretion
- Exact vitest-axe wiring (which routes get axe asserts, shared test helper vs per-file)
  and the precise structure/format of the manual audit checklist artifact.
- The exact OKLCH/lightness value and naming of the `--color-muted` token, and whether to
  also formalize a `--color-muted-strong` for body vs meta — as long as muted text clears
  4.5:1.
- Skip-link implementation details (visually-hidden-until-focus styling, the `#main`
  target id, where it mounts in `+layout.svelte`).
- Which exact CDN/asset hostnames to preconnect beyond the two player origins.
- Any specific overflow fixes discovered during the responsive walk (card width tweaks,
  chip-row wrap vs scroll on mobile, title-band padding at small widths).
- Whether to extend `prefers-reduced-motion` coverage to any newly-touched animated
  surfaces found during the audit.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external specs/ADRs exist in this project — requirements live in the planning docs
below, and the inherited components carry inline decision comments that are the de-facto
contracts to preserve. This phase **must not break** those documented contracts.

### Requirements & roadmap
- `.planning/ROADMAP.md` §"Phase 4: Responsive & Accessibility" — goal + 4 success criteria
- `.planning/REQUIREMENTS.md` — QUAL-01 (responsive), QUAL-02 (keyboard-nav + AA contrast),
  QUAL-03 (lazy embeds, no LCP harm) acceptance language

### Known a11y debt flagged FOR this phase (must close)
- `.planning/phases/02-carousel-home/02-UI-REVIEW.md` — "Top 3 Priority Fixes": the
  `text-neutral-500` uploader-meta contrast item (subsumed by D-07) and the
  `[scroll-padding-inline:1rem]` arbitrary-spacing note (`CarouselRow.svelte:150`).
- `.planning/phases/02-carousel-home/02-UI-SPEC.md` — `_seven` token/visual contract +
  Accessibility Contract (the source that flags neutral-500 → neutral-400 for Phase 4).
- `.planning/phases/03-watch-pages/03-CONTEXT.md` §Deferred — explicitly punts a11y
  hardening of the /work chip row and restyled About/Press/Contact to Phase 4 (D-06 here).

### Surfaces to audit/fix (inherited, all currently green)
- `src/lib/components/CarouselRow.svelte` — keyboard nav, focus, edge fades, reduced-motion,
  `[scroll-padding-inline:1rem]` cleanup; the signature keyboard surface (D-04, D-05).
- `src/lib/components/VideoCard.svelte` — focus ring + uploader-meta contrast (D-07);
  `loading` eager/lazy split.
- `src/lib/components/CategoryChips.svelte` — /work chip filter a11y + contrast (D-06).
- `src/lib/components/CategoryTag.svelte` + `categoryAccent.ts` — accent tokens (already AA).
- `src/lib/components/TopNav.svelte` + `MobileMenu.svelte` + `Footer.svelte` — nav/menu
  keyboard + responsive; skip-link target chrome.
- `src/routes/+layout.svelte` — where the global "Skip to main content" link mounts (D-05).
- `src/routes/watch/[id]/+page.svelte` — keep lazy iframe (D-09) + add preconnect hints (D-10).
- `src/routes/about|press|contact/+page.svelte` + `src/routes/work/+page.svelte` — restyled
  pages + chip filter responsive/contrast pass (D-06).
- `src/app.css` — `@theme` block; add the semantic `--color-muted` token (D-07).

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **Established focus pattern**: every interactive element already uses
  `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white
  focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950`. Reuse this exact
  string for the new skip link and any control found missing it — do not invent a second
  focus style.
- **Tailwind v4 `@theme` token system** (`src/app.css`): a `--color-foo` variable
  auto-generates `text-foo`/`bg-foo` utilities. The `--color-muted` semantic token (D-07)
  drops into this existing block — same mechanism as the 8 `--color-cat-*` tokens.
- **Existing vitest harness** (~168 tests, `page.test.ts` per route + `*.test.ts` per
  component): vitest-axe asserts (D-01) attach to these existing render tests rather than a
  new framework. The Phase 2 "Wave 0 author tests first" precedent applies.
- **`categoryAccent.ts`** OKLCH accents already pass AA (engineered ≥4.5:1) — they are NOT
  the contrast problem; the muted neutrals are.

### Established Patterns
- **Responsive utilities already in place**: cards `w-[70vw] sm:w-64 md:w-72 lg:w-80`;
  grids `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`; arrows `hidden md:flex` (touch-scroll
  on mobile). The audit verifies/repairs these, does not replace them (D-03).
- **SSR/prerender-safe DOM access**: all routes prerender (adapter-static); the carousel
  touches DOM only inside `$effect`/handlers. Any a11y fix must stay prerender-safe (no
  window/document at module scope) — same constraint as Phase 2.
- **Base-path-safe links** via `$app/paths` `base`; preconnect `<link>`s (D-10) go in
  `<svelte:head>` and point at absolute external origins (not base-path affected).
- **Inline decision comments** head every component; update them to record Phase 4 changes
  (the project's de-facto changelog/contract pattern).

### Integration Points
- Global skip link mounts in `src/routes/+layout.svelte`, targeting a `#main` (or
  `<main>`) landmark that wraps page content (D-05).
- `--color-muted` token added once in `src/app.css @theme`, then `text-muted` replaces the
  failing `text-neutral-500`/`-600` text instances site-wide (D-07).
- Preconnect/dns-prefetch `<link>`s added to `src/routes/watch/[id]/+page.svelte`
  `<svelte:head>` (D-10).
- Every change pairs with a test update in the matching `*.test.ts` (vitest-axe + assertion
  updates), per the Phase 2/3 test-alongside precedent.

</code_context>

<specifics>
## Specific Ideas

- Treat this like a **release-readiness audit**: the deliverable is "every route proven
  responsive + keyboard-operable + AA, with a documented checklist and green axe asserts,"
  not a redesign. If it already passes, prove it and move on; only touch what fails.
- The carousel keyboard experience should stay **simple and predictable** (tab through
  cards, native scroll, visible focus) — explicitly NOT a custom roving-tabindex widget.
- Muted text should read as **one consistent secondary tone** across the site after the
  sweep, not a scatter of neutral-400/500/600 — fold it into a single semantic token.

</specifics>

<deferred>
## Deferred Ideas

- **Playwright / axe-core E2E + Lighthouse CI performance budgets** — not this phase
  (D-01 chose the lighter vitest-axe + manual route). A real-browser a11y/perf gate could
  be added later, ideally around Phase 5 deploy.
- **Click-to-play iframe facade on /watch** — rejected for v1 (D-09 / Phase 3 D-33). Revisit
  only if /watch LCP measurably regresses post-launch.
- **Roving-tabindex / arrow-key carousel traversal** — deliberately out (D-04). Reconsider
  only if real keyboard-user feedback asks for it.
- **Hover-preview autoplay** (HOME-V2-01) and other v2 items remain v2 — unaffected here.

</deferred>

---

*Phase: 04-responsive-accessibility*
*Context gathered: 2026-06-14*
