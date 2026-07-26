# ildar.dev as identity layer — design

**Date:** 2026-07-26
**Status:** Implemented 2026-07-26. Deviation from §1: redirects are served by
a Cloudflare Worker (`ildar-dev-redirects`, routed on `ildar.dev/*` and
`www.ildar.dev/*`) instead of native Redirect Rules — the MCP OAuth token
lacked the rulesets write scope. Behavior is identical to the rules table
below; swap to native rules later if desired (needs a token with
Zone → Single Redirect: Edit).
**Decision:** ildarakhmetov.com stays the canonical site. ildar.dev becomes the
identity layer: short spoken/printed URL, vanity short links, and email — all
implemented in the Cloudflare zone for ildar.dev (already in the account, same
nameservers as ildarakhmetov.com). Reversible: if the .dev identity sticks,
promoting it to canonical later is a small, well-understood migration.

## Scope

No changes to the Lume site, GitHub Pages deployment, or the `CNAME` file.
All infrastructure work happens in Cloudflare. The only repo change is a
CLAUDE.md note documenting the arrangement.

## 1. Redirect layer (Cloudflare zone: ildar.dev)

**DNS:** proxied placeholder records for root and `www` (e.g. `AAAA 100::`)
so Cloudflare can intercept requests. TLS automatic; satisfies the `.dev`
TLD's HSTS preload (HTTPS-only).

**Redirect rules**, in priority order — short links MUST sit above the
catch-all (rules match top-down, first match wins):

| Order | Source | Target | Type |
|-------|--------|--------|------|
| 1 | `ildar.dev/yt` | `https://www.youtube.com/@256tipsdev` | 301 |
| 2 | `ildar.dev/gh` | `https://github.com/ildarakhmetov` | 301 |
| 3 | `ildar.dev/li` | `https://www.linkedin.com/in/ildar-akhmetov/` | 301 |
| 4 | `ildar.dev/tips` | `https://256tips.dev` | 301 |
| 5 | `ildar.dev/*` + `www.ildar.dev/*` | `https://ildarakhmetov.com/<path>` preserving path + query | 301 |

## 2. Email: hi@ildar.dev

- Enable Cloudflare Email Routing on the zone (auto-adds MX + SPF records).
- Route `hi@ildar.dev` → `ildar.akhmetov@gmail.com`; verify destination via
  the confirmation email.
- Send-as from Gmail: Settings → Accounts → "Send mail as" →
  `hi@ildar.dev`, SMTP `smtp.gmail.com`, Gmail address + app password.
- DNS additions: `include:_spf.google.com` appended to the SPF record;
  DMARC record with `p=none`.
- Known limitation: Gmail send-as DKIM-signs as gmail.com, so strict
  receivers may show "via gmail.com". Acceptable at personal volume.
  Upgrade path if outbound volume grows: real mailbox provider (Fastmail,
  Google Workspace); the Cloudflare receiving side stays unchanged.

## 3. Repo change

- Add a short CLAUDE.md section documenting that ildar.dev redirects, short
  links, and email routing live on the Cloudflare zone (mirroring the
  existing 256tips.dev note).
- Optional, out of scope for this change: surface `hi@ildar.dev` as the
  contact address on the site.

## Verification

- `curl -sI https://ildar.dev/blog/` → 301 to `https://ildarakhmetov.com/blog/`
- Each short link (`/yt`, `/gh`, `/li`, `/tips`) resolves to its target.
- `curl -sI https://www.ildar.dev/` → 301 to the .com.
- Test email to `hi@ildar.dev` arrives in Gmail; a reply sent-as
  `hi@ildar.dev` arrives cleanly at an external address.

## Explicitly not doing

- No content hosted on ildar.dev; no site migration.
- No catch-all email address.
- No changes to build/deploy.
- ildarakhmetov.com stays registered indefinitely regardless of future
  canonical-domain decisions.
