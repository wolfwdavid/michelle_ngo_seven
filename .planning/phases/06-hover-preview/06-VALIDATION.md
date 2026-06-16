---
phase: 6
slug: hover-preview
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-06-16
---

# Phase 6 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest + @testing-library/svelte (`mount`/`unmount` from `svelte`) + vitest-axe |
| **Config file** | `vitest-setup-ui.ts` (single ui-project setup; registers vitest-axe) |
| **Quick run command** | `pnpm test src/lib/components/previewUrl.test.ts src/lib/components/VideoCard.test.ts` |
| **Full suite command** | `pnpm test` |
| **Estimated runtime** | ~quick: a few seconds; full suite ~existing 208-test baseline |

**jsdom limits:** no layout, no real media playback, no painted frames. Validation targets **structure, attributes, URL correctness, conditional presence, and gating logic** — NOT pixel playback (same posture as existing CarouselRow/VideoCard tests).

---

## Sampling Rate

- **After every task commit:** `pnpm test src/lib/components/previewUrl.test.ts src/lib/components/VideoCard.test.ts`
- **After every plan wave:** `pnpm test` (full suite — catches CarouselRow + watch-page non-regression)
- **Before `/gsd:verify-work`:** Full suite green AND `pnpm build` (prerender) green. The D-08 iframe-absence assertion is the hard gate.
- **Max feedback latency:** ~10 seconds (quick command)

---

## Per-Task Verification Map

| Task ID | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|-------------|-----------|-------------------|-------------|--------|
| W0 | 0 | HOVER-01 | unit | `pnpm test src/lib/components/previewUrl.test.ts` — Vimeo→`autoplay=1`+`muted=1`+`loop=1`; YouTube→`autoplay=1`+`mute=1`+`playsinline=1`+`loop=1`+`playlist=<id>` | ❌ W0 (new) | ⬜ pending |
| W0 | 0 | HOVER-01 | unit | `previewUrl.test.ts` — URL MERGES (preserves existing `?h=` hash, no double `?`) | ❌ W0 (new) | ⬜ pending |
| W0 | 0 | HOVER-04 | unit | `previewUrl.test.ts` — iterate fixtures, mute flag present for ALL videos | ❌ W0 (new) | ⬜ pending |
| W0 | 0 | D-08/QUAL-03 | component | `pnpm test ...VideoCard.test.ts` — mount with `preview:true`, assert `querySelectorAll('iframe').length === 0` (no hover fired) | ❌ W0 (extend) | ⬜ pending |
| W0 | 0 | HOVER-01 | component | `VideoCard.test.ts` — `vi.useFakeTimers()`, `pointerenter`/`focusin` + advance ≥500ms → iframe exists with built `src`; `pointerleave`/`focusout` + ≥150ms → removed | ❌ W0 (extend) | ⬜ pending |
| W0 | 0 | HOVER-02 | component | `VideoCard.test.ts` — mount `preview:false`, pointerenter + advance → 0 iframes ever | ❌ W0 (extend) | ⬜ pending |
| W0 | 0 | HOVER-02 | component | `CarouselRow.test.ts` — stub `matchMedia` reduced-motion=true → cards get `preview=false` (0 iframes after simulated hover) | ❌ W0 (extend) | ⬜ pending |
| W0 | 0 | HOVER-03 | component | `CarouselRow.test.ts` — stub `(hover:hover)` false → `preview=false`, single `<a href=/watch/[id]>` per card intact | ❌ W0 (extend) | ⬜ pending |
| W0 | 0 | HOVER-03 | smoke | `pnpm build` (prerender) green — no `window` at module/script scope | ✅ existing | ⬜ pending |
| W0 | 0 | A11y non-regression | component | `VideoCard.test.ts` — active preview iframe `aria-hidden` + `tabindex=-1`; single `<a>`; axe structural (contrast off, iframes:false) | ❌ W0 (extend) | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/lib/components/previewUrl.test.ts` — new; covers HOVER-01 (param correctness + merge) and HOVER-04 (always muted); pure helper, no mount (mirror `_pressCredits.test.ts` idiom)
- [ ] Extend `src/lib/components/VideoCard.test.ts` — D-08 (iframe absent until intent even with `preview:true`), HOVER-01 (intent→iframe via fake timers), HOVER-02 (`preview:false` never arms), a11y (aria-hidden/tabindex/single-anchor)
- [ ] Extend `src/lib/components/CarouselRow.test.ts` — HOVER-02 (reduceMotion→`preview` false) + HOVER-03 (hover-capability false→`preview` false); `matchMedia` already stubbed here
- [ ] Framework install: none — Vitest + testing-library + vitest-axe already present

*Note: `previewUrl.ts` helper recommended so HOVER-01/04 URL logic is unit-testable without a mount. If the URL builder stays inline in VideoCard, those param assertions move into VideoCard.test.ts against the rendered iframe `src`.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Embed actually plays muted video on real hover | HOVER-01/04 | jsdom has no media playback; only a real browser proves frames render + audio is silent | On home, hover a card ≥500ms → video plays muted in-place; confirm no audio; move away → poster returns |
| No layout shift / no black flash during swap | D-02/D-04 | jsdom has no layout; needs real paint | Hover several cards; confirm poster holds until playable, swap causes no row jump or clipping |
| Touch device tap-navigates with no preview | HOVER-03 | Requires a real touch/no-hover device | On phone/tablet, tap a card → goes to watch page; no preview, no stuck overlay |
| Reduced-motion suppresses preview | HOVER-02 | Needs real OS/browser reduced-motion setting | Enable OS reduce-motion; hover cards → no preview ever, click still navigates |

---

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references (previewUrl.test.ts + VideoCard/CarouselRow extensions)
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
