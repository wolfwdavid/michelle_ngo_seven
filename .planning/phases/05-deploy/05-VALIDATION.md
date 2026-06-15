---
phase: 5
slug: deploy
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-06-15
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Deploy phase: validation is shell/CLI assertions over the build artifact + CI/Pages
> state, plus external (DNS/HTTPS) verifications that are inherently post-cutover/manual.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Shell assertions + `scripts/test-prerender-coverage.mjs` (no unit-test framework) |
| **Config file** | none — build + node script are the harness |
| **Quick run command** | `BASE_PATH='' pnpm build && node scripts/test-prerender-coverage.mjs` |
| **Full suite command** | `BASE_PATH='' pnpm build && node scripts/test-prerender-coverage.mjs && test -f build/CNAME && grep -q michellengo.net build/CNAME` |
| **Estimated runtime** | ~10 seconds (build ~6s) |

---

## Sampling Rate

- **After every task commit:** Run quick build + prerender-coverage check where the task touched build/config.
- **After every plan wave:** Run the full suite command.
- **Before `/gsd:verify-work`:** Full build green; CI run on `main` succeeded; live HTTPS check passes (post-cutover).
- **Max feedback latency:** ~10 seconds (local); CI/DNS latency is external and tracked separately.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| (planner fills) | | | DEPL-01/02/03 | build / shell / gh-api | | | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

*Existing infrastructure (adapter-static build + `scripts/test-prerender-coverage.mjs`) covers local validation. No test framework install needed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Site live at `https://michellengo.net` | DEPL-03 | Requires external DNS propagation + GitHub TLS cert issuance (~24h) outside repo control | `curl -sSI https://michellengo.net` returns 200 and serves the new home |
| Apex DNS records at registrar | DEPL-03 | DNS managed at domain registrar, not in repo | Verify 4× A + 4× AAAA records point to GitHub Pages IPs |
| GitHub Pages "Enforce HTTPS" | DEPL-03 | Toggle only available after cert provisioned | Pages settings show Enforce HTTPS enabled |

*Planner refines; some rows become automated via `gh api` / `curl` once remote+Pages exist.*

---

## Validation Sign-Off

- [ ] All tasks have automated verify or are flagged Manual-Only with reason
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references (none expected)
- [ ] No watch-mode flags
- [ ] Feedback latency < ~10s local
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
