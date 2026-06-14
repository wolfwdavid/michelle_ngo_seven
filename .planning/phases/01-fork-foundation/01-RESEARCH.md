# Phase 1: Fork & Foundation - Research

**Researched:** 2026-06-14
**Domain:** SvelteKit 2 / Svelte 5 static-site fork, GitHub Pages deploy rewiring, Zod build-time data validation
**Confidence:** HIGH (the source fork was inspected file-by-file; stack is fully pinned and present on disk)

## Summary

Phase 1 is a **mechanical fork** of `michelle_ngo_four` into `michelle_ngo_seven`. The two directories are siblings under `michelle_ngo_websites/`. `_four` is a fully working SvelteKit 2.59 / Svelte 5.55 / Tailwind v4 / `adapter-static` app with a Zod-validated `videos.json` data layer, a build-time validation Vite plugin, and global chrome (TopNav + MobileMenu + Footer) already wired into `+layout.svelte`. The phase goal is to copy `_four`'s source (NOT `node_modules`, `.git`, `build/`, or `.svelte-kit/`), rename project identity, point the deploy at the new repo with a **root base path**, and confirm `build` + `dev` work and that data validation fails the build on a bad row.

The single most important configuration fact: **`_four` already targets `michellengo.net`** — it is the live site `_seven` replaces. The CNAME (`michellengo.net`), the sitemap host, the OG image host, and the about-page schema URL are **already correct** and require NO change. `_four` runs two deploy workflows: `deploy.yml` (staging, `BASE_PATH=/michelle_ngo_four` subpath at `wolfwdavid.github.io/michelle_ngo_four/`) and `deploy-production.yml` (apex, `BASE_PATH=''`, manual dispatch). For `_seven` going straight to the root custom domain, the **apex/empty-base-path pattern from `deploy-production.yml` becomes the primary push-to-main workflow** — the subpath staging workflow should be dropped or repurposed.

**Primary recommendation:** Copy `_four` source via a curated file list (exclude generated/VCS dirs), change exactly 3 identity strings + 2 deploy comments, replace the deploy workflow set with a single root-base-path push-to-main workflow, run `pnpm install` then `pnpm build` and `pnpm test`, and prove DATA-03 with the existing `scripts/test-build-fails.mjs`.

## Standard Stack

