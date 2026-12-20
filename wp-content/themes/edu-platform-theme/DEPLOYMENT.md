# DEPLOYMENT

GRAND FINAL module (v3.5.0). This is the production deployment guide
for EduPlatform. It assumes every prior module (see `CHANGELOG.md`) is
already installed and working on a local/staging copy, and walks
through taking that copy live.

**NOT VERIFIED**: no production server, hosting account, domain, or
Cloudflare zone was available in this environment. Every step below is
a code-review-level, WordPress/host-standard procedure, not something
tested against a live deploy. Items that specifically depend on a real
host/DNS/mail provider are marked NOT VERIFIED individually below —
treat this document as a checklist to execute and confirm on your own
infrastructure, not as a report of completed testing.

## 1. Deployment readiness audit

Reviewed against the uploaded v3.4.0 (Module 13E) codebase:

| Area | Finding |
|---|---|
| Hardcoded URLs | None found. Every internal link uses `home_url()`, `get_permalink()`, or `get_template_directory_uri()` (grep-verified across all `.php` files) — safe to move between domains/environments without a search-replace. |
| ACF | Free version only, confirmed in `README.md`/`DEMO_IMPORTER.md` — no PRO dependency to license before launch. |
| Permalinks | Theme relies on WordPress's own rewrite rules (CPT archives/singles); no custom rewrite flush hook exists yet — **action required**: visit Settings → Permalinks once after deploy to flush rewrite rules (see §19). |
| Manifest | `inc/pwa-manifest.php` (Module 13C) generates `manifest.json` dynamically from `home_url()` — no hardcoded start_url. |
| Sitemap | `inc/seo-sitemap.php` generates sitemap index + per-post-type sitemaps dynamically. |
| Robots | `inc/seo-robots.php` generates `robots.txt` dynamically; confirm no hosting-level static `robots.txt` shadows it (some hosts ship one by default — see §3). |
| Email | `inc/email-mailer.php` supports SMTP via `phpmailer_init`; defaults to PHP `mail()` until configured — **action required**: configure SMTP before launch (§8), PHP `mail()` is unreliable/spam-flagged on shared hosting per `EMAIL_SYSTEM.md`. |
| Analytics | `inc/analytics-ga4.php` reads a Measurement ID from Settings → EduPlatform Analytics; empty by default, no placeholder ID shipped. |
| Caching | `inc/query-cache.php` (transient-based, Module 13D) is cache-agnostic and safe to run alongside a page cache (see §7 for exclusions). |
| Debug | `WP_DEBUG_DISPLAY` is not set by the theme (core defaults it off) — **action required**: explicitly set all three `WP_DEBUG*` constants at the `wp-config.php` level per environment (§2), don't rely on defaults. |

**Overall: ready for production deployment**, contingent on the
"action required" items above and the per-host steps in §3–§10.

## 2. Environment configuration

`inc/environment.php` (new in this module) adds `eduplatform_get_environment()`,
`eduplatform_is_production()`, and `eduplatform_is_local_or_staging()` —
additive helpers any future module can call instead of re-deriving
environment state. It reads WordPress core's own `wp_get_environment_type()`,
which is controlled by a constant in `wp-config.php` (not by this theme):

```php
// wp-config.php — set to 'local', 'development', 'staging', or 'production'.
define( 'WP_ENVIRONMENT_TYPE', 'production' );
```

If a host doesn't let you set this constant, `inc/environment.php` falls
back to a domain-name heuristic (`staging.example.com` → staging,
`.local`/`.test`/`localhost` → local) so a copy that forgot the constant
still behaves as non-production rather than silently running with
production settings.

Recommended settings per environment (documented in
`eduplatform_recommended_environment_config()`, not machine-enforced):

| | Local | Staging | Production |
|---|---|---|---|
| `WP_DEBUG` | true | true | **false** |
| `WP_DEBUG_LOG` | true | true | true |
| `WP_DEBUG_DISPLAY` | true | false | **false** |
| Query cache | off | on | on |
| Email | mail-catcher, never live SMTP | live SMTP, separate sending domain | live SMTP, production domain + SPF/DKIM/DMARC |
| Analytics | internal tracker only | internal tracker + staging GA4 property | internal tracker + production GA4 property |

A non-production admin-bar badge (also new in `inc/environment.php`)
shows "ENV: Staging" / "ENV: Local" to logged-in admins so a staging
copy is never mistaken for production — it never renders in production
and never renders for logged-out visitors.

## 3. Hosting deployment guide

