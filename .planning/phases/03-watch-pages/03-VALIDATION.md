---
phase: 3
slug: watch-pages
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-06-14
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (Svelte component tests via `@testing-library/svelte` / `vitest-browser-svelte`, per existing `*.page.test.ts`) |
| **Config file** | `vite.config.ts` / `vitest.config.ts` (existing — confirm during Wave 0) |
| **Quick run command** | `pnpm test:unit -- run` |
| **Full suite command** | `pnpm test` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test:unit -- run`
- **After every plan wave:** Run `pnpm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

> Populated by gsd-planner against final task IDs. Each row maps a task to its automated proof.

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 3-XX-XX | XX | N | CONT-03 / PAGE-01..04 | component | `pnpm test:unit -- run` | ✅ / ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Confirm vitest config + test runner scripts present in `package.json` (research indicates existing `*.page.test.ts` already run)
- [ ] Add/extend test stubs for the new Work category-chip filter (PAGE-02) behavior
- [ ] Shared test fixtures for `videos.json` records (if not already present)

*If existing infrastructure covers all phase requirements, mark wave_0_complete and proceed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Vimeo/YouTube iframe actually plays selected video | CONT-03 | iframe network/player behavior not exercised in jsdom/component test | `pnpm dev`, open `/watch/<slug>`, confirm correct embed loads and plays with title + metadata |
| Cinematic title-band visual matches UI-SPEC | PAGE-01/03/04 | Visual fidelity not assertable in unit tests | Manual visual diff against `03-UI-SPEC.md` for About/Press/Contact + Work |

*Remaining phase behaviors have automated component-level verification.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
