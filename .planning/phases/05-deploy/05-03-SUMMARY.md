---
phase: 05-deploy
plan: 03
status: partial
requirements: [DEPL-03]
completed: 2026-06-16
---

# Plan 05-03 — Domain Cutover: SUMMARY (PARTIAL — apex deferred by user decision)

## Outcome

DEPL-03 (serve the live site at `https://michellengo.net`) is **intentionally deferred**.
The user opted not to do the DNS cutover now and will wire up the custom domain later.
Instead the new site is deployed and **live + verified on the GitHub Pages project URL**:
`https://wolfwdavid.github.io/michelle_ngo_seven/`.

## What was done

- **Task 1 (done, then reverted):** Set the repo Pages custom domain via API
  (`cname=michellengo.net`). Because the apex DNS was never repointed and the user chose to
  defer, the custom domain was **removed** again (`cname=null`) so the github.io URL serves
  directly instead of 301-redirecting to the old (still-WordPress) `michellengo.net`.
- **Tasks 2–4 (deferred):** apex DNS edit at the registrar, TLS wait + Enforce HTTPS, and the
  live `https://michellengo.net` verification were NOT performed.

## DNS blocker discovered (why apex was deferred)

`michellengo.net` is registered via Tucows but its authoritative nameservers are
**ns1–3.wordpress.com** — DNS is managed by WordPress.com and the old site is WP.com-hosted
(apex `192.0.78.172/.249`). WordPress.com **overrides/locks the apex A records** while the
domain is attached to a WP.com site, so editing them in WP.com's DNS panel had no effect
(confirmed by querying all three authoritative NS directly — still old IPs). No MX records
(no email to preserve); `www` is a CNAME→apex; one SPF TXT. Resolving the apex requires moving
DNS off WordPress.com (e.g. to Cloudflare) or the www-CNAME workaround — the user declined for now.

## Pivot: github.io project-pages preview (live + verified)

`.github/workflows/deploy.yml` gained a **single `BASE_PATH` toggle** on the build job:
- `'/michelle_ngo_seven'` (current) → builds for the project subpath; the workflow strips
  `build/CNAME` from the artifact so the github.io URL serves directly.
- `''` → restores the apex michellengo.net deploy (keeps `static/CNAME` in the artifact).

`static/CNAME` (michellengo.net) remains committed, so switching back to the apex is one line.

Live verification (commit `2ad690a`, deploy run `27619862826` = success):
- `curl -sSI https://wolfwdavid.github.io/michelle_ngo_seven/` → HTTP 200 (no redirect)
- Home content = new "Michelle Ngo" carousel site
- Asset `/michelle_ngo_seven/_app/immutable/assets/hero-poster…webp` → 200
- Deep route `…/watch/<id>/` → 200

## To finish DEPL-03 later (apex cutover)

1. Get `michellengo.net`'s apex DNS pointing at GitHub Pages (move DNS to Cloudflare or another
   host that allows apex A/AAAA records):
   - 4× A → 185.199.108–111.153 ; 4× AAAA → 2606:50c0:8000–8003::153 ; `www` CNAME → wolfwdavid.github.io
2. In `deploy.yml`, set the build job `BASE_PATH` env back to `''`; push (this re-bakes CNAME).
3. Set the Pages custom domain: `gh api -X PUT /repos/wolfwdavid/michelle_ngo_seven/pages -f cname=michellengo.net`
4. After GitHub issues the TLS cert: `gh api -X PUT .../pages -F https_enforced=true`
5. Verify `https://michellengo.net/` + a deep route → 200.

Resume anytime with `/gsd:execute-phase 05` (this plan is `partial`).
