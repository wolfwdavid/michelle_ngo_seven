---
phase: 05-deploy
plan: 03
type: execute
wave: 3
depends_on: ["05-02"]
files_modified: []
autonomous: false
requirements: [DEPL-03]
must_haves:
  truths:
    - "Repo Pages custom-domain (cname) is set to michellengo.net via the API"
    - "Apex DNS (4× A + 4× AAAA) at the registrar points at GitHub Pages IPs (user-performed)"
    - "GitHub validates the domain and provisions TLS; Enforce HTTPS is enabled"
    - "https://michellengo.net serves the new site over HTTP 200 (apex + a deep watch route)"
  artifacts:
    - path: "static/CNAME"
      provides: "Domain baked into the served artifact (already committed; necessary but not sufficient)"
      contains: "michellengo.net"
  key_links:
    - from: "registrar apex DNS A/AAAA records"
      to: "GitHub Pages IPs"
      via: "DNS resolution to 185.199.108-111.153 + 2606:50c0:800x::153"
      pattern: "185\\.199\\.10[89]\\.153"
    - from: "repo Pages cname setting"
      to: "Let's Encrypt TLS certificate"
      via: "GitHub domain validation after DNS propagates"
      pattern: "https_enforced.*true"
---

<objective>
Achieve DEPL-03: serve the live site at https://michellengo.net, replacing the old host. Set the repo Pages custom domain via API, guide the user through the EXTERNAL apex DNS change at the registrar (the true cutover moment), wait for GitHub TLS validation, enforce HTTPS, and verify the live apex + a deep route over HTTPS.

Purpose: static/CNAME is committed (necessary) but under an Actions-published site GitHub does NOT read the CNAME file from settings — the repo Pages `cname` must be set via API for TLS. Apex DNS lives at the registrar (external, user-only). The old michellengo.net stays live until DNS flips, so cutover is safe.
Output: cname set, DNS repointed, HTTPS enforced, live curl checks green — michellengo.net serves the new site.

This plan is NOT autonomous: it contains a user-performed registrar DNS edit and an external propagation/TLS wait. Those steps are framed as blocking checkpoints with verification commands the executor runs AFTER the user confirms.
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

@static/CNAME
</context>

<tasks>

<task type="auto">
  <name>Task 1: Set the repo Pages custom domain (cname) to michellengo.net via the API</name>
  <read_first>
    - static/CNAME (already michellengo.net — committed into the artifact; this task sets the SEPARATE repo Pages setting that GitHub actually uses for TLS under an Actions-published site)
    - .planning/phases/05-deploy/05-RESEARCH.md (Pitfall 2 + "Set the custom domain" code block: `gh api -X PUT /repos/wolfwdavid/michelle_ngo_seven/pages -f cname=michellengo.net`, returns 204; verify `--jq .cname`)
  </read_first>
  <action>
    With Pages already enabled as build_type=workflow (Plan 05-02), set the custom domain on the repo Pages site:

    1. `gh api -X PUT /repos/wolfwdavid/michelle_ngo_seven/pages -f cname=michellengo.net` (returns 204).
    2. Confirm: `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .cname` MUST output `michellengo.net`.
    3. Inspect domain validation state (will likely be unverified until DNS is set in Task 2):
       `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq '{cname:.cname, https_enforced:.https_enforced, protected_domain_state:.protected_domain_state}'`

    Do NOT enable Enforce HTTPS here — the cert is not issued until DNS validates (that happens in Task 3/4). Setting it now would break the site (RESEARCH Pitfall 4).
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && [ "$(gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .cname)" = michellengo.net ] && echo CNAME_SET_OK</automated>
  </verify>
  <acceptance_criteria>
    - `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .cname` outputs `michellengo.net`
    - Enforce HTTPS NOT yet toggled (https_enforced may be false at this stage — correct)
    - Combined check prints `CNAME_SET_OK`
  </acceptance_criteria>
  <done>The repo Pages custom domain is set to michellengo.net via API (so GitHub will provision TLS once DNS validates), with HTTPS deliberately not yet enforced.</done>
</task>

