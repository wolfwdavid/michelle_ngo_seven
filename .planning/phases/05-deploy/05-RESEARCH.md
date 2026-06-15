# Phase 5: Deploy - Research

**Researched:** 2026-06-15
**Domain:** Static SvelteKit build + GitHub Pages CI + apex custom-domain DNS/cutover
**Confidence:** HIGH (build verified empirically; deploy mechanics verified against current GitHub docs + live `gh`/`npm` registry checks)

> No CONTEXT.md exists for this phase (`.planning/phases/05-deploy/` was empty at research time). There are therefore no locked user decisions, discretion areas, or deferred ideas to carry forward. If `/gsd:discuss-phase` is run before planning, re-check for a CONTEXT.md and prepend a `<user_constraints>` section.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| DEPL-01 | Static prerendered build via `@sveltejs/adapter-static` | **VERIFIED LOCALLY.** `BASE_PATH='' pnpm build` succeeds; emits `build/index.html`, 56 `build/watch/<id>/index.html`, 8 `build/work/<slug>/index.html`, `build/sitemap.xml` (70 URLs), 404.html fallback, all favicons/OG. `adapter-static strict:true` + `scripts/test-prerender-coverage.mjs` already gate this. Phase work = re-prove + lock as a verification task, not build config. |
| DEPL-02 | Automated deploy to GitHub Pages via CI on push to main | **BLOCKED by two repo-state facts:** (1) local branch is `master`, workflow triggers only on `push: branches:[main]`; (2) **no git remote configured** and no GitHub repo exists yet. The `.github/workflows/deploy.yml` itself is correct and complete. Phase work = create/connect remote, reconcile branch to `main`, enable Pages with `build_type=workflow`. |
| DEPL-03 | Serves at custom domain `michellengo.net` (CNAME committed, root base path) | `static/CNAME` → `build/CNAME` = `michellengo.net` (verified in build output). Root base path confirmed: built asset hrefs are relative (`./_app/...`). Phase work = set repo Pages `cname` via API + configure apex DNS at the registrar (EXTERNAL) + cutover from the old live site. |
</phase_requirements>

## Summary

Phase 5 is **predominantly verification plus one-time external enablement**, not construction. The hard engineering is already done and proven: `svelte.config.js` uses `@sveltejs/adapter-static@3.0.10` with `strict:true`, every route is prerenderable (dynamic `/watch/[id]` and `/work/[category]` both ship `EntryGenerator` `entries()` functions; `+layout.ts` sets `prerender = true` + `trailingSlash='always'`), and a clean `BASE_PATH='' pnpm build` was run during this research — it succeeded in ~6s and produced a fully static `build/` (56 watch pages, 8 category pages, 70-URL sitemap, CNAME, 404 fallback, all assets). `scripts/test-prerender-coverage.mjs` passes against that output. **DEPL-01 is effectively already met locally.**

The genuinely open work is operational and partly outside the repo. Two repo-state blockers must be cleared for DEPL-02: the local default branch is **`master`** but the deploy workflow only fires on **`main`**, and **there is no git remote / no GitHub repo yet** (`git remote -v` is empty). For DEPL-03, committing `static/CNAME` is necessary but **not sufficient** — GitHub's own docs state that when publishing from a custom Actions workflow, the settings UI does *not* create or read a CNAME file, so the repository's Pages **custom-domain setting must be set explicitly** (via `gh api`) for GitHub to provision the TLS certificate and unlock "Enforce HTTPS." Apex DNS (four A + four AAAA records at the registrar) and the cutover from the currently-live `michellengo.net` are **external, manual, user-performed** steps that the plan must call out as such.

**Primary recommendation:** Plan this phase as three task groups — (A) **Verify** the static build + prerender coverage + asset resolution locally (mostly already green); (B) **Enable** GitHub side via `gh` CLI: connect remote, reconcile branch to `main`, `POST /pages build_type=workflow`, then `PUT /pages cname=michellengo.net`; (C) **Cutover** external DNS + post-deploy HTTPS/live verification, clearly flagged as user-driven. Optionally bump three stale GitHub Actions to current majors.

## Standard Stack

This phase adds **no new application dependencies**. The relevant pieces already exist; the "stack" here is the deploy toolchain. Versions below were verified live against `npm` and the GitHub release API on 2026-06-15.