All variants: upload the theme to `wp-content/themes/edu-platform-theme/`,
activate ACF (Free), activate the theme, create the 8 required Pages
(§19), then follow §4–§10.

| Host type | Notes |
|---|---|
| **cPanel (shared)** | Use File Manager or FTP/SFTP to upload; use the cPanel MySQL Database Wizard for the DB. Enable "AutoSSL" (Let's Encrypt) under SSL/TLS Status. PHP version: set to 8.0+ under "MultiPHP Manager". |
| **LiteSpeed hosting** | If LiteSpeed Cache (LSCWS) is available, install the free LiteSpeed Cache plugin and follow §7's exclusion list — do not stack it with a second full-page cache plugin. |
| **Apache (VPS, self-managed)** | Ensure `mod_rewrite` is enabled for permalinks; a standard WordPress `.htaccess` (generated by WordPress itself under Settings → Permalinks) is sufficient — this theme adds no custom rewrite rules. |
| **Nginx VPS** | WordPress doesn't write `.htaccess` for Nginx — use a standard WordPress Nginx server block (`try_files $uri $uri/ /index.php?$args;`) plus PHP-FPM. Confirm `client_max_body_size` is large enough for PDF Note uploads. |
| **DigitalOcean / Vultr (VPS)** | Either a plain LEMP/LAMP droplet (self-managed, use the Apache/Nginx rows above) or a managed WordPress marketplace image. No EduPlatform-specific steps beyond the standard rows. |
| **AWS Lightsail** | The "WordPress" Bitnami blueprint pre-configures Apache + a Bitnami-managed SSL tool (`bncert-tool`) — use that instead of manually issuing Let's Encrypt certs (§5). Note Bitnami's non-standard `wp-config.php`/file paths when following §13. |

**NOT VERIFIED** against a real account on any of the six hosts above —
these are standard, documented host behaviors, not EduPlatform-specific
testing.

## 4. Domain configuration

- Decide the canonical form (`https://example.com` **or**
  `https://www.example.com`) — WordPress's Settings → General
  "WordPress Address"/"Site Address" fields are the single source of
  truth this theme reads via `home_url()`; there is nothing else in
  the theme to update.
- Redirect the non-canonical form (bare → www or www → bare) at the
  host/DNS level (a host-level redirect rule, or a Cloudflare Page
  Rule/Redirect Rule — see §6) so it's one hop, not a WordPress-level
  redirect on every request.
- Force HTTPS the same way (§5) — mixed canonical forms (`http://www.`
  vs `https://`) fragment SEO signal per `SEO.md`'s canonical-URL
  guidance.

## 5. SSL configuration

- **Let's Encrypt** (cPanel AutoSSL, `certbot` on a VPS, or Bitnami's
  `bncert-tool` on Lightsail) — free, auto-renewing, sufficient for
  this theme; no code changes needed since all URLs are relative to
  `home_url()`.
- **Cloudflare SSL modes** (if using Cloudflare, §6): use **Full
  (Strict)**, which requires a valid certificate on the origin server
  (Let's Encrypt or Cloudflare's own Origin CA certificate) —
  **Flexible** mode (Cloudflare-to-visitor HTTPS, Cloudflare-to-origin
  plain HTTP) is not recommended: it can create a redirect loop with
  WordPress's own `is_ssl()` checks (used by the login/auth flow in
  `inc/auth-handlers.php`) if `wp-config.php` isn't also told to trust
  Cloudflare's forwarded-proto header (see the snippet in §6).
- After SSL is live, set `WordPress Address`/`Site Address` to
  `https://`, and consider HSTS (`Strict-Transport-Security` header) —
  Cloudflare offers this as a zone-level toggle; do not enable it
  before confirming HTTPS works site-wide, since HSTS is cached by
  browsers and hard to walk back quickly.

## 6. Cloudflare integration

- **DNS**: proxy (orange cloud) the `A`/`AAAA` record for the main
  domain; leave `MX` records (mail) **unproxied** (grey cloud) — DNS
  records for mail cannot go through Cloudflare's proxy.
- **Flexible-vs-Full SSL + WordPress**: if using Full/Full-Strict (§5),
  add this to `wp-config.php` so WordPress correctly detects HTTPS
  behind Cloudflare's proxy (prevents a mixed-content or redirect-loop
  false negative on `is_ssl()`):
  ```php
  if ( isset( $_SERVER['HTTP_X_FORWARDED_PROTO'] ) && 'https' === $_SERVER['HTTP_X_FORWARDED_PROTO'] ) {
      $_SERVER['HTTPS'] = 'on';
  }
  ```