<task type="checkpoint:human-action" gate="blocking">
  <name>Task 2 (CHECKPOINT — USER, EXTERNAL): Repoint apex DNS at the registrar to GitHub Pages</name>
  <read_first>
    - .planning/phases/05-deploy/05-RESEARCH.md (Pitfall 3 + "Apex DNS records (USER, EXTERNAL)" block — exact A/AAAA IPs; apex cannot use a plain CNAME, needs A + AAAA records)
  </read_first>
  <what-built>
    The repo Pages custom domain is set (Task 1). The new site is already live at the default *.github.io URL (Plan 05-02). The OLD michellengo.net is still serving from its current host and will keep serving until you change DNS — this is the safe cutover.
  </what-built>
  <how-to-verify>
    This step can ONLY be done by you at your domain registrar (DNS is not in the repo and has no GitHub API). At the registrar that manages michellengo.net:

    1. DELETE the existing apex A/AAAA records that point at the old host.
    2. ADD these four A records (IPv4) for the apex (@ / root, no www):
         185.199.108.153
         185.199.109.153
         185.199.110.153
         185.199.111.153
    3. ADD these four AAAA records (IPv6) for the apex:
         2606:50c0:8000::153
         2606:50c0:8001::153
         2606:50c0:8002::153
         2606:50c0:8003::153
    4. (Optional but recommended) Add a CNAME record for `www` → `wolfwdavid.github.io` if you want www to redirect.
    5. Save. DNS propagation can take minutes to a few hours.

    Do NOT enable "Enforce HTTPS" in GitHub yet — that happens after the cert issues (Task 3).
  </how-to-verify>
  <action>
    After the user confirms they have saved the DNS records, the executor verifies propagation from the machine before proceeding:

    - `nslookup michellengo.net` (or `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .protected_domain_state`) — confirm the apex now resolves to a 185.199.10x.153 address, NOT the old host IP.
    - Re-query Pages state: `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq '{cname:.cname, protected_domain_state:.protected_domain_state}'` — protected_domain_state should progress toward `verified` as GitHub re-checks.

    If DNS still shows the old IP, the user must wait for propagation — do not proceed to Task 3.
  </action>
  <acceptance_criteria>
    - `nslookup michellengo.net` resolves to one of 185.199.108.153 / 185.199.109.153 / 185.199.110.153 / 185.199.111.153 (NOT the old host IP)
    - `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .cname` still outputs `michellengo.net`
  </acceptance_criteria>
  <resume-signal>Reply "DNS saved" once the registrar records are updated; the executor will verify resolution before continuing.</resume-signal>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <name>Task 3 (CHECKPOINT — wait for TLS, then enforce HTTPS)</name>
  <read_first>
    - .planning/phases/05-deploy/05-RESEARCH.md (Pitfall 4 + "Set the custom domain + enforce HTTPS" block: `gh api -X PUT .../pages -F https_enforced=true` only AFTER cert issues; can take up to ~24h)
  </read_first>
  <what-built>
    DNS now points at GitHub Pages (Task 2). GitHub validates the domain and provisions a Let's Encrypt certificate automatically — this can take minutes to ~24 hours.
  </what-built>
  <how-to-verify>
    Wait for GitHub to issue the certificate, then enforce HTTPS:

    1. Poll Pages state until the domain is verified and a cert exists:
       `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq '{state:.protected_domain_state, https:.https_certificate.state}'`
       Wait until `https_certificate.state` is `approved` (or the Pages settings page shows "Enforce HTTPS" is no longer greyed out).
    2. Once the cert is approved, enforce HTTPS:
       `gh api -X PUT /repos/wolfwdavid/michelle_ngo_seven/pages -F https_enforced=true`
    3. Confirm: `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .https_enforced` outputs `true`.

    Do NOT set https_enforced=true before the cert is approved (RESEARCH Pitfall 4 — breaks the site).
  </how-to-verify>
  <action>
    The executor runs the poll + enforce commands above only after the user signals the cert is ready (or polls until `https_certificate.state == approved`). After enforcing, confirm https_enforced == true via the jq query.
  </action>
  <acceptance_criteria>
    - `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .https_enforced` outputs `true`
    - `gh api /repos/wolfwdavid/michelle_ngo_seven/pages --jq .protected_domain_state` outputs `verified`
  </acceptance_criteria>
  <resume-signal>Reply "cert ready" when the GitHub Pages settings show HTTPS is available (or let the executor poll); it will then enforce HTTPS and verify.</resume-signal>
