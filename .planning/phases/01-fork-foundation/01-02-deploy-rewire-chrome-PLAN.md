---
phase: 01-fork-foundation
plan: 02
type: execute
wave: 2
depends_on: ["01-01"]
files_modified:
  - .github/workflows/deploy.yml
  - .github/workflows/deploy-production.yml
autonomous: true
requirements: [PAGE-05]
must_haves:
  truths:
    - "A single push-to-main GitHub Actions workflow builds with BASE_PATH='' (root) and deploys to Pages"
    - "The workflow verifies build/CNAME exists before deploying (protects DEPL-03)"
    - "No subpath/staging deploy workflow remains"
    - "TopNav, MobileMenu, and Footer are wired into +layout.svelte and present on every prerendered page (PAGE-05)"
    - "The prerendered home + interior pages contain the nav wordmark and footer markup"
  artifacts:
    - path: ".github/workflows/deploy.yml"
      provides: "Single root-base-path push-to-main Pages deploy"
      contains: "branches:"
    - path: "src/routes/+layout.svelte"
      provides: "Global chrome (TopNav + Footer) on every route (PAGE-05) — copied verbatim, verified here"
      contains: "TopNav"
  key_links:
    - from: ".github/workflows/deploy.yml"
      to: "build/CNAME"
      via: "Verify CNAME in build artifact step"
      pattern: "build/CNAME"
    - from: "src/routes/+layout.svelte"
      to: "src/lib/components/TopNav.svelte"
      via: "import + <TopNav /> render"
      pattern: "TopNav"
    - from: "src/routes/+layout.svelte"
      to: "src/lib/components/Footer.svelte"
      via: "import + <Footer /> render"
      pattern: "Footer"
---

<objective>
Rewire the forked deploy workflows into a single push-to-main GitHub Pages workflow that builds at the ROOT base path (`BASE_PATH=''`) for the custom domain `michellengo.net`, and verify that the copied global chrome (TopNav + MobileMenu + Footer) renders on every prerendered page (PAGE-05).

Purpose: `_four` shipped two workflows — `deploy.yml` (subpath staging at `BASE_PATH=/michelle_ngo_four`) and `deploy-production.yml` (apex, manual `workflow_dispatch`, `BASE_PATH=''`). `_seven` goes straight to the root custom domain, so the apex pattern becomes the primary push-to-main workflow and the subpath staging workflow is dropped. This plan commits the corrected workflow file and confirms PAGE-05 chrome in the prerendered output. Actual Pages enablement / DNS cutover is Phase 5 — this plan only commits the workflow + verifies locally.
Output: One push-to-main, root-base-path deploy workflow with the CNAME-verify guard; confirmed nav+footer in built HTML.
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

Depends on Plan 01-01 having produced a building fork (`pnpm build` exits 0, `build/` exists).

<interfaces>
<!-- Verified on disk from _four's .github/workflows/. -->

_four had TWO workflows (both copied into _seven by Plan 01):
  - deploy.yml          → on push:main, BASE_PATH=/${{ github.event.repository.name }} (SUBPATH staging) — DROP this pattern
  - deploy-production.yml → on workflow_dispatch, BASE_PATH='', verifies build/CNAME, deploys apex — PROMOTE this to push:main

deploy-production.yml build/verify steps (the pattern to promote), verbatim from source:
  - Checkout (actions/checkout@v4)
  - Setup Node.js (actions/setup-node@v4, node-version: 22)
  - Setup pnpm (pnpm/action-setup@v4, version: 11.0.9, standalone: true)
  - Install: pnpm install --frozen-lockfile
  - Build (apex — BASE_PATH unset): env BASE_PATH: '' ; run pnpm build
  - Verify CNAME: test -f build/CNAME || (echo ... && exit 1); echo content
  - Upload artifact (actions/upload-pages-artifact@v3, path: build/)
  deploy job: needs build; environment github-pages; actions/deploy-pages@v4
  permissions: contents: read, pages: write, id-token: write
  concurrency: group: pages, cancel-in-progress: false

svelte.config.js: paths.base = process.env.BASE_PATH ?? '' → unset/'' = root. Correct for apex. Leave UNCHANGED.

