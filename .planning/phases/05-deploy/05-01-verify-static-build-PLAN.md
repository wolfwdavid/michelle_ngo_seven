---
phase: 05-deploy
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - static/robots.txt
  - scripts/test-asset-paths.mjs
autonomous: true
requirements: [DEPL-01]
must_haves:
  truths:
    - "`BASE_PATH='' pnpm build` exits 0 and produces a fully prerendered build/"
    - "build/ contains the CNAME file with michellengo.net"
    - "No build/*.html references the michelle_ngo_seven subpath (apex root assets resolve)"
    - "robots.txt allows indexing and references the sitemap (production is discoverable)"
  artifacts:
    - path: "static/robots.txt"
      provides: "Crawler policy that allows indexing + Sitemap directive"
      contains: "Sitemap: https://michellengo.net/sitemap.xml"
    - path: "scripts/test-asset-paths.mjs"
      provides: "Scripted assertion of no subpath leak + relative _app hrefs"
    - path: "build/CNAME"
      provides: "Custom-domain file baked into the static artifact"
      contains: "michellengo.net"
  key_links:
    - from: "static/robots.txt"
      to: "build/sitemap.xml"
      via: "Sitemap: directive pointing at the prerendered sitemap"
      pattern: "Sitemap:.*michellengo\\.net/sitemap\\.xml"
---

<objective>
Lock DEPL-01: prove the static prerendered build is healthy and production-correct, and fix the one production-correctness defect in the artifact (robots.txt blanket Disallow).

Purpose: The build engineering is already done (adapter-static strict:true, entries() on dynamic routes, +layout.ts prerender=true). This plan codifies the verification as repeatable scripted assertions and corrects robots.txt so the new live site is actually indexable — the whole point of the phase is to REPLACE the live, indexed portfolio.
Output: A passing local build gate (build + prerender coverage + new asset-path check), corrected robots.txt, and a committed asset-path assertion script.
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/05-deploy/05-RESEARCH.md

# Source-of-truth files for this plan
@svelte.config.js
@scripts/test-prerender-coverage.mjs
@static/robots.txt
@static/CNAME
@src/routes/sitemap.xml/+server.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Fix robots.txt to allow indexing and reference the sitemap (DEPL-01 production correctness)</name>
  <read_first>
    - static/robots.txt (current content: `User-agent: *` then `Disallow: /` — blanket noindex)
    - src/routes/sitemap.xml/+server.ts (SITE = 'https://michellengo.net'; line 11-12 comment explicitly says robots.txt should reference this sitemap via a Sitemap: directive — the blanket Disallow is leaked staging policy)
    - .planning/phases/05-deploy/05-RESEARCH.md (Pitfall 6 — robots.txt blanket Disallow contradicts the 70-URL sitemap; fix before cutover)
  </read_first>
  <action>
    Replace the entire contents of static/robots.txt with a policy that ALLOWS all crawlers and points at the production sitemap. Write exactly:

    ```
    User-agent: *
    Allow: /

    Sitemap: https://michellengo.net/sitemap.xml
    ```

    Rationale: the production apex site REPLACES a live, indexed portfolio — a blanket `Disallow: /` would silently de-index it. The sitemap endpoint already emits 70 absolute https://michellengo.net URLs, so the Sitemap: directive must match that host (NOT the staging wolfwdavid.github.io host). Do NOT add any Disallow rules.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && grep -q '^Allow: /' static/robots.txt && grep -q 'Sitemap: https://michellengo.net/sitemap.xml' static/robots.txt && ! grep -q '^Disallow: /' static/robots.txt && echo ROBOTS_OK</automated>
  </verify>
  <acceptance_criteria>
    - `grep -q '^Allow: /' static/robots.txt` succeeds
    - `grep -q 'Sitemap: https://michellengo.net/sitemap.xml' static/robots.txt` succeeds
    - `grep -q '^Disallow: /' static/robots.txt` returns NO match (blanket disallow removed)
    - Combined check prints `ROBOTS_OK`
  </acceptance_criteria>
  <done>robots.txt allows all crawlers, contains the production Sitemap: directive, and no longer contains a blanket Disallow: / rule.</done>
</task>