- **Caching**: Cloudflare's Cache Rules (replacing legacy Page Rules)
  should bypass cache for `/wp-admin/*`, `/wp-login.php`, and this
  theme's account pages (`/login/`, `/register/`, `/dashboard/`,
  `/profile/`, `/saved/`, `/history/`, `/forgot-password/`,
  `/verify-email/`) — same exclusion list as §7, applied at the edge
  instead of (or in addition to) a server-level cache plugin.
- **WAF**: Cloudflare's default "Managed Ruleset" is safe to enable;
  no EduPlatform request pattern (REST route, AJAX action, form POST)
  is unusual enough to need a custom WAF exception, but re-test
  registration/login/search after first enabling it.
- **Turnstile**: `inc/turnstile.php` (Module 13A) already supports
  Cloudflare Turnstile as an opt-in bot-protection layer for
  register/login — this is a separate Cloudflare product (Turnstile
  site/secret keys under Settings → EduPlatform Security) from the
  WAF/proxy above, and is unaffected by enabling or disabling the
  proxy.
- **Brotli / HTTP/3**: both are zone-level toggles in Cloudflare
  (Speed → Optimization for Brotli; Network for HTTP/3) — no theme
  change needed, since compression and protocol negotiation happen
  below the application layer.
- **Image optimization (Polish/Mirage)**: compatible — the theme's own
  fallback-chain (`inc/media-fallbacks.php`) and lazy-loading
  (`inc/performance.php`) both operate on standard `<img>` tags that
  Cloudflare's image products can transform without any markup change.

## 7. Cache compatibility

Whichever page/object cache you run (Cloudflare, LiteSpeed Cache,
another server-level cache), **exclude these from full-page caching** —
they are personalized or state-changing and are not covered by
`inc/query-cache.php` (which only caches anonymous, homepage-facing
list queries per `PERFORMANCE.md`):

- `/wp-admin/*`, `/wp-login.php`
- `/dashboard/`, `/profile/`, `/saved/`, `/history/` (Module 9 —
  access-controlled, per-user content)
- `/login/`, `/register/`, `/forgot-password/`, `/verify-email/`
  (session/nonce-bearing forms)
- The REST route added in this module, `/wp-json/eduplatform/v1/health`
  (§15) — should always return live status, never a cached response.

Everything else (homepage, grade/subject/video/note/news/notice
archives and singles) is safe to full-page cache; `inc/query-cache.php`
already invalidates its own transients per-post-type on publish, so
stacking a page cache on top just adds a longer, host-level TTL on the
same safely-invalidating content.

## 8. SMTP production setup

`inc/email-mailer.php` (Module 13B) hooks `phpmailer_init` once SMTP is
configured under Settings → EduPlatform Email. For deliverability:

- **SPF**: add a TXT record authorizing your SMTP provider
  (`v=spf1 include:_spf.google.com ~all` for Google Workspace,
  `include:zoho.com` for Zoho, `include:mailgun.org` for Mailgun,
  `include:sendgrid.net` for SendGrid — consult your provider for the
  exact include).
- **DKIM**: enable in your provider's admin panel; it gives you a
  CNAME or TXT record to add at your DNS host (Cloudflare DNS, if
  using §6).
- **DMARC**: add `_dmarc.example.com` TXT record, e.g.
  `v=DMARC1; p=quarantine; rua=mailto:admin@example.com;` — start with
  `p=quarantine`, not `p=reject`, until you've confirmed legitimate
  mail isn't being flagged.
- **Testing**: Settings → EduPlatform Email → Send Test Email (built in
  Module 13B) after each DNS change — propagation can take up to 24-48
  hours, so don't conclude SPF/DKIM failed from a test run immediately
  after adding records.

**NOT VERIFIED**: actual delivery through any of the five listed
providers — this section documents the standard DNS records each
requires, not a live send test.

## 9. Google Search Console deployment

1. Add the property (domain or URL-prefix) in Search Console.
2. Verify ownership — the simplest method for this theme is the HTML
   tag option: `inc/seo-settings.php` (Module 13C) has a field for a
   Search Console verification meta tag under Settings → EduPlatform
   SEO; paste the tag's content value there rather than uploading a
   separate HTML file.
3. Submit the sitemap index URL generated by `inc/seo-sitemap.php`:
   `https://example.com/sitemap.xml` (adjust to your actual sitemap
   slug/structure as generated).
4. Index Coverage checklist: confirm the account-only pages
   (`/dashboard/`, `/profile/`, `/saved/`, `/history/`) are excluded
   from the sitemap (they should be, since they're Pages with no
   public content value, not CPT entries) and that `inc/seo-robots.php`
   disallows them if you want to be explicit.