This phase introduces NO new libraries. It reuses `_four`'s exact pinned stack. All versions verified from `michelle_ngo_four/package.json` (read 2026-06-14). Every dep is an EXACT pin (no `^`/`~`) — a locked-in convention from `_four`'s Phase 1; preserve it.

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@sveltejs/kit` | 2.59.1 | App framework / router / prerender | Locked by constraint — match `_four` so components work without rewrites |
| `svelte` | 5.55.5 | UI runtime (runes: `$props`, `$state`, `$derived`, `$effect`) | Components use Svelte 5 runes; downgrade would break them |
| `@sveltejs/adapter-static` | 3.0.10 | Prerender every route to static HTML | DEPL-01 requires fully static output for GitHub Pages |
| `@tailwindcss/vite` + `tailwindcss` | 4.3.0 | Tailwind v4 (Vite-plugin mode, no PostCSS) | Loaded as a Vite plugin; ORDER matters (see Pattern 1) |
| `zod` | 4.4.3 | `videos.json` schema validation (CONT-01) | Zod 4 APIs in use: `z.iso.date()`, `z.url()`, `z.strictObject`, `z.discriminatedUnion`, `z.prettifyError` |
| `vite` | 8.0.7 | Build tool / dev server | Hosts the `validate-videos` plugin and tailwind plugin |
| `typescript` | 5.9.3 | Type checking (`pnpm check`) | `noUncheckedIndexedAccess` + `strict` enabled |

### Supporting (dev / quality tooling)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `vitest` + `@vitest/coverage-v8` | 4.1.5 | Unit/data/UI tests (two-project split: node + jsdom) | `pnpm test` — the forked test suite must stay green |
| `jsdom` | 29.1.1 | DOM env for component/route tests | UI project in vitest config |
| `eslint` + `typescript-eslint` + `eslint-plugin-svelte` | 9.39.4 / 8.59.2 / 3.17.1 | Linting | `pnpm lint` |
| `prettier` + `prettier-plugin-svelte` | 3.8.3 / 3.5.1 | Formatting | `pnpm format` |
| `husky` + `lint-staged` | 9.1.7 / 17.0.4 | Pre-commit hook (`pnpm lint-staged`) | Runs on commit; `prepare` script installs it |
| `svelte-check` | 4.4.6 | Type-aware Svelte diagnostics | `pnpm check` |

### Package Manager — CRITICAL
**`_four` uses pnpm, NOT npm.** Evidence:
- `package.json` → `"packageManager": "pnpm@11.0.9"`, `"engines": { "node": ">=22" }`
- Lockfile is `pnpm-lock.yaml` (103 KB). There is **no** `package-lock.json`.
- `.npmrc` contains `engine-strict=true`.
- `pnpm-workspace.yaml` exists (`allowBuilds: esbuild: true`).
- Both deploy workflows use `pnpm/action-setup@v4` + `pnpm install --frozen-lockfile`.
- Husky pre-commit runs `pnpm lint-staged`.

**Local environment confirms:** `node v22.14.0`, `pnpm 11.0.9` (exact match to the pin), `npm 10.9.2` all present.

> **Lockfile-mismatch resolution the plan MUST handle:** The phase success criteria text says `npm install`, but the project is pnpm-based with a frozen `pnpm-lock.yaml` and `engine-strict=true`. **Recommendation: standardize on `pnpm install` / `pnpm build` and copy `pnpm-lock.yaml` so `--frozen-lockfile` works in CI unchanged.** If the team insists on npm, then `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.npmrc` (engine-strict), and the deploy workflows' pnpm steps ALL must be replaced with npm equivalents and a fresh `package-lock.json` generated — a larger change with no upside. Treat "use pnpm" as the recommended path and flag the success-criterion wording as loose phrasing, not a real npm requirement.

**Installation (recommended):**
```bash
# after copying source + lockfile into michelle_ngo_seven/
pnpm install
pnpm build      # also triggers the validate-videos plugin
```

**Version verification:** Versions are taken from the on-disk `_four/package.json` (the exact thing being forked), not from training data or the registry. Because the fork must reproduce `_four` byte-for-byte, the authoritative source IS that file — do not "upgrade" during the fork. Any version bump is out of scope for a clean fork.

## Architecture Patterns

### Recommended Project Structure (copied verbatim from `_four`)
```
michelle_ngo_seven/
├── .github/workflows/      # deploy workflow(s) — REWIRE (see Deploy Rewiring)
├── src/
│   ├── app.css             # Tailwind v4 entry (imported by +layout.svelte)
│   ├── app.html
│   ├── lib/
│   │   ├── data/           # CONT-01 data layer (schema.ts, videos.ts, videos.json, index.ts, categories.ts + tests)
│   │   └── components/     # TopNav, MobileMenu, Footer, VideoCard, HeroPoster, CategoryTag, ContactBlock (+ .ts helpers + tests)
│   └── routes/             # +layout.svelte (PAGE-05 chrome), +page, about/, work/, watch/[id]/, press/, contact/, pbs-american-portrait/, sitemap.xml/
├── static/                 # CNAME (michellengo.net), .nojekyll, favicons, og-image.jpg, robots.txt
├── scripts/                # test-build-fails.mjs (DATA-03 smoke), test-prerender-coverage.mjs
├── svelte.config.js        # adapter-static + paths.base from BASE_PATH env
├── vite.config.ts          # tailwind + validate-videos plugin + sveltekit + vitest config
├── package.json            # RENAME "name"
├── pnpm-lock.yaml          # COPY (keeps --frozen-lockfile working)
├── pnpm-workspace.yaml, .npmrc, .nvmrc, tsconfig.json, eslint.config.js, .prettierrc, .prettierignore, .gitignore
└── README.md               # generic sv template — optionally refresh
```

### Pattern 1: Tailwind v4 plugin must precede sveltekit() in Vite plugin order
**What:** In `vite.config.ts`, plugins are `[tailwindcss(), validateVideosPlugin(), sveltekit()]`. Order is load-bearing.
**When to use:** Always — copy as-is. Do not reorder.
```ts
// Source: michelle_ngo_four/vite.config.ts (line 72)
plugins: [tailwindcss(), validateVideosPlugin(), sveltekit()],
```

### Pattern 2: Base-path-safe links via `$app/paths`
**What:** Every internal link uses `${base}/...` (from `$app/paths`), and the home link is `base || '/'`. This is why `_four` works at BOTH a subpath (`/michelle_ngo_four/`) and root (`''`).
**When to use:** Already pervasive in TopNav, MobileMenu, VideoCard, CategoryTag, and `+layout.svelte` favicon links. **No change needed for `_seven`** — with `BASE_PATH=''` the same code emits root-relative links.
```svelte
// Source: michelle_ngo_four/src/lib/components/TopNav.svelte (line 126)
<a href={base || '/'} class="...">Michelle Ngo</a>
```

### Pattern 3: Build-time Zod validation as a Vite `buildStart` plugin (CONT-01 / DATA-03)
**What:** `validateVideosPlugin()` reads `src/lib/data/videos.json` in `buildStart`, runs `VideoArraySchema.safeParse`, and calls `this.error(...)` on failure (Rollup contract guarantees a non-zero exit). It also enforces a cross-row `(source, id)` uniqueness constraint that a per-record schema can't.
**When to use:** This IS the CONT-01 mechanism. Copy `vite.config.ts` + `src/lib/data/schema.ts` unchanged.
```ts
// Source: michelle_ngo_four/vite.config.ts (validateVideosPlugin)
buildStart() {
  const raw = JSON.parse(readFileSync(resolve(__dirname, 'src/lib/data/videos.json'), 'utf-8'));
  const result = VideoArraySchema.safeParse(raw);
  if (!result.success) this.error(`videos.json failed schema validation:\n${z.prettifyError(result.error)}`);
  // ...plus (source,id) uniqueness loop
}
```
Note: `src/lib/data/videos.ts` ALSO calls `VideoArraySchema.parse(rawVideos)` at module load — this is intentional (belt-and-suspenders + materializes Zod `.default()` values for `featured`/`hidden`/`tags`). Keep both.

### Pattern 4: Global chrome in `+layout.svelte` (PAGE-05)
**What:** `+layout.svelte` imports `app.css`, renders `<TopNav />`, then `{@render children()}`, then `<Footer />`. Every route inherits nav + footer. `+layout.ts` sets `prerender = true` and `trailingSlash = 'always'` (directory-shaped output for adapter-static).
**When to use:** This IS the PAGE-05 mechanism. Copy `+layout.svelte` + `+layout.ts` unchanged.
```svelte
// Source: michelle_ngo_four/src/routes/+layout.svelte (lines 38-42)
<TopNav />
{@render children()}
<Footer />
```

### Anti-Patterns to Avoid
- **Copying `node_modules/`, `.git/`, `build/`, `.svelte-kit/`:** Slow, breaks git history, ships stale generated artifacts. Regenerate via `pnpm install` + `pnpm build` + `svelte-kit sync`.
- **Switching to npm "because the criterion said npm":** Introduces a lockfile rewrite and contradicts `engine-strict` + every CI step. Use pnpm.
- **Setting a non-empty `BASE_PATH` for `_seven`:** It deploys to the root of `michellengo.net`. `BASE_PATH` must be `''` (the `paths.base` default already handles this when the env var is unset).
- **Reordering Vite plugins or "modernizing" Zod calls:** A clean fork reproduces working code; changes belong to later phases.
- **Editing the many `michelle_ngo_four` strings inside `.planning/` and `_prep/`:** Those directories are NOT copied (see Runtime State Inventory). Don't carry them over.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Fail the build on bad catalog data | A custom JSON checker / CI grep | The existing `validateVideosPlugin` in `vite.config.ts` | Already handles JSON parse errors, per-field Zod errors with row index (`z.prettifyError`), and cross-row uniqueness; proven by `scripts/test-build-fails.mjs` |
| Prove DATA-03 actually fails the build | A manual "I edited it and it broke" check | `scripts/test-build-fails.mjs` (`pnpm test:build-fails`) | Snapshots `videos.json`, corrupts row 0's category, runs build, asserts non-zero exit, restores — idempotent and CI-safe |
| Base-path-safe internal links | A custom URL prefixer | `$app/paths` `base` + `${base}/...` template literals | Already pervasive; works at both subpath and root |
| Static output for GitHub Pages | Hand-rolled HTML export | `@sveltejs/adapter-static` (already configured) | Emits `build/` with `.nojekyll`, copies `static/` (incl. CNAME) |
| Confirm every route prerendered | Manual click-through | `scripts/test-prerender-coverage.mjs` (`pnpm test:prerender`) | Asserts each route emits `<route>/index.html` |

**Key insight:** `_four` already solved every Phase 1 problem. The risk in this phase is NOT building things — it's accidentally *omitting* a file, copying a *generated* one, or flipping the base path the wrong way. Treat the fork as a copy-and-verify exercise.

## Runtime State Inventory

This is a fork/rename phase, so runtime/identity state must be audited beyond a file grep.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | None — site is fully static, no DB/datastore. `videos.json` is the only "data" and is copied verbatim. | None |
| Live service config (UI/external, not in git) | **GitHub Pages settings for `wolfwdavid/michelle_ngo_seven`** must be set to "GitHub Actions" source. **DNS for `michellengo.net`** currently points at the live `_four` deployment — cutover to `_seven`'s Pages is a Phase 5 deploy concern, NOT Phase 1; Phase 1 only commits the CNAME + workflow. | Phase 5: enable Pages (Actions source) in repo settings; verify DNS/apex CNAME. Phase 1: no live change. |
| OS-registered state | None — no Task Scheduler / pm2 / systemd / launchd registrations involved. | None — verified (static web project). |
| Secrets / env vars | None requiring rename. Only env var is `BASE_PATH` (set by the workflow, not a secret). No `.env` files tracked (`.gitignore` excludes `.env*`). No `.env.example` in `_four`. | None |
| Build artifacts / installed packages | `_four/node_modules/`, `_four/.svelte-kit/`, `_four/build/` are stale-by-definition and MUST NOT be copied. `_seven` regenerates them via `pnpm install` + `svelte-kit sync` + `pnpm build`. | Do not copy; regenerate |

### Identity strings — EXACT change list
The canonical question — *after every file is updated, what still references the old name?* — has a small, enumerable answer because the `michelle_ngo_four` / `michelle-ngo-four` string barely appears in **source** (most hits are in `.planning/` and `_prep/`, which are NOT copied).

**Source/config files that contain an identity string to change:**
1. `package.json` line 2: `"name": "michelle-ngo-four"` → `"michelle-ngo-seven"`. (REQUIRED)
2. `.github/workflows/deploy-production.yml` line 5 (comment): mentions `BASE_PATH=/michelle_ngo_four` and `wolfwdavid.github.io/michelle_ngo_four/`. (Will be replaced wholesale when the deploy workflow is rewired — see below.)
3. `src/routes/sitemap.xml/+server.ts` lines 14-15 (comment only): references the `michelle_ngo_four` staging host. Cosmetic; the emitted `SITE = 'https://michellengo.net'` is already correct. Update the comment for accuracy or leave it — non-functional. (OPTIONAL)
4. `README.md`: generic `sv` template (says "sv"/"my-app"), no `_four` string but stale. (OPTIONAL refresh to describe `_seven`.)

**Domain strings that are ALREADY CORRECT (do NOT change):**
- `static/CNAME` = `michellengo.net` ✓
- `src/routes/+layout.svelte` OG/Twitter image host `https://michellengo.net{base}/...` ✓
- `src/routes/about/+page.svelte` schema `url: 'https://michellengo.net/about/'` ✓
- `src/routes/sitemap.xml/+server.ts` `SITE = 'https://michellengo.net'` ✓
- `src/lib/components/ContactBlock.svelte` mentions "michellengo.net cutover window" (copy text) ✓