<task type="auto">
  <name>Task 2: Author scripts/test-asset-paths.mjs to assert no subpath leak + apex-relative assets</name>
  <read_first>
    - scripts/test-prerender-coverage.mjs (existing pattern: reads from build/, pushes to a failures[] array, process.exit(1) on failure, exit(2) if build/ absent — mirror this structure and exit-code contract)
    - svelte.config.js (paths.base = process.env.BASE_PATH ?? '' — at apex root BASE_PATH='' means relative ./_app hrefs and NO /michelle_ngo_seven/ prefix anywhere)
    - .planning/phases/05-deploy/05-RESEARCH.md (Pattern 2 + Test Map row: `! grep -rq "michelle_ngo_seven" build/*.html` AND `grep -q 'href="\./_app' build/index.html`)
  </read_first>
  <action>
    Create scripts/test-asset-paths.mjs (Node ESM, no deps — match test-prerender-coverage.mjs imports from node:fs/node:path/node:url). It MUST:

    1. Resolve BUILD = repo_root/build. If build/ does not exist, console.error a FATAL message and process.exit(2) (same contract as test-prerender-coverage.mjs).
    2. Read build/index.html. Assert it contains the relative app-asset href marker `href="./_app/` (apex-root relative). If absent, push a failure.
    3. Recursively scan every *.html file under build/ and assert NONE contains the literal string `michelle_ngo_seven` (the subpath leak guard). If any match found, push a failure listing the offending file(s).
    4. On any failure: console.error a `[test-asset-paths] FAIL:` block listing failures and process.exit(1). On success: console.log `[test-asset-paths] PASS:` with what was checked and process.exit(0).

    Add a `test:asset-paths` script entry to package.json scripts: `"test:asset-paths": "node scripts/test-asset-paths.mjs"`.

    Note: do NOT flag the root-absolute `/_app/immutable/assets/...` href inside CSS (RESEARCH Pattern 2 confirms that is correct at apex root). The subpath guard is specifically the string `michelle_ngo_seven`, not a leading slash.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && BASE_PATH='' pnpm build && node scripts/test-asset-paths.mjs</automated>
  </verify>
  <acceptance_criteria>
    - `scripts/test-asset-paths.mjs` exists and is valid Node ESM (imports only from node: builtins)
    - Running `node scripts/test-asset-paths.mjs` after a build prints `[test-asset-paths] PASS:` and exits 0
    - `grep -q '"test:asset-paths"' package.json` succeeds
    - With build/ present, `! grep -rq "michelle_ngo_seven" build/*.html` holds and `grep -q 'href="./_app/' build/index.html` holds (the conditions the script encodes)
  </acceptance_criteria>
  <done>A committed scripted gate proves the build has no subpath leak and uses apex-relative app asset hrefs; wired into package.json as test:asset-paths.</done>
</task>

<task type="auto">
  <name>Task 3: Run the full local DEPL-01 gate and confirm artifact + CI-ready lockfile</name>
  <read_first>
    - scripts/test-prerender-coverage.mjs (the existing ≥56 watch / ≥8 work / ≥70-URL sitemap / favicon+OG asset gate)
    - .github/workflows/deploy.yml (CI runs `pnpm install --frozen-lockfile` then `BASE_PATH='' pnpm build` then asserts `test -f build/CNAME` — this task mirrors that locally so CI cannot fail on something provable now)
    - .planning/phases/05-deploy/05-VALIDATION.md (Full suite command + Pitfall 5: frozen-lockfile must report no changes)
  </read_first>
  <action>
    Run the complete pre-cutover DEPL-01 gate locally, in this order, and confirm each step passes (do NOT modify build config — this is verification; if a step fails, STOP and report rather than patching svelte.config.js):

    1. `pnpm install --frozen-lockfile` — MUST report nothing to change (Pitfall 5). If it would modify pnpm-lock.yaml, run `pnpm install` to resync, commit the lockfile, then re-run frozen.
    2. `BASE_PATH='' pnpm build` — MUST exit 0 and log "Using @sveltejs/adapter-static" + "Wrote site to build".
    3. `node scripts/test-prerender-coverage.mjs` — MUST print `[test-prerender-coverage] PASS:` (≥56 watch, ≥8 work, sitemap ≥70 URLs, favicons + og-image present).
    4. `node scripts/test-asset-paths.mjs` — MUST print `[test-asset-paths] PASS:` (from Task 2).
    5. `test -f build/CNAME && grep -qx michellengo.net build/CNAME` — CNAME baked into the artifact.
    6. Confirm the corrected robots.txt is copied into the artifact: `grep -q 'Sitemap: https://michellengo.net/sitemap.xml' build/robots.txt`.

    Record the observed counts (watch pages, work pages, sitemap URL count) in the plan SUMMARY.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && pnpm install --frozen-lockfile && BASE_PATH='' pnpm build && node scripts/test-prerender-coverage.mjs && node scripts/test-asset-paths.mjs && test -f build/CNAME && grep -qx michellengo.net build/CNAME && grep -q 'Sitemap: https://michellengo.net/sitemap.xml' build/robots.txt && echo DEPL01_GATE_OK</automated>
  </verify>
  <acceptance_criteria>
    - `pnpm install --frozen-lockfile` reports no lockfile changes (exit 0)
    - `BASE_PATH='' pnpm build` exits 0
    - `node scripts/test-prerender-coverage.mjs` exits 0 (PASS)
    - `node scripts/test-asset-paths.mjs` exits 0 (PASS)
    - `test -f build/CNAME && grep -qx michellengo.net build/CNAME` succeeds
    - `grep -q 'Sitemap: https://michellengo.net/sitemap.xml' build/robots.txt` succeeds (corrected robots reached the artifact)
    - The full chained command prints `DEPL01_GATE_OK`
  </acceptance_criteria>
  <done>The static build, prerender coverage, asset-path, CNAME, corrected-robots, and frozen-lockfile checks all pass locally — DEPL-01 is provably met and CI-ready.</done>
</task>

</tasks>

<verification>
- `BASE_PATH='' pnpm build` exits 0 and emits a complete build/ (prerender coverage PASS).
- No build/*.html contains `michelle_ngo_seven`; build/index.html uses relative `./_app/` hrefs.
- build/CNAME == michellengo.net; build/robots.txt allows indexing + references the sitemap.
- `pnpm install --frozen-lockfile` is clean (CI will not fail on lockfile desync).
</verification>

<success_criteria>
DEPL-01 met: a clean `@sveltejs/adapter-static` prerendered build with full route coverage, apex-relative assets, the CNAME baked in, and a production-correct robots.txt that allows indexing and points to the sitemap. All gates scripted and green locally.
</success_criteria>

<output>
After completion, create `.planning/phases/05-deploy/05-01-SUMMARY.md` recording: observed watch/work/sitemap counts, the robots.txt change, and confirmation the frozen lockfile is clean.
</output>