</task>

<task type="auto">
  <name>Task 4: Verify the live site at https://michellengo.net (apex + deep route)</name>
  <read_first>
    - .planning/phases/05-deploy/05-RESEARCH.md (Test Map final rows: `curl -sI https://michellengo.net/` returns 200; deep route `curl -sI https://michellengo.net/watch/<id>/`)
    - src/routes/sitemap.xml/+server.ts (confirms canonical host is https://michellengo.net; a real /watch/<id>/ slug can be taken from videos.json or build/watch/)
  </read_first>
  <action>
    With DNS propagated and HTTPS enforced, verify the live production site serves the NEW build over HTTPS:

    1. Apex: `curl -sSI https://michellengo.net/` MUST return an HTTP 200 (HTTP/2 200 or HTTP/1.1 200).
    2. Deep route (prove prerendered sub-pages resolve at apex): pick any built watch id, e.g. list one with `ls build/watch | head -1`, then `curl -sSI "https://michellengo.net/watch/<id>/"` MUST return 200.
    3. Content sanity (prove it's the NEW site, not the old host's cache): `curl -sS https://michellengo.net/ | grep -qi 'michelle ngo'` and confirm the carousel-home markup is present (e.g. grep for a known home string). 
    4. robots reachable + indexable: `curl -sS https://michellengo.net/robots.txt | grep -q 'Sitemap: https://michellengo.net/sitemap.xml'` and confirm it is NOT a blanket Disallow.
    5. Record the final `gh api .../pages --jq '{cname,https_enforced,protected_domain_state}'` snapshot in the SUMMARY.

    If the old host is still served (cached/stale DNS), wait for full propagation before declaring DEPL-03 complete.
  </action>
  <verify>
    <automated>curl -sSI https://michellengo.net/ | grep -Eq 'HTTP/(2|1\.1) 200' && curl -sS https://michellengo.net/robots.txt | grep -q 'Sitemap: https://michellengo.net/sitemap.xml' && echo LIVE_OK</automated>
  </verify>
  <acceptance_criteria>
    - `curl -sSI https://michellengo.net/` returns an HTTP 200 status line
    - `curl -sSI "https://michellengo.net/watch/<built-id>/"` returns HTTP 200 (deep prerendered route resolves at apex)
    - `curl -sS https://michellengo.net/robots.txt` contains `Sitemap: https://michellengo.net/sitemap.xml` and no blanket `Disallow: /`
    - `gh api .../pages --jq .https_enforced` is `true` and `.cname` is `michellengo.net`
    - Combined check prints `LIVE_OK`
  </acceptance_criteria>
  <done>https://michellengo.net serves the new prerendered site over enforced HTTPS — apex and a deep watch route both return 200, robots allows indexing. DEPL-03 complete and the old site is replaced.</done>
</task>

</tasks>

<verification>
- `gh api .../pages --jq '.cname,.https_enforced,.protected_domain_state'` → michellengo.net, true, verified.
- `curl -sSI https://michellengo.net/` → 200; a `/watch/<id>/` deep route → 200.
- `curl https://michellengo.net/robots.txt` allows indexing + references the sitemap.
- Apex DNS resolves to GitHub Pages IPs (185.199.10x.153), not the old host.
</verification>

<success_criteria>
DEPL-03 met: the site loads at https://michellengo.net with the CNAME committed, root base path assets resolving, TLS provisioned and HTTPS enforced — the new carousel-home site has replaced the old michellengo.net.
</success_criteria>

<output>
After completion, create `.planning/phases/05-deploy/05-03-SUMMARY.md` recording: the cname/https/state API snapshot, the DNS records set (user-confirmed), the cert-issuance timing, and the live curl results for apex + a deep route.
</output>
