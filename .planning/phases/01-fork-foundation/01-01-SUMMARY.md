---
phase: 01-fork-foundation
plan: 01
subsystem: fork-foundation
tags: [fork, sveltekit, svelte5, tailwind4, zod, adapter-static, data-layer]
requires: []
provides:
  - "Building michelle_ngo_seven fork of _four (SvelteKit 2.59 / Svelte 5.55 / Tailwind v4 / adapter-static)"
  - "Zod-validated videos.json data layer (CONT-01)"
  - "Build-time validation via validateVideosPlugin (DATA-03)"
  - "Project identity michelle-ngo-seven"
affects: []
tech-stack:
  added:
    - "@sveltejs/kit@2.59.1"
    - "svelte@5.55.5"
    - "@sveltejs/adapter-static@3.0.10"
    - "tailwindcss@4.3.0 (@tailwindcss/vite)"
    - "zod@4.4.3"
    - "vite@8.0.7"
    - "vitest@4.1.5"
    - "pnpm@11.0.9"
  patterns:
    - "Tailwind v4 Vite-plugin order: [tailwindcss(), validateVideosPlugin(), sveltekit()]"
    - "Build-time Zod validation in Rollup buildStart hook (this.error on failure)"
    - "Base-path-safe internal links via $app/paths base (BASE_PATH='' = root)"
    - "Frozen pnpm lockfile for reproducible install"
key-files:
  created:
    - "package.json (identity michelle-ngo-seven, pinned deps, scripts)"
    - "vite.config.ts (validateVideosPlugin + tailwind + sveltekit + vitest projects)"
    - "svelte.config.js (adapter-static, paths.base from BASE_PATH ?? '')"
    - "src/lib/data/videos.json (curated catalog — CONT-01 data)"
    - "src/lib/data/schema.ts (Zod VideoArraySchema)"
    - "scripts/test-build-fails.mjs (DATA-03 build-fail smoke harness)"
    - "static/CNAME (michellengo.net)"
    - "pnpm-lock.yaml (frozen lockfile)"
  modified:
    - "package.json (name: michelle-ngo-four -> michelle-ngo-seven)"
    - "src/routes/sitemap.xml/+server.ts (staging-host comment fix)"
decisions:
  - "Standardized on pnpm (not npm) per RESEARCH — engine-strict + frozen pnpm-lock.yaml"
  - "Used curated allowlist copy to avoid clobbering _seven's own .git/.planning/CLAUDE.md and excluding generated dirs"
  - "Left BASE_PATH default ('') unchanged — root custom-domain deploy"
  - "No version bumps / no component rewrites — clean fork reproduces _four"
metrics:
  duration: "3 min"
  completed: "2026-06-14T17:49:41Z"
  tasks: 3
  files: 88
---

# Phase 1 Plan 01: Fork Identity & Data Layer Summary

Forked the working `michelle_ngo_four` SvelteKit app into `michelle_ngo_seven` via a curated allowlist, renamed project identity to `michelle-ngo-seven`, and proved the fork installs with a frozen pnpm lockfile, builds to `build/` (exit 0), validates its catalog through the Zod data layer (CONT-01), and rejects a corrupted `videos.json` at build time (DATA-03).

## What Was Built

### Task 1 — Curated fork copy (commit `8184b33`)
Copied ONLY the allowlist from `_four` into `_seven`: `src`, `static`, `scripts`, `.github`, plus root config files (`svelte.config.js`, `vite.config.ts`, `vitest-setup-ui.ts`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.json`, `eslint.config.js`, `.npmrc`, `.nvmrc`, `.prettierrc`, `.prettierignore`, `.gitignore`, `.vscode`, `.husky`). 88 files committed.

Explicitly NOT copied: `node_modules/`, `.git/`, `.svelte-kit/`, `build/`, `.planning/`, `_prep/`, `--version/`, `_four/CLAUDE.md`, `_four/README.md`. Verified `_seven`'s own `.git`, `.planning`, and `CLAUDE.md` remained untouched. Verify command printed `COPY_OK`; `static/CNAME` = `michellengo.net`.

### Task 2 — Project identity (commit `1155eea`)
- REQUIRED: `package.json` `"name"`: `michelle-ngo-four` -> `michelle-ngo-seven`. Version, packageManager, engines, scripts, and all deps left exactly as-is.
- COSMETIC: `src/routes/sitemap.xml/+server.ts` staging-host comment `michelle_ngo_four` -> `michelle_ngo_seven`. Emitted `SITE = 'https://michellengo.net'` untouched.
- Verified: `IDENTITY_OK`, no `michelle_ngo_four` string remains in `src/`, `svelte.config.js` still uses `process.env.BASE_PATH ?? ''`, CNAME unchanged.

### Task 3 — Install, build, prove data layer (verify-only, no source edits)
- `pnpm install --frozen-lockfile` — exit 0, husky `prepare` ran cleanly, no `package-lock.json` created.
- `pnpm build` — exit 0, `build/` emitted, `build/CNAME` = `michellengo.net`.
- `pnpm test:data` — 4 files / 35 tests passed.
- `pnpm test:build-fails` — exit 0: corrupted `videos.json` (row 0 category) made `pnpm build` exit non-zero with the expected Zod `[0].category` error via `validateVideosPlugin`; harness restored the file; `git status` shows `videos.json` unchanged (DATA-03 proven).
- `pnpm test` — 20 files / 168 tests passed (full suite green).

## CONT-01 / DATA-03 Confirmation

CONT-01 satisfied: `videos.json` loads through the Zod `VideoArraySchema` (both at module load in `videos.ts` and at build time via `validateVideosPlugin`). DATA-03 proven: an invalid catalog row provably fails `pnpm build` with a row-indexed Zod error, then is restored. The plugin order `[tailwindcss(), validateVideosPlugin(), sveltekit()]` and `paths.base = process.env.BASE_PATH ?? ''` (root) were preserved unchanged.

## Deviations from Plan

None — plan executed exactly as written. No auto-fixes (Rules 1-3) were needed; the clean fork built and tested green on first run. No architectural decisions (Rule 4) and no authentication gates were encountered.

## Known Stubs

None. This is a copy-and-verify fork; all source, data, and config are the working `_four` originals. The home page remains `_four`'s hero+grid by design (Phase 2 replaces it with the YouTube-style carousel home, per RESEARCH Open Question 3).

## Notes for Next Plan

- Plan 01-02 rewires deploy: replace `_four`'s two-workflow model (`deploy.yml` subpath staging + `deploy-production.yml` apex) with a single push-to-main workflow building `BASE_PATH=''`, keeping the `Verify CNAME in build artifact` step. The `.github/workflows/deploy-production.yml` `michelle_ngo_four` comment is still present and will be handled there.
- `_seven` git remote: https://github.com/wolfwdavid/michelle_ngo_seven.git (Pages enablement is a Phase 5 concern).

## Self-Check: PASSED

All claimed key files exist on disk; both task commits (8184b33, 1155eea) present in git log.