**NOT VERIFIED**: no live property was available to submit against.

## 10. Google Analytics (GA4) deployment

1. Create a GA4 property (or reuse an existing one — do not reuse a
   Universal Analytics property, GA4 requires its own).
2. Copy the Measurement ID (`G-XXXXXXX`) into Settings → EduPlatform
   Analytics — `inc/analytics-ga4.php` (Module 13E) injects the GA4
   script only when this field is non-empty.
3. Use GA4's **Realtime** report and **DebugView** (with the browser
   GA4 debug extension, or `?gtm_debug=x`) to confirm events fire on a
   staging copy before pointing the production Measurement ID at it.
4. Consent compatibility: per `ANALYTICS.md` §8, no cookie-consent
   banner exists yet in this theme; if your jurisdiction requires one,
   gate the GA4 script enqueue behind your consent tool's JS API before
   going live in that jurisdiction — this is a site-owner responsibility
   the theme deliberately leaves as an extension point, not a gap in
   this module.

**NOT VERIFIED**: no live GA4 property was available to confirm
Realtime/DebugView events end-to-end.

## 11. Backup system

See `BACKUP.md` for the full backup strategy and disaster recovery
plan.

## 12. File permissions

Standard WordPress-recommended permissions (this module documents them;
it does **not** change them automatically on any live filesystem — do
this manually or via your host's file manager/SSH):

| Path | Recommended | Notes |
|---|---|---|
| `wp-config.php` | `600` or `640` | Contains DB credentials + auth salts — tightest permission on the whole install. |
| Directories (`wp-content/`, `themes/`, `uploads/`) | `755` | Standard WordPress directory permission. |
| Files (`.php`, `.css`, `.js`) | `644` | Standard WordPress file permission. |
| `wp-content/uploads/` | `755`, writable by the web server user | PDF Notes and media uploads (Modules 6, custom media) need this. |
| `.htaccess` (Apache) | `644` | Regenerated by WordPress; don't set to `444`/read-only or Settings → Permalinks can't rewrite it. |

## 13. Debug mode (production-safe)

Set explicitly in `wp-config.php` — do not rely on WordPress core
defaults:

```php
define( 'WP_DEBUG', false );
define( 'WP_DEBUG_LOG', true );      // Logs to wp-content/debug.log
define( 'WP_DEBUG_DISPLAY', false ); // Never render errors to visitors
```

`inc/security-log.php` (Module 13A) and this module's `inc/monitoring.php`
§15 both gate their logging behind `WP_DEBUG_LOG`, not `WP_DEBUG` — so
production keeps error/security/404 logging active while never
displaying errors to visitors. Rotate `wp-content/debug.log` (it is not
rotated by WordPress itself) — most hosts' `logrotate` config can be
pointed at it, or a weekly cron that truncates/archives it.

## 14. Error monitoring

- **404 logs**: `inc/monitoring.php` (new in this module) logs 404
  requests to the same sink as `inc/security-log.php`.
- **PHP logs**: host-level (`error_log` directive in `php.ini`, or your
  host's dashboard) — outside theme scope.
- **SMTP / email logs**: `inc/email-log.php` (Module 13B) already logs
  every send attempt to a dedicated admin screen.
- **Analytics / security logs**: `inc/analytics-dashboard.php` (Module
  13E) — Security Events and Email Analytics tabs.
- **Health check**: `inc/monitoring.php` registers
  `GET /wp-json/eduplatform/v1/health`, returning `{"status":"ok"}` (200)
  or `{"status":"degraded"}` (503) — point an external uptime monitor
  (UptimeRobot, Cloudflare Health Checks, Pingdom) at this URL rather
  than the homepage, so a cached homepage response can't mask a real
  outage.
- **Export**: `inc/analytics-export.php`'s CSV export (Module 13E)
  already covers the "Errors" table; PHP/server logs export via your
  host's own log-download tool.

## 15. Performance deployment checklist

See `PERFORMANCE.md` for the full performance architecture. Production
checklist:

- [ ] Confirm Brotli or Gzip compression is enabled at the host/CDN
      level (not a theme concern — Apache `mod_deflate`/`mod_brotli`,
      Nginx `gzip on`, or Cloudflare's Speed settings).
- [ ] Confirm HTTP/2 or HTTP/3 is active (host/Cloudflare level).
- [ ] Confirm browser cache headers (`Cache-Control`/`Expires`) are set
      for static assets — most hosts and Cloudflare do this by default
      for common extensions (`.css`, `.js`, `.jpg`, etc.).
- [ ] Re-run the cache-busting check: `inc/enqueue-scripts.php` uses
      `filemtime()` for versioning, so a deploy that changes a CSS/JS
      file's content but not the server's file-modified time (e.g. some
      deploy tools preserve original timestamps) would serve a stale
      asset — confirm your deploy method updates `mtime`, or bump
      `EDUPLATFORM_VERSION` in `functions.php` as a fallback.

## 16. Security deployment checklist

See `SECURITY.md` for the full hardening writeup (Module 13A). Production
checklist:

- [ ] Change the default `admin` username if the install was created
      with one (WordPress no longer defaults to this, but confirm).
- [ ] Enforce strong passwords for all admin/staff accounts —
      `inc/password-policy.php` (Module 13A) already enforces this for
      Student self-service flows; admin accounts created directly in
      wp-admin are not gated by it (a WordPress core limitation, not an
      EduPlatform gap).
- [ ] 2FA: not built into this theme (out of scope per
      `EDU_PLATFORM_MANIFEST.md`'s non-goals) — use a dedicated 2FA
      plugin for wp-admin accounts if desired.
- [ ] Turnstile: enable under Settings → EduPlatform Security if bot
      registration/login attempts become a problem (§6).
- [ ] Rate limiting: `inc/login-rate-limit.php` (Module 13A) is already
      active by default.
- [ ] Security headers: `inc/security-headers.php` (Module 13A) is
      already active by default; no CSP by default (deliberate, see
      `SECURITY.md` §5).
- [ ] XML-RPC: already disabled by `inc/security.php`.
- [ ] REST API: review which routes are public — this module's own
      `/wp-json/eduplatform/v1/health` (§15) is intentionally public and
      returns no sensitive data; no other EduPlatform-specific REST
      route beyond the Module 13E client-event route (already reviewed
      in `SECURITY.md`).

## 17. Release validation checklist

Manual QA pass before/after going live — code-review-level only in
this environment (**NOT VERIFIED** in a browser):

- [ ] Homepage renders all sections with real content.
- [ ] Grade / Subject archives and singles.
- [ ] Teacher directory and profiles.
- [ ] Video Library archive/single (playback, related videos).
- [ ] PDF Notes archive/single (preview, download).
- [ ] News / Notices archive/single.
- [ ] Dashboard, Registration, Login, Forgot Password, Verify Email.
- [ ] A real registration email arrives and the verification link works.
- [ ] SEO: meta tags, sitemap.xml, robots.txt, one Rich Results Test.
- [ ] GA4 Realtime shows a test pageview.
- [ ] `manifest.json` resolves and Chrome's "Install" prompt is offered.
- [ ] 404 page.
- [ ] Search (with and without filter chips).
- [ ] A PDF Note and a video's transcript/resource, if any, download.
- [ ] Mobile / tablet / desktop breakpoints for the homepage and one
      archive + one single template.

## 18. Installation wizard documentation

First-time setup, in order:

1. Install WordPress (host's one-click installer, or manually).
2. Install & activate Advanced Custom Fields (**Free** — see
   `README.md`).
3. Upload & activate the `edu-platform-theme` theme.
4. Create the 8 required Pages (exact slugs): `register`, `login`,
   `forgot-password`, `dashboard`, `profile`, `saved`, `history`,
   `verify-email` — content can be left blank.
5. Visit Settings → Permalinks once (no changes needed — just triggers
   a rewrite-rule flush) so CPT archives/singles resolve.
6. (Optional) Tools → EduPlatform Demo Importer to seed sample content
   for a first look — see `DEMO_IMPORTER.md`.
7. Settings → EduPlatform Email: configure SMTP, send a test email
   (§8).
8. Settings → EduPlatform SEO: Search Console verification tag,
   confirm sitemap/robots resolve (§9).
9. Settings → EduPlatform Analytics: GA4 Measurement ID (§10).
10. Settings → EduPlatform Security: Turnstile keys if desired (§16).
11. Set `WP_ENVIRONMENT_TYPE` to `'production'` in `wp-config.php` (§2).
12. Configure Cloudflare (§6) and SSL (§5) if used.
13. Run the Release Validation Checklist (§17).

## 19. Final versioning

- Theme Version: **3.5.0**
- Release: **EduPlatform Production Release 1.0**
- ZIP: `eduplatform-theme-v3.5.0-production-release.zip`

See `RELEASE_NOTES.md` for the release summary and `VERSION_HISTORY.md`
for the full module-by-module version table.
