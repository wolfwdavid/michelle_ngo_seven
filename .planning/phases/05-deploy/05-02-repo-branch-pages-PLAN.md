---
phase: 05-deploy
plan: 02
type: execute
wave: 2
depends_on: ["05-01"]
files_modified: []
autonomous: true
requirements: [DEPL-02]
must_haves:
  truths:
    - "Local working branch is `main` (renamed from master) and GitHub default branch is `main`"
    - "origin remote points at wolfwdavid/michelle_ngo_seven and main is pushed"
    - "GitHub Pages is enabled with the Actions workflow as source (build_type=workflow)"
    - "The deploy.yml workflow runs on push to main and completes successfully"
  artifacts:
    - path: ".github/workflows/deploy.yml"
      provides: "CI workflow that builds at BASE_PATH='' and deploys to Pages (already correct — triggered, not edited)"
      contains: "branches: [main]"
  key_links:
    - from: "git push origin main"
      to: ".github/workflows/deploy.yml"
      via: "on: push: branches:[main] trigger"
      pattern: "branches:\\s*\\[main\\]"
    - from: "GitHub Pages site"
      to: "actions/deploy-pages workflow run"
      via: "build_type=workflow (Actions source)"
      pattern: "build_type.*workflow"
---

<objective>
Achieve DEPL-02: make CI actually deploy. Clear the two live repo-state blockers (branch is `master` not `main`; no remote configured), connect the already-existing GitHub repo, enable Pages with the Actions workflow as source, and confirm the deploy.yml run succeeds.

Purpose: deploy.yml is correct and complete but has never fired — it triggers only on `main` and there is no remote. The repo `wolfwdavid/michelle_ngo_seven` ALREADY EXISTS (PUBLIC) with zero branches pushed. This plan wires git → GitHub → Pages so a push to main builds and publishes.
Output: main branch pushed, Pages source = workflow, a green deploy run, site live at the default *.github.io URL (custom domain comes in Plan 03).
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

@.github/workflows/deploy.yml
@CLAUDE.md
</context>

<interfaces>
<!-- Verified live repo state at planning time (do not re-derive — act on it): -->
<!-- git rev-parse --abbrev-ref HEAD  → master   (must become main) -->
<!-- git remote -v                    → empty    (no origin) -->
<!-- gh repo view wolfwdavid/michelle_ngo_seven → EXISTS, visibility PUBLIC, defaultBranchRef name "" (no branches pushed) -->
<!-- gh auth status → logged in as wolfwdavid -->
<!-- => Do NOT run `gh repo create` (repo exists). Add origin + push instead. -->
</interfaces>

<tasks>

<task type="auto">
  <name>Task 1: Reconcile branch master → main and connect the existing origin remote</name>
  <read_first>
    - .github/workflows/deploy.yml (line 6-9: `on: push: branches: [main]` — the workflow ONLY fires on main; this is why the rename is mandatory)
    - .planning/phases/05-deploy/05-RESEARCH.md (Runtime State Inventory + Pitfall 1: branch is master, repo exists at wolfwdavid/michelle_ngo_seven with no branches; "No remote" blocker)
    - CLAUDE.md (global rule: strip any AI-assistant mentions from commit messages — keep messages focused on the change)
  </read_first>
  <action>
    The GitHub repo wolfwdavid/michelle_ngo_seven already exists (PUBLIC, no branches yet), so do NOT create it. Run, in order:

    1. Rename the local branch: `git branch -m master main`
    2. Add the existing repo as origin (HTTPS, matching gh auth protocol):
       `git remote add origin https://github.com/wolfwdavid/michelle_ngo_seven.git`
    3. Confirm the working tree is committed. If Plan 05-01 left uncommitted changes (robots.txt, scripts/test-asset-paths.mjs, package.json, pnpm-lock.yaml), stage and commit them first with a focused message, e.g.:
       `git add -A && git commit -m "chore(deploy): allow indexing in robots.txt and add asset-path build gate"`
       (Do NOT mention any AI assistant in the message — global CLAUDE.md rule.)
    4. Push and set upstream: `git push -u origin main`
    5. Set the GitHub default branch to main: `gh repo edit wolfwdavid/michelle_ngo_seven --default-branch main`

    Do NOT force-push; the remote has no branches so a normal push is clean.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && [ "$(git rev-parse --abbrev-ref HEAD)" = main ] && git remote get-url origin | grep -q 'wolfwdavid/michelle_ngo_seven' && git ls-remote --heads origin main | grep -q refs/heads/main && [ "$(gh repo view wolfwdavid/michelle_ngo_seven --json defaultBranchRef --jq .defaultBranchRef.name)" = main ] && echo BRANCH_REMOTE_OK</automated>
  </verify>
  <acceptance_criteria>
    - `git rev-parse --abbrev-ref HEAD` outputs `main`
    - `git remote get-url origin` contains `wolfwdavid/michelle_ngo_seven`
    - `git ls-remote --heads origin main` shows `refs/heads/main` (branch pushed to GitHub)
    - `gh repo view wolfwdavid/michelle_ngo_seven --json defaultBranchRef --jq .defaultBranchRef.name` outputs `main`
    - The working tree is clean (`git status --porcelain` empty) — all Plan 05-01 changes committed
    - Combined check prints `BRANCH_REMOTE_OK`
  </acceptance_criteria>
  <done>Local and remote default branch are both `main`, origin is connected to the existing wolfwdavid/michelle_ngo_seven repo, and main is pushed — the workflow trigger condition is now satisfiable.</done>
