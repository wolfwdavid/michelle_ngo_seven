---
phase: 05-deploy
plan: 01
subsystem: infra
tags: [sveltekit, adapter-static, robots.txt, sitemap, github-pages, prerender]

# Dependency graph
requires:
  - phase: 04-a11y
    provides: fully prerendered accessible static build with 56 watch + 8 work + sitemap routes
provides:
  - robots.txt corrected to allow all crawlers + Sitemap directive pointing to production URL
  - scripts/test-asset-paths.mjs — scripted assertion of no subpath leak and apex-relative _app hrefs
  - DEPL-01 local gate fully green (build + prerender coverage + asset-paths + CNAME + robots)
affects: [05-deploy plan 02 (push/cutover), CI deploy workflow validation]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "test-asset-paths.mjs mirrors test-prerender-coverage.mjs: node: builtins only, exit 0/1/2 contract"
    - "BASE_PATH='' enforced at build time so adapter-static emits relative ./_app/ hrefs at apex root"

key-files:
  created:
    - scripts/test-asset-paths.mjs
  modified:
    - static/robots.txt
    - package.json

key-decisions:
  - "robots.txt blanket Disallow: / replaced with Allow: / + Sitemap: https://michellengo.net/sitemap.xml — apex domain replaces a live indexed portfolio; Disallow would silently de-index it"
  - "test-asset-paths.mjs uses recursive HTML scan (not glob build/*.html shell expansion) for reliable cross-platform coverage of 71 prerendered HTML files"

patterns-established:
  - "Pre-cutover gate: pnpm install --frozen-lockfile -> BASE_PATH='' pnpm build -> test-prerender -> test-asset-paths -> CNAME+robots artifact checks"

requirements-completed: [DEPL-01]

# Metrics
duration: 16min
completed: 2026-06-15
---

# Phase 5 Plan 01: Verify Static Build Summary

**DEPL-01 local gate fully green: robots.txt allows indexing with production Sitemap directive, apex-relative _app hrefs confirmed, 56 watch + 8 work + 70-URL sitemap prerendered, CNAME baked in, frozen lockfile clean**

## Performance

- **Duration:** 16 min
- **Started:** 2026-06-15T19:13:59Z
- **Completed:** 2026-06-15T19:30:00Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- Fixed robots.txt: replaced blanket `Disallow: /` (staging policy leak) with `Allow: /` + `Sitemap: https://michellengo.net/sitemap.xml` (production-correct for an apex domain replacing a live indexed site)
- Authored `scripts/test-asset-paths.mjs`: Node ESM, node: builtins only, exits 0/1/2, asserts apex-relative `href="./_app/"` in index.html and scans all 71 HTML files for `michelle_ngo_seven` subpath leak; wired as `test:asset-paths` in package.json
- Full DEPL-01 gate confirmed locally: frozen lockfile clean, build exits 0, prerender coverage PASS (56 watch, 8 work categories, 70 sitemap URLs), asset-paths PASS, CNAME baked in, corrected robots.txt present in build artifact

## Observed Build Counts

| Gate | Expected | Observed | Result |
|------|----------|----------|--------|
| build/watch/\<id\>/index.html | ≥56 | **56** | PASS |
| build/work/\<slug\>/index.html | ≥8 | **8** | PASS |
| build/sitemap.xml \<url\> entries | ≥70 | **70** | PASS |
| HTML files with "michelle_ngo_seven" | 0 | **0** | PASS |
| build/index.html has href="./_app/" | yes | **yes** | PASS |
| build/CNAME == "michellengo.net" | yes | **yes** | PASS |
| build/robots.txt has Sitemap directive | yes | **yes** | PASS |
| pnpm install --frozen-lockfile | no changes | **Already up to date** | PASS |

## Task Commits

Each task was committed atomically:

1. **Task 1: Fix robots.txt** - `d7400a0` (fix)
2. **Task 2: Author test-asset-paths.mjs** - `0e48d8f` (feat)
3. **Task 3: Run full DEPL-01 gate** - verification only, no file changes (gate result captured above)

**Plan metadata:** (docs commit — see final_commit step)

## Files Created/Modified

- `static/robots.txt` - Changed from blanket `Disallow: /` to `Allow: /` + production Sitemap directive
- `scripts/test-asset-paths.mjs` - New scripted assertion: apex-relative assets + no subpath leak in 71 HTML files
- `package.json` - Added `test:asset-paths` script entry

## Decisions Made

- `robots.txt` Sitemap directive points to `https://michellengo.net/sitemap.xml` (not the staging wolfwdavid.github.io host), consistent with the `SITE` constant in `src/routes/sitemap.xml/+server.ts`
- `test-asset-paths.mjs` uses recursive `readdirSync` traversal rather than shell glob `build/*.html` so it catches HTML files in nested route dirs (watch/work/etc.) — 71 files found vs the 1 that a top-level glob would match
- No modifications to build config in Task 3 — plan specified verification-only and that was exactly what was needed; build was already correct

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- DEPL-01 is met and CI-ready: all local gate checks pass identically to what `.github/workflows/deploy.yml` runs
- Plan 05-02 (push/cutover) can proceed: frozen lockfile, corrected robots.txt, and full prerender coverage are all confirmed
- No blockers

---
*Phase: 05-deploy*
*Completed: 2026-06-15*