### Core (already present — verify, don't reinstall)
| Component | Version in repo | Latest | Purpose | Status |
|-----------|-----------------|--------|---------|--------|
| `@sveltejs/adapter-static` | 3.0.10 | 3.0.10 | Prerender whole app to static `build/` | Current ✓ |
| `@sveltejs/kit` | 2.59.1 | 2.65.1 | Framework; prerender + `entries()` | Minor drift, fine; no upgrade needed for phase |
| `svelte` | 5.55.5 | — | Runtime | Fine |
| pnpm | 11.0.9 (pinned) | — | Package manager (NOT npm) | Pinned, correct |
| Node | 22 (workflow + engines) | — | CI runtime | Fine |

### Supporting — GitHub Actions in `deploy.yml`
| Action | Pinned in workflow | Latest major | When to upgrade |
|--------|--------------------|--------------|-----------------|
| `actions/checkout` | v4 | v4 | Current ✓ |
| `actions/setup-node` | v4 | v4 | Current ✓ |
| `pnpm/action-setup` | **v4** (version 11.0.9, standalone) | **v6.0.9** | Optional. v4 still works; v6 is current. Low risk to leave. |
| `actions/upload-pages-artifact` | **v3** | **v5.0.0** (2026-04-10) | **Recommended bump.** Two majors behind. |
| `actions/deploy-pages` | **v4** | **v5.0.0** (2026-03-25) | **Recommended bump.** One major behind. |

**Note on the artifact-action pairing:** `upload-pages-artifact` and `deploy-pages` are a matched pair — the artifact format/permissions handshake is versioned together. If you bump one to v5, bump both to v5. Bumping is a one-line-each edit; leaving them at v3/v4 is acceptable for an initial ship (they are not yet deprecated/disabled), so treat the bump as a low-priority hardening task, not a blocker.

**Installation:** None. `pnpm install --frozen-lockfile` (as the workflow already does) is the only install. Do **not** run `npm install` — packageManager is pinned to `pnpm@11.0.9` and `engine-strict` is on.

**Version verification performed (2026-06-15):**
- `npm view @sveltejs/adapter-static version` → `3.0.10` (matches repo)
- `npm view @sveltejs/kit version` → `2.65.1`
- `gh release list --repo actions/deploy-pages` → latest `v5.0.0`
- `gh release list --repo actions/upload-pages-artifact` → latest `v5.0.0`
- `gh release list --repo pnpm/action-setup` → latest `v6.0.9`

## Architecture Patterns

### How this app prerenders (already implemented — confirm, don't rebuild)
```
src/routes/
├── +layout.ts            # export const prerender = true; trailingSlash = 'always'  ← whole-site prerender
├── +page.ts              # home (carousel rows) — flat prerendered
├── watch/[id]/+page.ts   # export const entries: EntryGenerator = () => videos.map(v => ({ id: v.id }))  → 56 pages
├── work/[category]/+page.ts # entries() = CATEGORIES.map(c => ({ category: categoryToSlug(c) }))  → 8 pages
├── work/+page.ts         # flat /work grid (client-side filter, browser-guarded URL read)
├── sitemap.xml/+server.ts# prerender=true endpoint → build/sitemap.xml (70 URLs, absolute https://michellengo.net URLs)
└── {about,press,contact,pbs-american-portrait}/  # flat prerendered pages
```

### Pattern 1: `entries()` for dynamic routes under `strict:true`
**What:** Parameterized routes (`[id]`, `[category]`) must enumerate every concrete path at build time or the page won't exist statically.
**When to use:** Already done for both dynamic routes. The plan must NOT remove or weaken these.
```typescript
// Source: src/routes/watch/[id]/+page.ts (verified in repo)
export const entries: EntryGenerator = () => videos.map((v) => ({ id: v.id }));
```
**Why `strict:true` alone is insufficient (the subtle pitfall):** `strict:true` fails the build if a *reachable* route is non-prerenderable, but if `entries()` returned **zero** entries it would emit zero HTML and the build would still pass green. That's exactly why `scripts/test-prerender-coverage.mjs` asserts hard counts (≥56 watch, ≥8 work). Keep that script in the verification path.

