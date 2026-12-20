# TROUBLESHOOTING

GRAND FINAL module (v3.5.0). Common production issues, grouped by
symptom, with the file/setting each one traces back to.

## Site-wide

| Symptom | Likely cause | Fix |
|---|---|---|
| CPT archives/singles (Grades, Videos, etc.) 404 | Rewrite rules not flushed after theme activation/migration | Visit Settings → Permalinks, click Save (no changes needed) — `DEPLOYMENT.md` §18 step 5 |
| Assets (CSS/JS) not updating after a deploy | `filemtime()`-based cache busting (`inc/enqueue-scripts.php`) relies on the file's modified time changing; some deploy tools preserve original `mtime` | Confirm your deploy method updates `mtime`, or bump `EDUPLATFORM_VERSION` in `functions.php` as a manual fallback — `DEPLOYMENT.md` §15 |
| Mixed-content warnings after enabling SSL | WordPress Address/Site Address still set to `http://`, or Cloudflare Flexible SSL mode | Set both to `https://` under Settings → General; switch Cloudflare to Full (Strict) — `DEPLOYMENT.md` §5 |
| Redirect loop after enabling Cloudflare + SSL | Missing `HTTP_X_FORWARDED_PROTO` handling in `wp-config.php` | Add the snippet in `DEPLOYMENT.md` §6 |

## Email

| Symptom | Likely cause | Fix |
|---|---|---|
| Registration/verification emails never arrive | PHP `mail()` in use instead of SMTP (default until configured) | Configure SMTP under Settings → EduPlatform Email, send a Test Email — `EMAIL_SYSTEM.md`, `DEPLOYMENT.md` §8 |
| Emails arrive but land in spam | Missing/misconfigured SPF, DKIM, or DMARC | Verify all three DNS records with your SMTP provider's own checker tool — `DEPLOYMENT.md` §8 |
| "Send Test Email" fails immediately | Wrong SMTP host/port/credentials | Recheck Settings → EduPlatform Email fields against your provider's documented SMTP settings (not the API/webhook settings some providers show first) |
| A specific student never got their verification email but others did | Provider-side greylisting/rate-limit on a single recipient domain, not a sitewide SMTP failure | Check `inc/email-log.php`'s log for that specific send; retry via the resend-verification flow (`inc/email-verification.php`) rather than resending sitewide |

## Analytics & SEO

| Symptom | Likely cause | Fix |
|---|---|---|
| GA4 Realtime shows nothing | Measurement ID field empty, or ad-blocker on the testing browser | Confirm the ID under Settings → EduPlatform Analytics; test in an incognito window with no ad-blocker — `DEPLOYMENT.md` §10 |
| Sitemap.xml 404s | A hosting-level static `robots.txt`/sitemap file is shadowing the theme's dynamic one | Check for a static file in the site root shipped by the host/another plugin; remove it so `inc/seo-sitemap.php`'s dynamic route resolves |
| Rich Results Test shows no structured data | JSON-LD only renders on the templates `inc/seo-schema.php` covers (Organization, WebSite sitewide; Course/Article/Person/CreativeWork/BreadcrumbList on their respective templates) — testing a URL outside that set will show nothing, correctly | Test against a real single Video/News/Teacher/Subject URL, not an arbitrary Page |
| Search Console shows "not indexed" shortly after launch | Normal initial-crawl delay | Resubmit the sitemap and wait — this is a Google-side timeline, not an EduPlatform issue |

## Login, registration & security

| Symptom | Likely cause | Fix |
|---|---|---|
| A whole school/office IP gets locked out together | `inc/login-rate-limit.php` is IP-based (documented trade-off, `SECURITY.md` §9) | Wait out the lockout window, or temporarily raise the threshold under Settings → EduPlatform Security if this is a recurring, legitimate shared-IP pattern |
| Turnstile blocks legitimate users | Site/secret key mismatch, or keys from the wrong Cloudflare zone | Recheck both keys under Settings → EduPlatform Security match the same Turnstile widget in the Cloudflare dashboard |
| A student account is stuck in "pending" | Verification email never arrived (see Email section above) or link expired | Use the resend-verification flow rather than manually editing user status in the database |
| Admin locked out after a password policy change | `inc/password-policy.php` governs self-service flows only, not existing sessions | Use WordPress core's standard `wp-login.php?action=lostpassword` reset, which is exempt from the custom flow issue (if any) |

## Caching

| Symptom | Likely cause | Fix |
|---|---|---|
| Content edits don't appear immediately | A host-level or Cloudflare cache layer stacked on top of `inc/query-cache.php`'s transients | Purge the host/Cloudflare cache (its TTL is independent of the theme's own per-post-type invalidation) — `DEPLOYMENT.md` §7 |
| Dashboard/profile pages show another user's data (or stale data) briefly | A full-page cache is not excluding account pages | Add the exclusion list in `DEPLOYMENT.md` §7 to your cache layer — this is a caching-layer misconfiguration, not a theme bug, since the theme never caches these routes itself |

## Monitoring

| Symptom | Likely cause | Fix |
|---|---|---|
| `/wp-json/eduplatform/v1/health` returns 404 | REST API disabled/blocked at the host or a security plugin | Confirm `/wp-json/` resolves at all (`/wp-json/` root route) before assuming this specific route is broken |
| Health check returns `degraded` (503) | Database connectivity issue | Check host database status directly — the health check is a symptom indicator, not a diagnostic tool |
| `wp-content/debug.log` growing very large | `WP_DEBUG_LOG` correctly on, but never rotated | Set up log rotation per `DEPLOYMENT.md` §13 — this is expected behavior, not a bug, until rotation is configured |

## When none of the above matches

1. Check `wp-content/debug.log` (requires `WP_DEBUG_LOG` — `DEPLOYMENT.md`
   §13).
2. Check the Security Events / Email Analytics tabs in
   `inc/analytics-dashboard.php`.
3. Confirm which module the affected feature belongs to via
   `FILE_INDEX.md`, then check that module's own `.md` doc for a
   "Known limitations" section — several are documented as deliberate
   trade-offs, not bugs (e.g. IP-based rate limiting above).