> Because `_seven` replaces the *same* live domain `_four` already targets, the rename is overwhelmingly about the **repo name** (`michelle_ngo_four` → `michelle_ngo_seven`) and the **base path** (subpath → root), not the public domain.

## Deploy Rewiring (DEPL-02 / DEPL-03 — context for Phase 1 wiring)

**`_four`'s two-workflow model:**
- `deploy.yml` (push to main): builds with `BASE_PATH: /${{ github.event.repository.name }}` → deploys to `wolfwdavid.github.io/michelle_ngo_four/` (staging subpath).
- `deploy-production.yml` (manual `workflow_dispatch` only): builds with `BASE_PATH: ''`, verifies `build/CNAME` exists, deploys to apex `michellengo.net`.

**`_seven` is going straight to the root custom domain.** Recommendation for the workflow this phase commits:
- Use a **single workflow on push to main** that builds with **`BASE_PATH: ''`** (root). This is the `deploy-production.yml` build/verify steps promoted to the `on: push: branches: [main]` trigger.
- Keep the `Verify CNAME in build artifact` step (`test -f build/CNAME`) — it protects DEPL-03.
- Drop `deploy.yml`'s subpath staging step (no `michelle_ngo_four` subpath staging exists for `_seven`), OR keep a separate subpath workflow only if a staging URL is desired — but the success criterion is "builds + runs" so a single root workflow is the simplest correct wiring.
- pnpm steps stay (`pnpm/action-setup@v4` version `11.0.9` + `pnpm install --frozen-lockfile` + `pnpm build`).

