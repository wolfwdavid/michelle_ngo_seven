---
phase: "05"
plan: "02"
subsystem: "deploy"
tags: ["github-pages", "ci", "branch-rename", "remote", "pages-enable"]
dependency_graph:
  requires: ["05-01"]
  provides: ["DEPL-02"]
  affects: ["05-03"]
tech_stack:
  added: []
  patterns:
    - "GitHub Pages with Actions workflow source (build_type=workflow)"
    - "OIDC deploy via upload-pages-artifact@v3 + deploy-pages@v4"
    - "Branch rename master→main to align with workflow trigger on push:branches:[main]"
key_files:
  created: []
  modified: []
decisions:
  - "Branch renamed master→main (not a repo reset) — no force-push needed; remote had zero branches"
  - "Pages already existed (409 on POST); PUT used to set build_type=workflow"
  - "No custom domain set in this plan — cname=michellengo.net deferred to Plan 03"
metrics:
  duration_min: 3
  completed: "2026-06-15T19:27:23Z"
  tasks: 2
  files_changed: 1
---

# Phase 05 Plan 02: Repo Branch + Pages Deploy Summary

## One-liner

Renamed master→main, connected origin to wolfwdavid/michelle_ngo_seven, enabled Pages with build_type=workflow — first deploy.yml run completed success at https://wolfwdavid.github.io/michelle_ngo_seven/

## What Was Done

### Task 1: Reconcile branch master → main and connect the existing origin remote

**Prerequisites cleared:**
- `.planning/ui-reviews/.gitignore` was untracked — committed as `chore(planning): add ui-reviews scaffold with screenshot gitignore` to produce a clean working tree before the first push.

**Steps executed:**
1. `git branch -m master main` — local branch renamed
2. `git remote add origin https://github.com/wolfwdavid/michelle_ngo_seven.git` — existing public repo connected
3. `git push -u origin main` — branch pushed; `deploy.yml` trigger fired immediately (push to main)
4. `gh repo edit wolfwdavid/michelle_ngo_seven --default-branch main` — GitHub default branch set

**Verification:** `BRANCH_REMOTE_OK` printed; all four acceptance criteria passed.

### Task 2: Enable GitHub Pages with Actions workflow as source and confirm deploy run

**Steps executed:**
1. `gh api -X POST repos/wolfwdavid/michelle_ngo_seven/pages -f build_type=workflow` → 409 (Pages already existed on the public repo)
2. `gh api -X PUT repos/wolfwdavid/michelle_ngo_seven/pages -f build_type=workflow` → 204 (source set to workflow)
3. Checked runs: the push from Task 1 had already triggered `deploy.yml` — run id `27570831090` completed `success` in ~58 seconds.

**Verification:** `PAGES_DEPLOY_OK` printed; all acceptance criteria passed.

## Outcome Data

| Property | Value |
|----------|-------|
| Local branch | `main` (renamed from `master`) |
| Remote origin | `https://github.com/wolfwdavid/michelle_ngo_seven.git` |
| GitHub default branch | `main` |
| Pages build_type | `workflow` |
| Deploy run ID | `27570831090` |
| Deploy run conclusion | `success` |
| Deploy run duration | ~58s |
| Live Pages URL | `https://wolfwdavid.github.io/michelle_ngo_seven/` |
| Custom domain (cname) | `null` — set in Plan 03 |

## Deviations from Plan

### Auto-handled Issues

**1. [Rule 3 - Blocking] Untracked `.planning/ui-reviews/` prevented clean push**
- **Found during:** Task 1 pre-push working-tree check
- **Issue:** `.planning/ui-reviews/.gitignore` was untracked; `git status --porcelain` was non-empty; the plan required a clean tree before push
- **Fix:** Committed `chore(planning): add ui-reviews scaffold with screenshot gitignore` (commit `1f16d78`)
- **Files modified:** `.planning/ui-reviews/.gitignore`

**2. [Rule 1 - Adaptation] Pages 409 on POST — used PUT instead**
- **Found during:** Task 2 Pages enable
- **Issue:** `gh api -X POST .../pages` returned 409 "GitHub Pages is already enabled" — the repo was public and Pages was pre-configured
- **Fix:** Switched to `gh api -X PUT .../pages -f build_type=workflow` per the plan's documented 409 fallback path (plan text: "If it returns 409 (already exists), instead run PUT")
- **Files modified:** None

**3. [Rule 3 - Adaptation] Leading-slash path rewriting by Git Bash on Windows**
- **Found during:** Task 2 `gh api` call
- **Issue:** `gh api -X POST /repos/...` — Git Bash rewrote the leading `/repos/` as a filesystem path `C:/Program Files/Git/repos/...`
- **Fix:** Omitted the leading slash: `gh api -X POST repos/wolfwdavid/michelle_ngo_seven/pages` — standard `gh` behavior documented in error message

## Known Stubs

None. This plan is operational only (git + GitHub API operations); no UI components or data stubs exist.

## Self-Check: PASSED

- [x] `BRANCH_REMOTE_OK` printed — branch=main, origin connected, main pushed, GitHub default=main
- [x] `PAGES_DEPLOY_OK` printed — build_type=workflow, latest run conclusion=success
- [x] Live Pages URL non-empty: `https://wolfwdavid.github.io/michelle_ngo_seven/`
- [x] Commit `1f16d78` exists: `git log --oneline --all | grep 1f16d78` → confirmed
- [x] No AI-assistant mentions in any commit message