</task>

<task type="auto">
  <name>Task 2: Enable GitHub Pages with the Actions workflow as source and confirm the deploy run succeeds</name>
  <read_first>
    - .github/workflows/deploy.yml (permissions: pages:write + id-token:write; build job asserts build/CNAME; upload-pages-artifact@v3 + deploy-pages@v4 — the run we are confirming)
    - .planning/phases/05-deploy/05-RESEARCH.md ("Enable GitHub Pages with the Actions workflow as source" code block: `gh api -X POST /repos/wolfwdavid/michelle_ngo_seven/pages -f build_type=workflow`, returns 201; verify with `--jq .build_type` == workflow)
  </read_first>
  <action>
    With main pushed (Task 1), enable Pages with Actions as the source, then confirm the workflow deployed:

    1. Enable Pages (Actions source). Returns 201 on first enable:
       `gh api -X POST /repos/wolfwdavid/michelle_ngo_seven/pages -f build_type=workflow`
       If it returns 409 (already exists), instead run:
       `gh api -X PUT /repos/wolfwdavid/michelle_ngo_seven/pages -f build_type=workflow`
    2. Confirm the source: `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .build_type` MUST output `workflow`.
    3. The push from Task 1 should have already triggered the "Deploy to GitHub Pages" workflow. Trigger/observe a run:
       - List runs: `gh run list --workflow deploy.yml -L 5`
       - If no run exists yet (e.g. Pages was enabled after the push), dispatch one: `gh workflow run deploy.yml --ref main`
       - Watch the latest run to completion: `gh run watch $(gh run list --workflow deploy.yml -L 1 --json databaseId --jq '.[0].databaseId') --exit-status`
    4. Confirm conclusion is success: the latest deploy.yml run's conclusion MUST be `success`.

    If the run fails, read the failing step logs (`gh run view <id> --log-failed`) and report the root cause — do NOT silently retry. Likely causes to check first: frozen-lockfile desync (should be clean from 05-01) or a missing build/CNAME (asserted in the workflow).
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && [ "$(gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .build_type)" = workflow ] && [ "$(gh run list --workflow deploy.yml -L 1 --json conclusion --jq '.[0].conclusion')" = success ] && echo PAGES_DEPLOY_OK</automated>
  </verify>
  <acceptance_criteria>
    - `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .build_type` outputs `workflow`
    - `gh run list --workflow deploy.yml -L 1 --json conclusion --jq '.[0].conclusion'` outputs `success`
    - `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .html_url` returns a non-empty Pages URL (the default *.github.io serving URL)
    - Combined check prints `PAGES_DEPLOY_OK`
  </acceptance_criteria>
  <done>Pages is enabled with the Actions workflow as source and the deploy.yml run completed successfully — pushing to main now deploys the site to GitHub Pages.</done>
</task>

</tasks>

<verification>
- `git rev-parse --abbrev-ref HEAD` == main; GitHub default branch == main; origin == wolfwdavid/michelle_ngo_seven.
- `gh api .../pages --jq .build_type` == workflow.
- Latest deploy.yml run conclusion == success.
</verification>

<success_criteria>
DEPL-02 met: a push to `main` triggers the CI workflow, which builds at root base path and deploys to GitHub Pages successfully. The site is reachable at the default Pages URL (custom domain is wired in Plan 03).
</success_criteria>

<output>
After completion, create `.planning/phases/05-deploy/05-02-SUMMARY.md` recording: the rename, the origin URL, the Pages build_type, the deploy run id + conclusion, and the live *.github.io html_url.
</output>
