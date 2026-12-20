# EMAIL SYSTEM

Module 13B — SMTP, email templates, notifications, logging. Everything
here lives in `/inc/email-*.php`; no plugin, no external mail service
required.

## 1. How mail leaves the site

Every email in this theme still goes through WordPress's own
`wp_mail()` — nothing new was introduced that sends mail directly.
`inc/email-mailer.php` only *configures the transport* `wp_mail()`
already uses internally (via PHPMailer):

- **SMTP off (default):** identical to Module 13A — PHP's `mail()`.
- **SMTP on:** `phpmailer_init` configures Host/Port/Username/Password/
  Encryption from Settings -> EduPlatform Email. If SMTP is turned on
  but Host or Username is left blank, the theme silently falls back to
  the default transport rather than breaking mail site-wide.

Supported providers are anything that speaks standard SMTP —
Gmail, Outlook/Microsoft 365, Zoho, SendGrid, Mailgun, or a custom
server. The theme doesn't special-case any of them; enter that
provider's standard SMTP host/port/credentials.

## 2. Settings -> EduPlatform Email

| Section | Fields |
|---|---|
| SMTP Configuration | Enable SMTP, Host, Port, Username, Password, Encryption (TLS/SSL/None) |
| Sender & Branding | From Email, From Name, Reply-To Email, Reply-To Name, Brand Color, Logo URL |
| Logging | Enable Email Logging |
| Admin Notifications | Notification email address + five toggles (see §4) |

A **Send Test Email** form sits below the settings on the same screen.
It reports one of four states (Step 13): sent, failed, invalid email
address entered, or SMTP enabled-but-unconfigured. No raw SMTP/PHP
error is ever shown on the frontend — only in the email log (§5), never
including the SMTP password itself.

## 3. Emails sent by this theme

| Email | Trigger | Sent to |
|---|---|---|
| Verification | Registration (verification enabled) | Student |
| Welcome | Verification success, or immediately on registration if verification is disabled | Student, once ever |
| Password Reset Request | Forgot-password form (Module 13A, unchanged) | Student |
| Password Changed | Profile page password change | Student |
| Test Email | Admin's Send Test Email action | Whatever address the admin enters |
| Admin notifications (5 kinds, see §4) | Various | Admin notification address |

All of these (except the plain-text Module 13A password-reset email,
left as-is) share one HTML layout: `eduplatform_render_email_html()`
in `inc/email-templates.php`. Branding (site name/logo, brand color)
comes from Settings -> EduPlatform Email in one place. Every HTML email
gets an automatically generated plain-text alternative — there's
nothing to maintain per-template for that.

## 4. Admin notifications

Individually toggled, each sent to **Admin Notification Email**
(defaults to the site's Administration Email if left blank):

- New student registered
- Student verified their account
- Failed verification attempt (invalid or expired link)
- Too many login attempts (IP lockout)
- Password reset requested

Each is throttled to at most one email per five minutes per
event+target, so a burst of activity (repeated bad verification links,
a shared-IP lockout) can't flood the inbox — the underlying activity
is still fully visible in the email log.

**Not implemented:** "account locked" / "account unlocked" *student*
notifications. Module 13A's rate limiting locks out an IP address, not
a verified account — the failed-login hook only ever receives a
typed username string, which may not belong to a real account.
Emailing whatever address that username happens to resolve to would
both leak account existence to anyone probing usernames and let an
attacker spam a real student's inbox by deliberately failing login as
them. This was a deliberate call, not an oversight.

## 5. Email log

Settings -> EduPlatform Email Log shows the most recent 100 sends:
timestamp, recipient, type, status (sent/failed), and error message on
failure. Backed by a dedicated table (`{$wpdb->prefix}eduplatform_email_log`),
self-pruned to the most recent 2000 rows on every insert. Turn off
**Enable Email Logging** to stop writing to it entirely. Never logs a
password, verification token, or password-reset key.

## 6. Troubleshooting

- **Nothing arrives, SMTP off:** shared hosting frequently
  throttles/blocks PHP `mail()`, or delivers it straight to spam.
  Turning SMTP on with a real provider is the usual fix.
- **Test Email reports "failed":** check the email log for the exact
  SMTP error string (auth failure, wrong port, host unreachable, etc).
- **Test Email reports "config error":** SMTP is enabled but Host or
  Username is empty — fill both in and save before testing.
- **Emails deliver but look broken:** most webmail clients strip
  `<style>` blocks; this layout is written with inline styles only for
  exactly that reason — if something looks unstyled, check for a
  custom Logo URL pointing at a broken/blocked image rather than the
  layout itself.