**Key config values (copy exactly):**
- `svelte.config.js`: `paths.base = process.env.BASE_PATH ?? ''` — **no change**. With `BASE_PATH` unset (local) or `''` (CI), base is empty = root. This already does the right thing for a custom-domain root deploy.
- adapter-static: `pages/assets: 'build'`, `fallback: '404.html'`, `strict: true` — no change.
- Set repo Pages source to "GitHub Actions" (settings, Phase 5).

## Common Pitfalls

### Pitfall 1: Copying generated/VCS directories
**What goes wrong:** Copying `node_modules/`, `.git/`, `.svelte-kit/`, `build/` from `_four` brings 100s of MB, wrong git history, and stale artifacts that mask real build errors.
**Why it happens:** A naive recursive copy (`cp -r _four/* _seven/`) grabs everything.
**How to avoid:** Copy an explicit allowlist of source/config files + dirs (`src`, `static`, `scripts`, `.github`, and the root config files). The `_seven/.git` already exists (repo initialized) — never overwrite it.
**Warning signs:** `_seven/` suddenly > 100 MB; `git log` shows `_four`'s commits.

### Pitfall 2: Using npm against a pnpm project
**What goes wrong:** `npm install` ignores `pnpm-lock.yaml`, may resolve different transitive versions, and `engine-strict=true` + CI `--frozen-lockfile` (pnpm) then mismatch.
**Why it happens:** The success-criterion text literally says `npm install`.
**How to avoid:** Use `pnpm install`. Copy `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.npmrc`. pnpm 11.0.9 is already installed locally.
**Warning signs:** A new `package-lock.json` appears; CI `pnpm install --frozen-lockfile` fails with "lockfile not found / out of date".

