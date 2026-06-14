---
phase: 01-fork-foundation
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - src/**
  - static/**
  - scripts/**
  - svelte.config.js
  - vite.config.ts
  - vitest-setup-ui.ts
  - package.json
  - pnpm-lock.yaml
  - pnpm-workspace.yaml
  - tsconfig.json
  - eslint.config.js
  - .npmrc
  - .nvmrc
  - .prettierrc
  - .prettierignore
  - .gitignore
  - .vscode/**
  - .husky/**
autonomous: true
requirements: [CONT-01]
must_haves:
  truths:
    - "pnpm install completes against the copied pnpm-lock.yaml with --frozen-lockfile"
    - "pnpm build exits 0 and emits a build/ directory"
    - "videos.json loads through the Zod-validated data layer (pnpm test:data passes)"
    - "A corrupted videos.json row fails the build (pnpm test:build-fails passes)"
    - "package.json identity is michelle-ngo-seven, not michelle-ngo-four"
  artifacts:
    - path: "package.json"
      provides: "Project identity + scripts + pinned deps"
      contains: "michelle-ngo-seven"
    - path: "src/lib/data/videos.json"
      provides: "Curated catalog (CONT-01 data)"
    - path: "src/lib/data/schema.ts"
      provides: "Zod VideoArraySchema used by build-time validation"
      contains: "VideoArraySchema"
    - path: "vite.config.ts"
      provides: "validateVideosPlugin buildStart hook + tailwind plugin order"
      contains: "validateVideosPlugin"
    - path: "scripts/test-build-fails.mjs"
      provides: "DATA-03 build-fail smoke harness"
    - path: "pnpm-lock.yaml"
      provides: "Frozen lockfile for reproducible install"
  key_links:
    - from: "vite.config.ts"
      to: "src/lib/data/schema.ts"
      via: "import VideoArraySchema into validateVideosPlugin"
      pattern: "VideoArraySchema"
    - from: "vite.config.ts"
      to: "src/lib/data/videos.json"
      via: "readFileSync in buildStart"
      pattern: "videos\\.json"
---

<objective>
Fork the working `michelle_ngo_four` SvelteKit app into this empty (but git- and .planning-initialized) `michelle_ngo_seven` directory, change project identity to `michelle-ngo-seven`, and prove the forked app installs, builds, and validates its catalog through the existing Zod data layer.

Purpose: Establishes a clean, building fork with a validated `videos.json` data layer (CONT-01). NO component rewrites — this is a copy-and-verify exercise. `_four` already solved every Phase 1 data/build problem; the risk is omitting a file, copying a generated one, or clobbering `_seven`'s own `.git`/`.planning`/`CLAUDE.md`.
Output: A `michelle_ngo_seven` source tree that runs `pnpm install` + `pnpm build` (exit 0), passes `pnpm test:data`, and rejects a corrupted `videos.json` via `pnpm test:build-fails`.
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/01-fork-foundation/01-RESEARCH.md
@.planning/phases/01-fork-foundation/01-VALIDATION.md

Source to fork (sibling directory): C:\Users\Mkaru\Documents\Hello_World\hugginface_profile\Websites\michelle_ngo_websites\michelle_ngo_four
Target (this directory): C:\Users\Mkaru\Documents\Hello_World\hugginface_profile\Websites\michelle_ngo_websites\michelle_ngo_seven

<interfaces>
<!-- Key facts the executor needs — already verified on disk. No exploration required. -->

package.json (source _four, line 2): "name": "michelle-ngo-four"  → must become "michelle-ngo-seven"
package.json scripts present: dev, build, preview, check, test, test:data, test:build-fails, test:prerender, lint, format, prepare
package.json: "packageManager": "pnpm@11.0.9", "engines": { "node": ">=22" }, "prepare": "husky"

Local env (verified): node v22.14.0, pnpm 11.0.9 (exact pin match).

CRITICAL — copy allowlist (copy ONLY these from _four):
  src  static  scripts  .github
  svelte.config.js  vite.config.ts  vitest-setup-ui.ts
  package.json  pnpm-lock.yaml  pnpm-workspace.yaml
  tsconfig.json  eslint.config.js
  .npmrc  .nvmrc  .prettierrc  .prettierignore  .gitignore  .vscode  .husky

CRITICAL — do NOT copy (would clobber or bloat):
  node_modules/  .git/  .svelte-kit/  build/  .planning/  _prep/  --version/  CLAUDE.md  README.md
  (_seven ALREADY has its own .git, .planning, and CLAUDE.md — never overwrite them.)

Vite plugin order is load-bearing (Tailwind v4): plugins: [tailwindcss(), validateVideosPlugin(), sveltekit()]
svelte.config.js: paths.base = process.env.BASE_PATH ?? ''  — leave UNCHANGED (empty base = root custom domain).
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Copy _four source via curated allowlist into _seven</name>
  <files>src/**, static/**, scripts/**, .github/**, svelte.config.js, vite.config.ts, vitest-setup-ui.ts, package.json, pnpm-lock.yaml, pnpm-workspace.yaml, tsconfig.json, eslint.config.js, .npmrc, .nvmrc, .prettierrc, .prettierignore, .gitignore, .vscode/**, .husky/**</files>
  <read_first>
    - C:\Users\Mkaru\...\michelle_ngo_seven\.planning\phases\01-fork-foundation\01-RESEARCH.md (Code Examples — curated copy; Pitfall 1)
    - C:\Users\Mkaru\...\michelle_ngo_four\package.json (confirm scripts/deps to be copied)
  </read_first>
  <action>
    Run from the parent dir `michelle_ngo_websites/` in the Bash tool (Git Bash / POSIX sh). Use ABSOLUTE paths.
    Copy ONLY the allowlist below. Do NOT copy node_modules/ .git/ .svelte-kit/ build/ .planning/ _prep/ --version/ CLAUDE.md README.md. _seven already has its own .git, .planning, and CLAUDE.md — those must remain untouched.

    ```bash
    SRC="C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_four"
    DST="C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_seven"
    for item in src static scripts .github \
                svelte.config.js vite.config.ts vitest-setup-ui.ts \
                package.json pnpm-lock.yaml pnpm-workspace.yaml \
                tsconfig.json eslint.config.js \
                .npmrc .nvmrc .prettierrc .prettierignore .gitignore .vscode .husky; do
      cp -r "$SRC/$item" "$DST/$item"
    done
    ```

    After copying, sanity-check that NO forbidden dirs landed in DST: `ls -d "$DST"/node_modules "$DST"/build "$DST"/.svelte-kit "$DST"/_prep 2>/dev/null` should print nothing. Confirm `$DST/.planning` and `$DST/CLAUDE.md` still exist and were NOT overwritten (they predate this copy).
  </action>
  <verify>
    <automated>cd "C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_seven" && test -f src/lib/data/videos.json && test -f vite.config.ts && test -f svelte.config.js && test -f pnpm-lock.yaml && test -f static/CNAME && test -f scripts/test-build-fails.mjs && test -d .planning && test -f CLAUDE.md && ! test -d node_modules && ! test -d build && ! test -d .svelte-kit && echo COPY_OK</automated>
  </verify>
  <acceptance_criteria>
    - `src/lib/data/videos.json`, `src/lib/data/schema.ts`, `vite.config.ts`, `svelte.config.js`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `static/CNAME`, `scripts/test-build-fails.mjs` all exist in _seven
    - `static/CNAME` contents equal `michellengo.net` (unchanged)
    - `node_modules/`, `build/`, `.svelte-kit/`, `_prep/`, `--version/` do NOT exist in _seven
    - `_seven/.planning/` directory still exists (not clobbered)
    - `_seven/CLAUDE.md` still exists (not overwritten by _four's)
    - The verify command prints `COPY_OK`
  </acceptance_criteria>
  <done>The _four source/config/static tree is present in _seven via the allowlist; no generated/VCS dirs copied; _seven's own .git/.planning/CLAUDE.md intact.</done>
</task>

<task type="auto">
  <name>Task 2: Change project identity to michelle-ngo-seven</name>
  <files>package.json, src/routes/sitemap.xml/+server.ts</files>
  <read_first>
    - C:\Users\Mkaru\...\michelle_ngo_seven\package.json (the copied file — currently "name": "michelle-ngo-four")
    - C:\Users\Mkaru\...\michelle_ngo_seven\src\routes\sitemap.xml\+server.ts (cosmetic comment referencing _four staging host)
    - C:\Users\Mkaru\...\michelle_ngo_seven\.planning\phases\01-fork-foundation\01-RESEARCH.md (Identity strings — EXACT change list)
  </read_first>
  <action>
    Make the single REQUIRED functional identity change plus the cosmetic comment fix. Edit in place with the Edit tool (do NOT use sed).

    1. REQUIRED — `package.json` line 2: change `"name": "michelle-ngo-four"` to `"name": "michelle-ngo-seven"`. Leave version, packageManager, engines, scripts, and all deps EXACTLY as-is (clean fork — no version bumps).

    2. COSMETIC — `src/routes/sitemap.xml/+server.ts`: the comment near lines 14-15 references the `michelle_ngo_four` staging host. Update the comment text `michelle_ngo_four` → `michelle_ngo_seven`. The emitted `SITE = 'https://michellengo.net'` is already correct — do NOT touch it.

    Do NOT change any of these (already correct because _seven replaces the same domain): `static/CNAME` (michellengo.net), `src/routes/+layout.svelte` OG/Twitter image host, `src/routes/about/+page.svelte` schema url, `sitemap.xml SITE` constant, `ContactBlock.svelte` copy.

    Note: `.github/workflows/deploy-production.yml` also contains a `michelle_ngo_four` comment, but that whole workflow set is rewired in Plan 02 — leave the workflow files untouched in this plan.
  </action>
  <verify>
    <automated>cd "C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_seven" && grep -q '"name": "michelle-ngo-seven"' package.json && ! grep -rq "michelle.ngo.four\|michelle_ngo_four" src/ && echo IDENTITY_OK</automated>
  </verify>
  <acceptance_criteria>
    - `package.json` contains `"name": "michelle-ngo-seven"` and does NOT contain `michelle-ngo-four`
    - `grep -r "michelle_ngo_four" src/` returns no matches (sitemap comment fixed)
    - `static/CNAME` still equals `michellengo.net` (unchanged)
    - `svelte.config.js` still contains `process.env.BASE_PATH ?? ''` (base path untouched)
    - Verify command prints `IDENTITY_OK`
  </acceptance_criteria>
  <done>Project identity is michelle-ngo-seven; the only _four reference remaining anywhere in src/ is gone; domain strings and base path left correct.</done>
</task>

<task type="auto">
  <name>Task 3: Install, build, and prove the Zod data layer (CONT-01)</name>
  <files>(no source edits — runs pnpm install/build/test against the copied tree)</files>
  <read_first>
    - C:\Users\Mkaru\...\michelle_ngo_seven\vite.config.ts (validateVideosPlugin buildStart hook + plugin order)
    - C:\Users\Mkaru\...\michelle_ngo_seven\src\lib\data\schema.ts (VideoArraySchema)
    - C:\Users\Mkaru\...\michelle_ngo_seven\scripts\test-build-fails.mjs (DATA-03 smoke harness — snapshot/corrupt/build/restore)
    - C:\Users\Mkaru\...\michelle_ngo_seven\.planning\phases\01-fork-foundation\01-VALIDATION.md (Sampling Rate, success-criterion commands)
  </read_first>
  <action>
    Run from the _seven directory with the Bash tool. Use `pnpm` (NOT npm — the project is pnpm 11.0.9 with engine-strict and a frozen pnpm-lock.yaml; npm would ignore the lockfile and break CI parity).

    1. `pnpm install` — installs deps from the copied pnpm-lock.yaml. (The `prepare`/husky step runs here; husky v9 no-ops gracefully if it complains.)
    2. `pnpm build` — must exit 0. This also fires `validateVideosPlugin` (CONT-01) and the tailwind plugin. Confirm a `build/` directory is produced.
    3. `pnpm test:data` — fast node-only data-layer tests (schema/videos/categories) must pass.
    4. `pnpm test:build-fails` — runs `scripts/test-build-fails.mjs`, which snapshots `videos.json`, corrupts row 0's category, runs `pnpm build`, asserts the build exits NON-zero, then restores the file. Exit 0 from THIS command means the corrupted catalog correctly failed the build (DATA-03 proven). It is idempotent and restores videos.json — confirm `git status` shows no lingering change to `src/lib/data/videos.json` after it runs.
    5. `pnpm test` — full vitest suite (data + ui projects) must stay green.

    Do NOT modify any source to "make tests pass" — a clean fork's tests are already green in _four. If something fails, the cause is a copy omission (revisit Task 1), the pnpm-vs-npm pitfall, or a base-path change (must remain `''`); fix the fork, not the tests.
  </action>
  <verify>
    <automated>cd "C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_seven" && pnpm install --frozen-lockfile && pnpm build && test -d build && pnpm test:data && pnpm test:build-fails && pnpm test && echo PHASE1_DATA_OK</automated>
  </verify>
  <acceptance_criteria>
    - `pnpm install --frozen-lockfile` completes without a lockfile-mismatch error; no `package-lock.json` is created
    - `pnpm build` exits 0 and a `build/` directory exists
    - `pnpm test:data` exits 0 (schema/videos/categories tests pass)
    - `pnpm test:build-fails` exits 0 (corrupted videos.json caused build to fail, then was restored)
    - `git status` shows `src/lib/data/videos.json` unchanged after `test:build-fails`
    - `pnpm test` exits 0 (full suite green)
    - Verify command prints `PHASE1_DATA_OK`
  </acceptance_criteria>
  <done>The fork installs with the frozen pnpm lockfile, builds to build/ with exit 0, the Zod data layer validates the catalog (CONT-01), and a corrupted videos.json provably fails the build (DATA-03).</done>
</task>

</tasks>

<verification>
- `pnpm install --frozen-lockfile && pnpm build` exits 0; `build/` exists.
- `pnpm test:data`, `pnpm test`, `pnpm test:build-fails` all exit 0.
- `package.json` name is `michelle-ngo-seven`; no `michelle_ngo_four` string remains in `src/`.
- No `node_modules/`/`build/`/`.svelte-kit/`/`_prep/` were copied from _four; `_seven/.git`, `_seven/.planning`, `_seven/CLAUDE.md` untouched.
</verification>

<success_criteria>
- CONT-01 satisfied: `videos.json` loads through the Zod-validated data layer and an invalid entry fails the build.
- Forked app installs and builds cleanly on the copied pnpm-lock.yaml with no component rewrites and the stack unchanged (SvelteKit 2.59 / Svelte 5 / Tailwind v4 / adapter-static).
- Identity is `michelle-ngo-seven`; base path remains empty (root).
</success_criteria>

<output>
After completion, create `.planning/phases/01-fork-foundation/01-01-SUMMARY.md` summarizing the copy allowlist used, the identity change, install/build results, and confirmation of CONT-01 / DATA-03.
</output>