### Pattern 2: Apex/root base path → relative asset URLs
**What:** `paths.base = process.env.BASE_PATH ?? ''`. In CI `BASE_PATH:''`. adapter-static then emits **relative** asset hrefs.
**Verified in build output:** `build/index.html` contains `href="./favicon.png"`, `href="./_app/immutable/..."` — relative, no `/michelle_ngo_seven/` subpath leak anywhere. At the apex domain these resolve correctly.
**One nuance worth noting:** the prerendered CSS-referenced asset shows as `href="/_app/immutable/assets/hero-poster.<hash>.webp"` (root-absolute). At the apex root that's correct (`michellengo.net/_app/...`). It would only break under a subpath deploy — which this project deliberately dropped (Phase 01 decision: "Single push-to-main deploy workflow (BASE_PATH='' apex root); dropped _four subpath staging"). So no action needed.

### Anti-Patterns to Avoid
- **Running `npm` anything.** Breaks the pinned pnpm contract; can desync the lockfile and fail `--frozen-lockfile` in CI.
- **Hardcoding `/michelle_ngo_seven/` or any base prefix in links/assets.** Use SvelteKit `base` (already done). Verified none exist in `build/`.
- **Editing the committed CNAME to match a subpath, or expecting the settings UI to manage it.** Under an Actions-published site, GitHub disregards the settings-UI CNAME-file mechanism — you set the domain via the API/UI repo setting AND keep `build/CNAME`. Both, not either.
- **Force-pushing `master` over an established `main`** without first reconciling history (see Runtime State Inventory).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Prerendering all routes | A custom crawler/route list | adapter-static `strict:true` + `entries()` | Already wired; the framework enumerates and fails loud |
| Prerender-coverage proof | Manual `ls` counting | `scripts/test-prerender-coverage.mjs` (`pnpm test:prerender`) | Already authored; asserts hard counts that `strict` can't |
| Build-failure-on-bad-data proof | Eyeballing | `scripts/test-build-fails.mjs` (`pnpm test:build-fails`) | Already authored |
| CNAME injection into build | Post-build copy step | `static/CNAME` (Vite copies `static/` → `build/`) | Already done; workflow asserts `test -f build/CNAME` |
| Deploy to Pages | Manual `gh-pages` branch push | `upload-pages-artifact` + `deploy-pages` (OIDC, `id-token:write`) | Already the modern, correct mechanism in `deploy.yml` |
| Enabling Pages / setting domain | Clicking around the UI repeatedly | `gh api` POST/PUT to `/repos/{owner}/{repo}/pages` | Scriptable, reproducible, documented below |

**Key insight:** Almost everything in this phase is "verify the thing that already exists is healthy and then flip the external switches." The cost of this phase is operational correctness (branch, remote, Pages source, DNS, cutover), not code.

## Runtime State Inventory

> This phase is a **deploy/cutover**, not a rename — but cutover replaces a *live* external system, so the same "what's outside the repo?" discipline applies. Each category answered explicitly.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| **Stored data** | None — static site, no datastore. Catalog is `videos.json` baked into the build. | None. Verified: no DB, no server state. |
| **Live service config (UI/registrar, not in git)** | (1) **GitHub Pages settings** for the repo: Pages "Source" must be set to **GitHub Actions** (`build_type=workflow`) and **custom domain** set to `michellengo.net` — these live in repo settings, not git. (2) **Registrar DNS** for `michellengo.net`: apex A/AAAA records currently point at the **old host**; must be repointed to GitHub Pages IPs. (3) The **old michellengo.net hosting** is still live and will keep serving until DNS flips. | (1) `gh api` POST then PUT (below). (2) **USER, EXTERNAL** — edit registrar DNS. (3) **USER** — decide when/whether to decommission old host post-cutover. |
| **OS-registered state** | None — no scheduled tasks, services, or daemons involved. | None. |
| **Secrets/env vars** | `BASE_PATH` (set to `''` in CI only — no secret). Deploy uses the auto-provided `GITHUB_TOKEN` via `id-token:write` OIDC; **no PAT/secret to configure**. | None — verified workflow needs no repo secrets. |
| **Build artifacts / installed packages** | Local `build/` exists from this research run (gitignored, fine). `.svelte-kit/` generated. No stale installed packages. | None — `build/` is regenerated in CI; not committed. |