### Pitfall 3: Setting a non-empty BASE_PATH
**What goes wrong:** All asset/link URLs get a `/michelle_ngo_seven/` prefix and 404 at the apex domain.
**Why it happens:** Carrying over `_four`'s `deploy.yml` subpath line `BASE_PATH: /${{ github.event.repository.name }}`.
**How to avoid:** Build with `BASE_PATH: ''` (or unset). Use the apex pattern from `deploy-production.yml`.
**Warning signs:** Local `pnpm build && pnpm preview` shows broken CSS/links, or deployed site 404s on every asset.

### Pitfall 4: Forgetting `static/CNAME` or `.nojekyll`
**What goes wrong:** Without `CNAME`, Pages drops the custom domain on each deploy; without `.nojekyll`, Pages' Jekyll step can strip `_`-prefixed files.
**Why it happens:** `static/` not fully copied.
**How to avoid:** Copy `static/` wholesale (it has `CNAME`, `.nojekyll`, favicons, `og-image.jpg`, `robots.txt`). The deploy workflow's `Verify CNAME in build artifact` step is the guard.
**Warning signs:** `build/CNAME` missing after build; verify step fails.

### Pitfall 5: Husky `prepare` failing in CI / fresh clone
**What goes wrong:** `package.json` `"prepare": "husky"` runs on install; in CI without a git dir or with husky absent it can error.
**Why it happens:** Husky pre-commit (`pnpm lint-staged`) is a local-dev convenience.
**How to avoid:** It works in `_four` CI (pnpm install runs prepare fine because husky is a dep). Keep as-is; if CI ever complains, the standard fix is `husky` tolerating non-git/CI environments (husky v9 already no-ops gracefully). No action expected.
**Warning signs:** `pnpm install` errors on `prepare` step.

