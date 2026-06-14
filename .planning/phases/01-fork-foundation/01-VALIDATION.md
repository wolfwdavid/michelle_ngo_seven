---
phase: 1
slug: fork-foundation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-06-14
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.1.5 (two projects: `data` = node, `ui` = jsdom) — copied from `_four` |
| **Config file** | `vite.config.ts` (inline `test.projects`) + `vitest-setup-ui.ts` |
| **Quick run command** | `pnpm test:data` |
| **Full suite command** | `pnpm test` (`vitest run --passWithNoTests`) |
| **Build command** | `pnpm build` (exit 0 = pass) |
| **Estimated runtime** | ~10–30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm check && pnpm test:data` (type-clean + fast data tests)
- **After every plan wave:** Run `pnpm test` + `pnpm build`
- **Before `/gsd:verify-work`:** `pnpm build` (exit 0) AND `pnpm test:build-fails` (PASS) AND `pnpm test` green AND `pnpm test:prerender` green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 1-01-* | 01 | 1 | (foundation) | smoke | `pnpm install && pnpm build` (exit 0) | ✅ copied | ⬜ pending |
| 1-01-* | 01 | 1 | CONT-01 | unit | `pnpm test:data` (schema/videos/categories tests) | ✅ copied | ⬜ pending |
| 1-01-* | 01 | 1 | CONT-01 | integration | `pnpm test:build-fails` (corrupt videos.json → build fails) | ✅ `scripts/test-build-fails.mjs` | ⬜ pending |
| 1-02-* | 02 | 1 | PAGE-05 | unit | `pnpm test` → `TopNav.test.ts`, `Footer.test.ts` | ✅ copied | ⬜ pending |
| 1-02-* | 02 | 1 | PAGE-05 | smoke | `grep "Michelle Ngo" build/index.html build/about/index.html` after build | ⚠️ ad-hoc grep | ⬜ pending |
| 1-* | — | — | (phase goal) | smoke | `pnpm test:prerender` (every route → index.html) | ✅ `scripts/test-prerender-coverage.mjs` | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `pnpm install` — pnpm 11.0.9 + Node 22 already present locally (engine-strict)
- [ ] All vitest projects, `test-build-fails.mjs`, and `test-prerender-coverage.mjs` copied wholesale from `_four` — no authoring needed

*Existing infrastructure (copied from `_four`) covers all phase requirements; no new test files must be authored.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| App runs and pages load with nav/footer visible | (phase goal) | Visual confirmation of dev server | `pnpm preview` → open home + an interior page, confirm nav + footer render |

*All other phase behaviors have automated verification.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