**Two concrete repo-state facts that block DEPL-02 (must be in the plan as explicit tasks):**
1. **Branch mismatch:** `git rev-parse --abbrev-ref HEAD` → **`master`**. The workflow triggers on `push: branches:[main]`. **Verified.** This is the documented michelle_ngo-fleet "master-vs-main" gotcha, and it is live here. The push to `main` will not fire the workflow until the branch is reconciled.
2. **No remote:** `git remote -v` is **empty** — the GitHub repo (`wolfwdavid/michelle_ngo_seven` per convention) does not yet exist / is not connected. `gh auth status` confirms logged in as `wolfwdavid`. **Verified.**

**The canonical cutover question:** *After `git push` is green and the workflow deploys, what still points at the OLD site?* Answer: the registrar's apex DNS records — until the user changes them, `michellengo.net` keeps resolving to the old host regardless of a successful Pages deploy. That DNS edit is the true cutover moment and is external.

## Common Pitfalls

### Pitfall 1: Branch is `master`, workflow only listens on `main`
**What goes wrong:** You push, nothing deploys, no error — the workflow simply never triggers.
**Why:** Local default branch is `master` (verified); `deploy.yml` has `on: push: branches:[main]`.
**How to avoid:** Reconcile before the first push. Options: rename locally (`git branch -m master main`) and push `main` as the GitHub default, **or** create the GitHub repo with `main` as default and push the renamed branch. Verify with `git rev-parse --abbrev-ref HEAD` == `main` and that GitHub's default branch == `main`.
**Warning sign:** A green local build but an empty Actions tab on GitHub.

### Pitfall 2: CNAME committed but custom domain not set in repo settings
**What goes wrong:** Site deploys to `wolfwdavid.github.io/...` but `michellengo.net` shows a 404 / no cert; "Enforce HTTPS" stays greyed out.
**Why:** GitHub docs (verified): when publishing from a **custom Actions workflow**, the settings UI does **not** create or read a CNAME file. The committed `build/CNAME` tells the *served site* its domain, but GitHub still needs the **repo Pages `cname` setting** to validate the domain and provision TLS.
**How to avoid:** Set it explicitly: `gh api -X PUT /repos/wolfwdavid/michelle_ngo_seven/pages -f cname=michellengo.net`. Keep `static/CNAME` too. You need **both**.
**Warning sign:** Pages shows "Domain's DNS record could not be retrieved" or HTTPS checkbox disabled.

### Pitfall 3: Apex domain DNS misconfigured (CNAME-at-apex / missing AAAA)
**What goes wrong:** Domain doesn't resolve to Pages, or resolves IPv4-only and intermittently fails; HTTPS never provisions.
**Why:** Apex (`michellengo.net`, no `www`) **cannot** use a plain CNAME record at the zone apex — it needs **A records** (and ideally **AAAA**) to GitHub's IPs, or registrar **ALIAS/ANAME**.
**How to avoid (USER, EXTERNAL — registrar):** Set four A records: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; and four AAAA records: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`. (Verified against GitHub Pages docs, 2026-06-15.)
**Warning sign:** `dig michellengo.net +short` returns the old host's IP, or returns no AAAA.

### Pitfall 4: "Enforce HTTPS" enabled too early
**What goes wrong:** Toggling HTTPS before the cert is issued breaks the site.
**Why:** GitHub provisions the Let's Encrypt cert only after DNS validates — "can take up to 24 hours" (verified).
**How to avoid:** Set the domain, wait for the "DNS check successful" + cert issuance, *then* enable HTTPS. This is a post-cutover step, not a pre-cutover one.

### Pitfall 5: `--frozen-lockfile` fails in CI on lockfile desync
**What goes wrong:** CI install step exits non-zero: lockfile out of sync with `package.json`.
**Why:** Any dependency edit not reflected in `pnpm-lock.yaml`.
**How to avoid:** Before pushing, run `pnpm install --frozen-lockfile` **locally** — it must pass with zero changes. If it complains, run `pnpm install` to resync and commit `pnpm-lock.yaml`. (No dependency changes are expected this phase, so this should already be clean — verify it.)
**Warning sign:** Local `pnpm install --frozen-lockfile` reports it would modify the lockfile.

### Pitfall 6 (FLAG, not necessarily fix): `static/robots.txt` is `Disallow: /`
**What goes wrong:** The production site at `michellengo.net` would tell all crawlers **not to index anything** — for a site that *replaces* a live, presumably-indexed portfolio, that silently kills SEO.
**Why:** `static/robots.txt` currently reads `User-agent: *\nDisallow: /` (verified). The committed `sitemap.xml` even emits 70 absolute `https://michellengo.net/...` URLs, which is contradictory with a blanket disallow — strong signal the disallow was a staging-noindex policy that leaked into the apex production config.
**How to handle:** This is **out of strict DEPL-01/02/03 scope** but is a real production-correctness issue for "replacing the live site." Surface it as an **Open Question for the planner/user**: confirm whether `michellengo.net` should be indexable (almost certainly yes). If yes, the fix is a one-line `Disallow:` → allow before cutover. Do not silently change it without confirming intent.