+layout.svelte (copied from _four) renders <TopNav /> then {@render children()} then <Footer />; +layout.ts sets prerender=true, trailingSlash='always'. This IS the PAGE-05 mechanism — copied verbatim, verified here, NOT rewritten.
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Replace the deploy workflow set with one root-base-path push-to-main workflow</name>
  <files>.github/workflows/deploy.yml, .github/workflows/deploy-production.yml (deleted)</files>
  <read_first>
    - C:\Users\Mkaru\...\michelle_ngo_seven\.github\workflows\deploy.yml (copied _four staging — subpath BASE_PATH; to be replaced)
    - C:\Users\Mkaru\...\michelle_ngo_seven\.github\workflows\deploy-production.yml (copied _four apex pattern — the source of truth for steps)
    - C:\Users\Mkaru\...\michelle_ngo_seven\svelte.config.js (confirm paths.base default — do not edit)
    - C:\Users\Mkaru\...\michelle_ngo_seven\.planning\phases\01-fork-foundation\01-RESEARCH.md (Deploy Rewiring; Pitfall 3; Open Question 1)
  </read_first>
  <action>
    Consolidate to a SINGLE workflow. Overwrite `.github/workflows/deploy.yml` with the root-base-path, push-to-main workflow below, and DELETE `.github/workflows/deploy-production.yml` (its pattern is now in deploy.yml; keeping it would create a duplicate Pages deploy).

    Write `.github/workflows/deploy.yml` with EXACTLY this content (note: targets repo wolfwdavid/michelle_ngo_seven, branch main; BASE_PATH='' for the apex custom domain; CNAME-verify guard retained; pnpm 11.0.9):

    ```yaml
    name: Deploy to GitHub Pages (michelle_ngo_seven — apex / root base path)

    # Single deploy workflow: push to main → build at root base path (BASE_PATH='')
    # → deploy to GitHub Pages at the custom domain michellengo.net.
    # No subpath staging workflow: _seven serves directly at the apex domain.
    on:
      push:
        branches: [main]
      workflow_dispatch:

    permissions:
      contents: read
      pages: write
      id-token: write

    concurrency:
      group: pages
      cancel-in-progress: false

    jobs:
      build:
        runs-on: ubuntu-latest
        steps:
          - name: Checkout
            uses: actions/checkout@v4

          - name: Setup Node.js
            uses: actions/setup-node@v4
            with:
              node-version: 22

          - name: Setup pnpm
            uses: pnpm/action-setup@v4
            with:
              version: 11.0.9
              standalone: true

          - name: Install dependencies
            run: pnpm install --frozen-lockfile

          - name: Build (apex — root base path, BASE_PATH unset)
            env:
              BASE_PATH: ''
            run: pnpm build

          - name: Verify CNAME in build artifact
            run: |
              test -f build/CNAME || (echo "build/CNAME missing — DEPL-03 CNAME assertion not in artifact" && exit 1)
              echo "build/CNAME content: $(cat build/CNAME)"

          - name: Upload artifact
            uses: actions/upload-pages-artifact@v3
            with:
              path: build/

      deploy:
        needs: build
        runs-on: ubuntu-latest
        environment:
          name: github-pages
          url: ${{ steps.deployment.outputs.page_url }}
        steps:
          - name: Deploy to GitHub Pages
            id: deployment
            uses: actions/deploy-pages@v4
    ```

    Then delete the now-redundant production workflow:
    ```bash
    rm "C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_seven/.github/workflows/deploy-production.yml"
    ```

    Do NOT set a non-empty BASE_PATH and do NOT edit svelte.config.js — the apex domain requires the empty base path that `process.env.BASE_PATH ?? ''` already yields.
  </action>
  <verify>
    <automated>cd "C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_seven" && test -f .github/workflows/deploy.yml && ! test -f .github/workflows/deploy-production.yml && grep -q "branches: \[main\]" .github/workflows/deploy.yml && grep -q "BASE_PATH: ''" .github/workflows/deploy.yml && grep -q "build/CNAME" .github/workflows/deploy.yml && ! grep -q "michelle_ngo_four" .github/workflows/deploy.yml && grep -q "process.env.BASE_PATH ?? ''" svelte.config.js && echo DEPLOY_OK</automated>
  </verify>
  <acceptance_criteria>
    - `.github/workflows/deploy.yml` exists and triggers on `push: branches: [main]`
    - `deploy.yml` builds with `BASE_PATH: ''` (no subpath, no `github.event.repository.name`)
    - `deploy.yml` contains the `Verify CNAME in build artifact` step referencing `build/CNAME`
    - `deploy.yml` uses `pnpm/action-setup@v4` version `11.0.9` and `pnpm install --frozen-lockfile`
    - `.github/workflows/deploy-production.yml` no longer exists (deleted)
    - No `michelle_ngo_four` string remains in any `.github/workflows/` file
    - `svelte.config.js` still contains `process.env.BASE_PATH ?? ''` (unchanged)
    - Verify command prints `DEPLOY_OK`
  </acceptance_criteria>
  <done>One push-to-main, root-base-path deploy workflow with the CNAME guard exists; the subpath staging workflow is gone; base path remains empty for the apex domain.</done>