## Code Examples

### Curated copy (Git Bash) — what to copy, what to exclude
```bash
# Run from michelle_ngo_websites/. _seven/.git and _seven/.planning already exist — don't touch them.
SRC=michelle_ngo_four
DST=michelle_ngo_seven
for item in src static scripts .github \
            svelte.config.js vite.config.ts vitest-setup-ui.ts \
            package.json pnpm-lock.yaml pnpm-workspace.yaml \
            tsconfig.json eslint.config.js \
            .npmrc .nvmrc .prettierrc .prettierignore .gitignore .vscode .husky; do
  cp -r "$SRC/$item" "$DST/$item"
done
# Explicitly NOT copied: node_modules/ .git/ .svelte-kit/ build/ .planning/ _prep/ CLAUDE.md README.md(optional) --version/
```

### Identity rename
```bash
# package.json name (the one REQUIRED functional change)
# "michelle-ngo-four" -> "michelle-ngo-seven"
```

### Verify build + data validation + chrome
```bash
cd michelle_ngo_seven
pnpm install
pnpm build                 # success criterion 1: clean build, exit 0
pnpm test:build-fails      # success criterion 2: corrupts videos.json, asserts build FAILS, restores
pnpm test                  # forked vitest suite stays green
pnpm preview               # spot-check nav + footer render
```

## State of the Art

| Old Approach | Current Approach (in `_four`, keep) | When Changed | Impact |
|--------------|-------------------------------------|--------------|--------|
| Tailwind via PostCSS config | Tailwind v4 via `@tailwindcss/vite` plugin | Tailwind v4 (2024-2025) | No `tailwind.config.js`/`postcss.config.js`; plugin order matters |
| `z.string().date()` / regex date | `z.iso.date()` | Zod 4 | Strict YYYY-MM-DD built-in (in schema.ts) |
| `z.formatError` | `z.prettifyError` | Zod 4 (formatError deprecated) | Row-indexed readable build errors |
| `vitest.workspace.ts` | inline `test.projects` in `vite.config.ts` | Vitest 4 | Two-project (node/jsdom) split lives in vite.config.ts |