## Code Examples

### Verify the static build locally (DEPL-01)
```bash
# Source: package.json scripts + repo, run during this research (PASSED)
BASE_PATH='' pnpm build                 # must exit 0, "Using @sveltejs/adapter-static / Wrote site to build"
node scripts/test-prerender-coverage.mjs # PASS: 56 watch, 8 work, sitemap 70 URLs, all assets, CNAME
test -f build/CNAME && cat build/CNAME   # → michellengo.net
pnpm preview                             # serve build/ locally and click through nav/watch/work
```

### Confirm lockfile is CI-ready
```bash
pnpm install --frozen-lockfile           # must report nothing to change
```

### Reconcile branch master → main (DEPL-02 prerequisite)
```bash
git branch -m master main
# after remote exists:
git push -u origin main
# ensure GitHub default branch is 'main' (gh repo edit --default-branch main)
```

### Create/connect the GitHub repo (DEPL-02 prerequisite — owner wolfwdavid)
```bash
# If the repo does not exist yet (gh auth status confirms login as wolfwdavid):
gh repo create wolfwdavid/michelle_ngo_seven --private --source=. --remote=origin --push
# (or --public if intended). This sets origin and pushes the current branch.
```

### Enable GitHub Pages with the Actions workflow as source (DEPL-02)
```bash
# Source: GitHub REST API /repos/{owner}/{repo}/pages, verified 2026-06-15
# POST = create the Pages site, build_type=workflow (Actions source). Returns 201.
gh api -X POST /repos/wolfwdavid/michelle_ngo_seven/pages \
  -f build_type=workflow
```

### Set the custom domain + (later) enforce HTTPS (DEPL-03)
```bash
# PUT = update existing Pages site. Returns 204.
gh api -X PUT /repos/wolfwdavid/michelle_ngo_seven/pages \
  -f cname=michellengo.net

# AFTER DNS validates + cert issues (up to ~24h), then:
gh api -X PUT /repos/wolfwdavid/michelle_ngo_seven/pages \
  -F https_enforced=true

# Inspect current state at any time:
gh api /repos/wolfwdavid/michelle_ngo_seven/pages
```

### Apex DNS records (USER, EXTERNAL — at the domain registrar)
```
# A records (IPv4):
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
# AAAA records (IPv6):
2606:50c0:8000::153
2606:50c0:8001::153
2606:50c0:8002::153
2606:50c0:8003::153
```

