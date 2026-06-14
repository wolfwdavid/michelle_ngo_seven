---
phase: 01-fork-foundation
plan: 02
subsystem: deploy-and-chrome
tags: [github-pages, deploy, pnpm, base-path, apex, page-05, prerender, verify-only]
requires:
  - "Building michelle_ngo_seven fork (Plan 01-01: pnpm build exits 0, build/ emitted)"
provides:
  - "Single push-to-main GitHub Actions workflow at root base path (BASE_PATH='') deploying build/ to Pages"
  - "CNAME-verify guard in the deploy artifact step (protects DEPL-03)"
  - "Verified global chrome (TopNav + MobileMenu + Footer) on every prerendered page (PAGE-05)"
affects: []
tech-stack:
  added: []
  patterns:
    - "Single apex deploy workflow: on push:main + workflow_dispatch, BASE_PATH='' for custom-domain root"
    - "build/CNAME existence check before upload-pages-artifact (DEPL-03 guard)"
    - "pnpm/action-setup@v4 (11.0.9) + Node 22 + pnpm install --frozen-lockfile in CI"
key-files:
  created: []
  modified:
    - ".github/workflows/deploy.yml (overwritten: apex root-base-path push-to-main workflow with CNAME guard)"
  deleted:
    - ".github/workflows/deploy-production.yml (redundant — apex pattern promoted into deploy.yml)"
decisions:
  - "Shipped ONE workflow (push-to-main, BASE_PATH='') per RESEARCH Open Question 1; dropped _four's subpath staging"
  - "svelte.config.js base path left unchanged (process.env.BASE_PATH ?? '') — apex root needs empty base"
  - "Task 2 was verify-only: PAGE-05 chrome was copied verbatim in Plan 01, confirmed here, not rewritten"
metrics:
  duration: "2 min"
  completed: "2026-06-14T17:55:35Z"
  tasks: 2
  files: 2
---

# Phase 1 Plan 02: Deploy Rewire & Chrome Verification Summary

Consolidated `_four`'s two-workflow deploy model (subpath staging `deploy.yml` + apex manual `deploy-production.yml`) into a single push-to-main GitHub Actions workflow that builds at the root base path (`BASE_PATH=''`) for the custom domain `michellengo.net`, retaining the `Verify CNAME in build artifact` guard, and verified that the copied global chrome (TopNav + MobileMenu + Footer) renders on every prerendered page (PAGE-05).

## What Was Built

### Task 1 — Single root-base-path push-to-main deploy workflow (commit `4356c7f`)
- Overwrote `.github/workflows/deploy.yml` with the apex pattern: triggers on `push: branches: [main]` plus `workflow_dispatch`; builds with `env BASE_PATH: ''`; runs the `Verify CNAME in build artifact` step (`test -f build/CNAME` → fails the build if missing, protecting DEPL-03); uploads `build/` and deploys via `actions/deploy-pages@v4`.
- pnpm steps preserved: `pnpm/action-setup@v4` version `11.0.9` (standalone), Node 22, `pnpm install --frozen-lockfile`, `pnpm build`.
- Deleted `.github/workflows/deploy-production.yml` — its apex pattern now lives in `deploy.yml`; keeping it would create a duplicate Pages deploy.
- Dropped `_four`'s subpath staging line (`BASE_PATH: /${{ github.event.repository.name }}`). No `michelle_ngo_four` string remains in any `.github/workflows/` file.
- `svelte.config.js` left UNCHANGED (`paths.base = process.env.BASE_PATH ?? ''`) — the apex domain requires the empty base path the default already yields.
- Verify command printed `DEPLOY_OK`.

### Task 2 — PAGE-05 global chrome verification (verify-only, no source edits)
- Confirmed `src/routes/+layout.svelte` imports and renders `<TopNav />`, `{@render children()}`, and `<Footer />`; `src/routes/+layout.ts` sets `prerender = true` and `trailingSlash = 'always'`.
- `pnpm test` — 20 files / 168 tests passed (TopNav.test.ts and Footer.test.ts among them).
- `BASE_PATH='' pnpm build` — exit 0; `build/CNAME` = `michellengo.net`.
- Wordmark grep: `Michelle Ngo` present in `build/index.html`, `build/about/index.html`, and `build/contact/index.html` (all three matched). `<nav` and `<footer` markup present in the home page output.
- `pnpm test:prerender` — exit 0: every route emits its `index.html` (work, 8 work slugs, 56 watch ids, pbs-american-portrait, press, about, contact, sitemap.xml with 70 URLs, all favicons/og-image present).

## PAGE-05 Confirmation

PAGE-05 satisfied: the global chrome mechanism (TopNav/MobileMenu/Footer wired into `+layout.svelte`, prerendered via `prerender = true`) was copied verbatim in Plan 01 and is confirmed here — the nav wordmark and footer appear in the prerendered home page and interior pages, and every route prerenders to `<route>/index.html`. No components were rewritten.

## Deviations from Plan

None — plan executed exactly as written. No auto-fixes (Rules 1-3) were needed; the workflow consolidation and chrome verification passed on first run. No architectural decisions (Rule 4) and no authentication gates were encountered.

## Known Stubs

None. Task 1 modified only deploy wiring (no app source/data); Task 2 was verify-only. The home page remains `_four`'s hero+grid by design (Phase 2 replaces it with the YouTube-style carousel home).

## Notes for Next Plan

- Deploy wiring is committed but NOT live: Pages enablement (repo Settings → Source: GitHub Actions) and DNS/apex cutover for `michellengo.net` are Phase 5 concerns. This plan only commits the workflow + verifies locally.
- Phase 2 redesigns the home page into the YouTube-style category carousels (HOME-01..05); the existing chrome and `videos.json` data layer are ready to build on.

## Self-Check: PASSED

`.github/workflows/deploy.yml` exists; `.github/workflows/deploy-production.yml` deleted; commit `4356c7f` present in git log; svelte.config.js base path unchanged.