**Deprecated/outdated:** Nothing to remove — `_four` is already current. A clean fork should NOT bump versions.

## Open Questions

1. **Single vs. two deploy workflows for `_seven`?**
   - What we know: `_four` has staging (subpath) + production (apex/manual). `_seven` goes straight to root custom domain.
   - What's unclear: Whether a staging URL is still wanted.
   - Recommendation: Ship ONE workflow — push-to-main, `BASE_PATH=''`, with the CNAME-verify step. Drop the subpath staging workflow. (Actual deploy enablement is Phase 5; Phase 1 just commits the workflow file.)

2. **Refresh README now or later?**
   - What we know: `_four`'s README is the generic `sv` template (not `_seven`-specific, no functional content).
   - Recommendation: Optional. A one-paragraph `_seven` README is cheap and avoids confusion, but it's not load-bearing for any success criterion.

3. **Does Phase 1 keep `_four`'s home page (hero+grid) or stub it?**
   - What we know: The YouTube-carousel home is Phase 2 (HOME-01..05). Phase 1's goal is a *running* fork with the catalog loading and chrome present.
   - Recommendation: Keep `_four`'s existing `+page.svelte` as-is for Phase 1 so the build runs; Phase 2 replaces it. Do not redesign the home in Phase 1.

## Validation Architecture

Nyquist validation is enabled (`config.json` → `workflow.nyquist_validation: true`).

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.5 (two projects: `data` = node, `ui` = jsdom) |
| Config file | `vite.config.ts` (inline `test.projects`) + `vitest-setup-ui.ts` |
| Quick run command | `pnpm test:data` (fast, node-only data-layer tests) |
| Full suite command | `pnpm test` (`vitest run --passWithNoTests`) |
| Build command | `pnpm build` (exit 0 = pass) |
| Data-fail proof | `pnpm test:build-fails` (`scripts/test-build-fails.mjs`) |
| Prerender coverage | `pnpm test:prerender` (`scripts/test-prerender-coverage.mjs`) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CONT-01 | `videos.json` loads through Zod-validated data layer | unit | `pnpm test:data` (schema.test.ts, videos.test.ts, videos.json.test.ts, categories.test.ts) | ✅ copied from `_four` |
| CONT-01 | Invalid `videos.json` FAILS the build (DATA-03) | integration/smoke | `pnpm test:build-fails` | ✅ `scripts/test-build-fails.mjs` |
| PAGE-05 | TopNav + Footer render on every route | unit (component) | `pnpm test` → `TopNav.test.ts`, `Footer.test.ts` | ✅ copied from `_four` |
| PAGE-05 | Nav/footer present in prerendered output | smoke | grep `build/index.html` (and a sample route) for nav wordmark + footer markers after `pnpm build` | ⚠️ ad-hoc grep (see below) |
| (phase goal) | Fork builds cleanly | smoke | `pnpm build` exits 0 | ✅ |
| (phase goal) | Every route prerenders to `<route>/index.html` | smoke | `pnpm test:prerender` | ✅ `scripts/test-prerender-coverage.mjs` |

### Sampling Rate
- **Per task commit:** `pnpm check && pnpm test:data` (type-clean + fast data tests).
- **Per wave merge:** `pnpm test` (full vitest suite) + `pnpm build`.
- **Phase gate:** `pnpm build` (exit 0) AND `pnpm test:build-fails` (PASS = build rejected corruption) AND `pnpm test` green AND `pnpm test:prerender` green, before `/gsd:verify-work`.