</task>

<task type="auto">
  <name>Task 2: Verify global chrome (PAGE-05) renders on every page</name>
  <files>src/routes/+layout.svelte (verify only), src/routes/+layout.ts (verify only)</files>
  <read_first>
    - C:\Users\Mkaru\...\michelle_ngo_seven\src\routes\+layout.svelte (TopNav + {@render children()} + Footer wiring)
    - C:\Users\Mkaru\...\michelle_ngo_seven\src\routes\+layout.ts (prerender=true, trailingSlash='always')
    - C:\Users\Mkaru\...\michelle_ngo_seven\src\lib\components\TopNav.svelte (wordmark "Michelle Ngo", base-path-safe links)
    - C:\Users\Mkaru\...\michelle_ngo_seven\.planning\phases\01-fork-foundation\01-VALIDATION.md (PAGE-05 test map: TopNav.test.ts / Footer.test.ts + grep on built HTML)
  </read_first>
  <action>
    PAGE-05's mechanism (TopNav/MobileMenu/Footer in +layout.svelte) was copied verbatim in Plan 01 — this task VERIFIES it, it does not rewrite components. Run from the _seven directory with the Bash tool.

    1. Confirm the layout wiring exists in source: `+layout.svelte` imports and renders `<TopNav />` and `<Footer />` and `{@render children()}`; `+layout.ts` sets `prerender = true`.
    2. Run the component tests proving the chrome components render: `pnpm test` (includes `TopNav.test.ts` and `Footer.test.ts`). These must pass.
    3. Produce a fresh prerendered build at the root base path and grep the emitted HTML for the nav wordmark on the home page AND two interior pages, proving chrome is on every page:
       ```bash
       BASE_PATH='' pnpm build
       grep -l "Michelle Ngo" build/index.html build/about/index.html build/contact/index.html
       ```
       All three files must match (the layout wordmark renders on each prerendered route). With trailingSlash='always', interior routes emit `<route>/index.html`.
    4. Run `pnpm test:prerender` to assert every route emits its `index.html` (no route silently dropped from the static output).

    If any interior page is missing from `build/`, that is a prerender/route issue from the copy (revisit Plan 01 Task 1) — do not add new routes or rewrite the layout in this phase (the carousel home and pages are Phase 2/3).
  </action>
  <verify>
    <automated>cd "C:/Users/Mkaru/Documents/Hello_World/hugginface_profile/Websites/michelle_ngo_websites/michelle_ngo_seven" && grep -q "TopNav" src/routes/+layout.svelte && grep -q "Footer" src/routes/+layout.svelte && pnpm test && BASE_PATH='' pnpm build && grep -l "Michelle Ngo" build/index.html build/about/index.html build/contact/index.html && pnpm test:prerender && echo CHROME_OK</automated>
  </verify>
  <acceptance_criteria>
    - `grep "TopNav" src/routes/+layout.svelte` and `grep "Footer" src/routes/+layout.svelte` both match
    - `src/routes/+layout.ts` contains `prerender` set to `true`
    - `pnpm test` passes (TopNav.test.ts and Footer.test.ts among them)
    - After `BASE_PATH='' pnpm build`, `build/index.html`, `build/about/index.html`, and `build/contact/index.html` all contain the string `Michelle Ngo`
    - `pnpm test:prerender` exits 0 (every route → index.html)
    - Verify command prints `CHROME_OK`
  </acceptance_criteria>
  <done>PAGE-05 confirmed: TopNav/Footer are wired in +layout.svelte and the nav wordmark appears in the prerendered home and interior pages; every route prerenders.</done>
</task>

</tasks>

<verification>
- `.github/workflows/deploy.yml` is the only deploy workflow; push-to-main; `BASE_PATH: ''`; CNAME-verify step present; no `michelle_ngo_four` string.
- `pnpm test` green (component chrome tests included); `pnpm test:prerender` green.
- `build/index.html`, `build/about/index.html`, `build/contact/index.html` all contain `Michelle Ngo`.
- `svelte.config.js` base path unchanged (`process.env.BASE_PATH ?? ''`).
</verification>

<success_criteria>
- Deploy wiring matches the apex/root-base-path pattern on push to main with the CNAME guard (sets up DEPL-02/DEPL-03 for Phase 5; no live cutover here).
- PAGE-05 satisfied: global nav + mobile menu + footer present on every prerendered page, verified by component tests and built-HTML grep.
</success_criteria>

<output>
After completion, create `.planning/phases/01-fork-foundation/01-02-SUMMARY.md` summarizing the workflow consolidation (single push-to-main, BASE_PATH=''), the deleted staging workflow, and the PAGE-05 chrome verification results.
</output>