### (Optional) bump the Pages actions to current majors
```yaml
# .github/workflows/deploy.yml
- uses: actions/upload-pages-artifact@v5   # was v3
- uses: actions/deploy-pages@v5            # was v4
# (optionally pnpm/action-setup@v6 — was v4)
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `gh-pages` branch / `peaceiris/actions-gh-pages` push | `upload-pages-artifact` + `deploy-pages` via OIDC (`id-token:write`) | Pages Actions GA, 2022–23 | Repo already uses the modern path — no migration |
| `deploy-pages@v4` / `upload-pages-artifact@v3` | `@v5` (both, Mar–Apr 2026) | 2026 | Optional hardening bump; v3/v4 still function |
| Branch-source Pages builds CNAME file automatically | Actions-source: settings UI does NOT manage CNAME file; set domain via API + commit `build/CNAME` | Actions source | Must set `cname` explicitly — see Pitfall 2 |
| `pnpm/action-setup@v4` | `@v6.0.9` | 2026 | Optional; v4 works |

**Deprecated/outdated:** Nothing in the repo is deprecated. The three actions are merely behind latest, not broken.

## Open Questions

1. **`robots.txt` blanket `Disallow: /` on the production apex**
   - What we know: `static/robots.txt` = `Disallow: /`; sitemap emits 70 indexable absolute URLs (contradiction). This replaces a presumably-indexed live site.
   - What's unclear: Whether the blanket disallow is intentional for launch (unlikely) or a leaked staging policy.
   - Recommendation: Planner surfaces to user. If the site should be discoverable, fix `robots.txt` before cutover (one-line change). Track as a candidate task, gated on user confirmation — do not auto-change.

2. **Does the GitHub repo exist yet, and what visibility?**
   - What we know: No remote configured locally; `gh` is authed as `wolfwdavid`; fleet convention is `wolfwdavid/<name>`.
   - What's unclear: Whether `wolfwdavid/michelle_ngo_seven` already exists empty, and public vs private (Pages on private repos needs appropriate plan; portfolio sites are typically public).
   - Recommendation: Plan a task that checks `gh repo view wolfwdavid/michelle_ngo_seven` first; create with `gh repo create` if absent. Confirm public/private with user (default to public for a public portfolio).

3. **Old-host decommission timing**
   - What we know: `michellengo.net` is currently live on another host; DNS flip is the cutover.
   - What's unclear: Whether the user wants the old host kept as fallback for a window.
   - Recommendation: Treat old-host teardown as a user decision *after* the new site is verified live + HTTPS-enforced. Out of repo scope.

4. **Action-version bump now or defer?**
   - What we know: `deploy-pages@v4`/`upload-pages-artifact@v3` work but are 1–2 majors behind v5.
   - Recommendation: Low-priority hardening task; bump both to v5 together if done. Not a blocker for first ship.

## Validation Architecture

> Nyquist validation is enabled (`.planning/config.json` → `workflow.nyquist_validation: true`).

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.5 (unit) + bespoke Node scripts (build/prerender gates) |
| Config file | `vitest` configured (project setup `vitest-setup-ui.ts`); deploy gates are standalone `.mjs` scripts under `scripts/` |
| Quick run command | `pnpm test` (vitest) / `node scripts/test-prerender-coverage.mjs` |
| Full suite command | `BASE_PATH='' pnpm build && node scripts/test-prerender-coverage.mjs && pnpm test` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | Exists? |
|--------|----------|-----------|-------------------|---------|
| DEPL-01 | Clean static build via adapter-static | build smoke | `BASE_PATH='' pnpm build` exits 0; logs "Using @sveltejs/adapter-static / Wrote site to build" | ✅ verified passing |
| DEPL-01 | Every route prerendered (counts) | artifact assertion | `node scripts/test-prerender-coverage.mjs` (≥56 watch, ≥8 work, sitemap ≥70, 404.html, assets) | ✅ verified passing |
| DEPL-01 | Build fails on invalid catalog | pipeline smoke | `node scripts/test-build-fails.mjs` (`pnpm test:build-fails`) | ✅ exists |
| DEPL-01 | No subpath/base leak; relative assets | grep assertion | `! grep -rq "michelle_ngo_seven" build/*.html` AND `grep -q 'href="\./_app' build/index.html` | ✅ verified manually; add as scripted check |
| DEPL-03 | CNAME present in artifact | file assertion | `test -f build/CNAME && grep -qx michellengo.net build/CNAME` | ✅ (also asserted in workflow) |
| DEPL-03 | Lockfile CI-ready | install smoke | `pnpm install --frozen-lockfile` reports no changes | ✅ runnable |
| DEPL-02 | Local branch is `main` | repo-state assertion | `[ "$(git rev-parse --abbrev-ref HEAD)" = main ]` | ❌ **currently `master`** — Wave 0 / fix task |
| DEPL-02 | Remote connected to wolfwdavid repo | repo-state assertion | `git remote get-url origin` non-empty; `gh repo view wolfwdavid/michelle_ngo_seven` succeeds | ❌ **no remote** — fix task |
| DEPL-02 | Pages source = Actions | API assertion | `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .build_type` == `workflow` | ❌ post-enable check |
| DEPL-02 | Push to main deploys | CI observation | latest run of `Deploy to GitHub Pages` workflow == success (`gh run list --workflow deploy.yml`) | ❌ post-push check |
| DEPL-03 | Domain set + HTTPS | API assertion | `gh api .../pages --jq '.cname,.https_enforced,.protected_domain_state'` → `michellengo.net`, `true`, `verified` | ❌ post-enable check |
| DEPL-03 | Site live at apex over HTTPS | HTTP check | `curl -sI https://michellengo.net/ | grep -E "200|HTTP"` and a deep route `curl -sI https://michellengo.net/watch/<id>/` | ❌ **post-cutover** (depends on external DNS) |

### Sampling Rate
- **Per task commit:** `BASE_PATH='' pnpm build && node scripts/test-prerender-coverage.mjs` (the build+coverage gate — fast, deterministic).
- **Per wave merge:** add `pnpm test` (vitest) + `pnpm install --frozen-lockfile` + branch/remote-state assertions.
- **Phase gate:** full local suite green, **then** the operational gates that depend on the external world (CI run success, `gh api .../pages` state, live `curl https://michellengo.net`). Split the gate explicitly into **pre-cutover** (everything provable in repo/CI) vs **post-cutover** (everything requiring DNS to have propagated). The phase can be marked code-complete on the pre-cutover gate; DEPL-03's live-HTTPS criterion completes only after the user's external DNS flip and cert issuance.

### Wave 0 Gaps
- [ ] Branch reconcile task: `master` → `main` (and set GitHub default branch). **Blocking DEPL-02.**
- [ ] Remote/repo bootstrap task: create/connect `wolfwdavid/michelle_ngo_seven`, `git push -u origin main`. **Blocking DEPL-02.**
- [ ] (Optional) a small scripted asset-path check (no `michelle_ngo_seven` in `build/*.html`, relative `_app` hrefs) — currently only verified manually.
- [ ] (Decision-gated) `robots.txt` indexability fix — pending user confirmation (Open Question 1).
- *Existing test infra (build smoke, prerender coverage, build-fails, vitest) already covers DEPL-01 and the artifact side of DEPL-03; no new framework install needed.*

## Sources

### Primary (HIGH confidence)
- Repo files read directly: `svelte.config.js`, `.github/workflows/deploy.yml`, `package.json`, `src/routes/+layout.ts`, `src/routes/watch/[id]/+page.ts`, `src/routes/work/[category]/+page.ts`, `src/routes/sitemap.xml/+server.ts`, `scripts/test-prerender-coverage.mjs`, `scripts/test-build-fails.mjs`, `static/CNAME`, `static/robots.txt`.
- Empirical: `BASE_PATH='' pnpm build` (succeeded), `node scripts/test-prerender-coverage.mjs` (PASS), `git rev-parse --abbrev-ref HEAD` (`master`), `git remote -v` (empty), `gh auth status` (`wolfwdavid`), `npm view` + `gh release list` version checks. All run 2026-06-15.
- GitHub Docs — Managing a custom domain (apex A/AAAA IPs; Actions-source CNAME behavior; Enforce HTTPS timing). https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- GitHub REST API — Pages (POST build_type=workflow create; PUT cname/https update). https://docs.github.com/en/rest/pages/pages

### Secondary (MEDIUM confidence)
- community discussion #51268 — enabling Pages via `gh api -X PUT .../pages -f build_type=workflow` (corroborates the REST docs). https://github.com/orgs/community/discussions/51268

### Tertiary (LOW confidence)
- None relied upon.

## Metadata

**Confidence breakdown:**
- DEPL-01 (static build/prerender): **HIGH** — built and asserted live this session.
- DEPL-02 (CI/branch/remote): **HIGH** — workflow read in full; blockers reproduced via git commands; `gh api` enable path confirmed against current docs.
- DEPL-03 (domain/DNS/HTTPS): **HIGH** for repo+API mechanics; **MEDIUM** for external timing (DNS propagation/cert issuance are outside our control, ~24h per docs).

**Research date:** 2026-06-15
**Valid until:** ~2026-07-15 (stable; re-check action major versions and GitHub Pages IPs if planning slips past 30 days).