### Success-criterion verification commands (concrete)
```bash
# Criterion 1 — builds + runs:
pnpm install && pnpm build && echo "BUILD OK (exit $?)"
pnpm preview   # manual: home + an interior page load, nav/footer visible

# Criterion 2 — invalid videos.json fails the build:
pnpm test:build-fails   # exits 0 ONLY if a corrupted videos.json made `pnpm build` exit non-zero

# Criterion 3 — global chrome on every page (PAGE-05):
pnpm test    # TopNav.test.ts + Footer.test.ts pass
# plus a rendered-output check after build (nav wordmark + footer present):
grep -l "Michelle Ngo" build/index.html build/about/index.html build/contact/index.html
```

### Wave 0 Gaps
- [ ] `static/CNAME` present in build artifact — covered by the deploy workflow's verify step; add an equivalent local assertion if desired (`test -f build/CNAME`).
- [ ] A dedicated rendered-output assertion for PAGE-05 (nav+footer in prerendered HTML) does not exist as a committed test in `_four`; the component tests (`TopNav.test.ts`, `Footer.test.ts`) cover the components, and `+layout.svelte` wires them. If a stronger phase gate is wanted, add a tiny script grepping `build/**/index.html` for the wordmark + a footer marker. (Otherwise: covered by component tests + manual `pnpm preview`.)
- [ ] Framework install: `pnpm install` (pnpm 11.0.9 + Node 22 already present locally).

*All other test infrastructure (vitest projects, build-fail smoke, prerender coverage) is copied wholesale from `_four` and needs no authoring.*

## Sources

### Primary (HIGH confidence)
- `michelle_ngo_four/package.json` — stack versions, scripts, package manager (`pnpm@11.0.9`), engines (`node>=22`)
- `michelle_ngo_four/svelte.config.js` — adapter-static config, `paths.base = process.env.BASE_PATH ?? ''`
- `michelle_ngo_four/vite.config.ts` — plugin order, `validateVideosPlugin` (CONT-01/DATA-03 mechanism), vitest projects
- `michelle_ngo_four/.github/workflows/deploy.yml` + `deploy-production.yml` — subpath vs apex base-path deploy patterns, CNAME verify step
- `michelle_ngo_four/src/lib/data/{schema.ts,index.ts,videos.ts}` — Zod 4 schema, typed loader, defaults
- `michelle_ngo_four/src/routes/+layout.svelte` + `+layout.ts` — PAGE-05 chrome wiring, `prerender`, `trailingSlash`
- `michelle_ngo_four/src/lib/components/{TopNav,MobileMenu}.svelte` — base-path-safe links
- `michelle_ngo_four/scripts/test-build-fails.mjs` — DATA-03 build-fail smoke harness
- `michelle_ngo_four/static/CNAME` (`michellengo.net`), `.npmrc` (`engine-strict=true`), `.nvmrc` (`22`), `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.husky/pre-commit`
- Local env probe: `node v22.14.0`, `pnpm 11.0.9`, `npm 10.9.2`
- `michelle_ngo_seven/.planning/{REQUIREMENTS.md,STATE.md,PROJECT.md,config.json}` — phase scope, decisions, Nyquist setting

### Secondary (MEDIUM confidence)
- Grep audit of `michelle_ngo_four`/`michellengo.net` across the repo — confirmed identity strings concentrate in `.planning/` + `_prep/` (not copied), with only `package.json` name + 2 comments in copied files.

### Tertiary (LOW confidence)
- None. All findings are from direct file inspection of the exact fork source.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — read directly from the on-disk `_four/package.json`; locally installed pnpm matches the pin.
- Architecture: HIGH — every pattern (Vite plugin order, base-path links, Zod build-fail, layout chrome) read from source.
- Deploy rewiring: HIGH — both workflows read; the only judgment call (one vs two workflows) is flagged as an Open Question with a clear recommendation.
- Pitfalls: HIGH — derived from concrete config facts (pnpm vs npm, BASE_PATH, generated dirs), not speculation.

**Research date:** 2026-06-14
**Valid until:** 2026-07-14 (stable — pinned local fork source; only changes if `_four` is modified before the fork is taken)
