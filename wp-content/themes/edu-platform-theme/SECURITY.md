# SECURITY.md — Module 13A

Security & authentication hardening added in Theme v3.0.0. This
document is the reference for what changed, how to configure it, and
what is deliberately out of scope.

## 1. Configuration

**wp-admin → Settings → EduPlatform Security** (`inc/security-settings.php`),
backed by a single options row, `eduplatform_security_options`.

| Setting | Default | Notes |
|---|---|---|
| Require Email Verification | On | New registrations only. Never retroactively locks out pre-3.0.0 accounts (see §2). |
| Enable Turnstile | Off | Widget only renders once a Site Key is set; verification fails closed if a Site Key is set but the Secret Key is empty. |
| Turnstile Site Key / Secret Key | empty | From your Cloudflare dashboard. |
| Maximum Login Attempts | 5 | Per IP, 5-minute rolling window. |
| Lockout Duration (minutes) | 15 | Self-expiring — there is no permanent lockout. |
| Enforce Password Policy | On | Upper+lower+number+special, 8-char minimum. Turning this off keeps only the original 8-character minimum. |
| Send Security Headers | On | See §5. |

## 2. Account status & email verification

New user meta: `eduplatform_account_status` (`pending` / `active` /
`suspended` / `rejected`). **Missing meta = `active`** — every account
that existed before v3.0.0 has no such meta and is treated as active,
so upgrading never locks out an existing student.

Flow: register → status `pending` → verification email
(`inc/email-verification.php`) → student clicks the link at
`/verify-email/?uid=&token=` → status `active`. The token itself is
never stored — only its `wp_hash()` plus an expiry (24 hours) — mirroring
how WordPress core's own password-reset key works. Verifying a second
time, or with an expired/invalid token, is handled explicitly (no
duplicate verification, no crash on stale bookmarks) and a "resend"
form is always available.

`suspended` and `rejected` are wired into the login check now so a
future admin screen can set them without any further backend work
(explicitly future-compatible per the module brief); nothing in this
module currently sets either status itself.

**New page required:** create a WordPress Page titled "Verify Email"
with slug `verify-email` (content can be left blank), exactly like the
`register`/`login`/`forgot-password` pages from Module 9.

## 3. Login rate limiting

`inc/login-rate-limit.php`. Per-IP (via `REMOTE_ADDR` only — see the
file's own comment on why `X-Forwarded-For` is not trusted without a
configured reverse-proxy allowlist), backed by transients, hooked at
the `authenticate` filter so it protects `wp-login.php` as well as this
theme's own front-end form. Self-expiring; never permanent.

## 4. Cloudflare Turnstile

`inc/turnstile.php`. Off by default. When enabled, the widget appears
on both the register and login forms (`template-parts/account/register.php`,
`login.php`) and is verified server-side against Cloudflare's
`siteverify` endpoint in `inc/auth-handlers.php` before any account is
created or session is issued. Explicitly Turnstile-only per the module
brief — not a generic CAPTCHA abstraction.

## 5. Security headers

`inc/security-headers.php`, sent via `send_headers`, front-end only:
`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`,
`X-Frame-Options: SAMEORIGIN`.

**Content-Security-Policy is intentionally NOT sent by default.** This
theme embeds third-party iframes (YouTube/Vimeo, `inc/video-providers.php`)
and, when enabled, loads Cloudflare's Turnstile script — a CSP tight
enough to be worth sending would need a per-site allowlist this theme
can't know in advance, and a wrong one silently breaks embeds. The
`eduplatform_content_security_policy` filter is the documented,
opt-in extension point for a site owner who wants to add one after
auditing their own embeds.

## 6. Password policy

`inc/password-policy.php` — one shared validator
(`eduplatform_validate_password_strength()`) used by registration, the
profile password-change form, and wired into WordPress core's own
`wp-login.php?action=rp` reset screen via the `validate_password_reset`
action, so the policy can't drift between entry points.

## 7. CSRF / nonces

Every custom form already used `wp_nonce_field()` +
`wp_verify_nonce()` before this module (Module 9); the new
resend-verification form follows the same pattern
(`eduplatform_resend_verification` nonce).

## 8. Logging

`inc/security-log.php` — `error_log()`, gated behind `WP_DEBUG_LOG`.
No new log file, no plaintext secrets ever logged (only event name +
non-secret context like IP/user ID/attempt count).

## 9. Known limitations / NOT VERIFIED

- **NOT VERIFIED**: actual email delivery (verification/reset emails)
  in a live environment — `wp_mail()` depends on server mail
  configuration (SMTP plugin, hosting mail relay, etc.) not controlled
  by this theme.
- **NOT VERIFIED**: browser/UI testing of any flow in this module — no
  browser was available in this environment. Regression testing below
  is code-review-level only.
- Login rate limiting is IP-based; a large NAT/school network sharing
  one public IP can trip the same lockout for multiple students. This
  is a known, common trade-off for plugin-free rate limiting and is
  documented here rather than solved with device fingerprinting.
- `suspended`/`rejected` statuses are recognized by the login check but
  nothing yet sets them — a future module would add an admin UI
  (e.g. a user-list row action) to change a student's status.
- No CSP is sent by default (§5) — deliberate, not an oversight.

## 10. Deployment checklist

- [ ] Create the `verify-email` Page (see §2).
- [ ] Confirm `wp_mail()` actually delivers on this host (test with a
      real registration) — verification is required by default, so
      broken mail delivery would block every new signup.
- [ ] If using Turnstile, add both keys under Settings → EduPlatform
      Security before enabling it.
- [ ] Existing accounts need no action — see §2.
