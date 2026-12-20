# ANALYTICS.md — Module 13E: Analytics, Monitoring & Admin Insights

This is the EduPlatform Operations Center: first-party internal
analytics, optional GA4/Search Console integration, error and security
monitoring, and a wp-admin dashboard — all inside the theme, no
plugin.

## 1. Settings

**Settings -> EduPlatform Analytics** (`inc/analytics-settings.php`):

| Setting | Default | Notes |
|---|---|---|
| Enable Analytics | On | Master switch. Off disables every sub-feature below and stops GA4/tracker script from loading, regardless of the other toggles' state. |
| GA4 Measurement ID | (empty) | GA4 script only injects once this is set. |
| Search Console Verification Code | (empty) | Paste just the `content` value from Search Console's HTML-tag method. |
| Enable Internal Analytics | On | First-party event log in this site's own database. |
| Enable Error Logging | On | 404s, failed logins, lockouts, verification failures, email failures, broken images. |
| Enable Activity Logging | On | Reserved for future activity-only filtering; currently internal analytics covers this. |
| Enable Popular Content Tracking | On | Video/PDF/teacher/subject view + click counts. |
| Enable Search Analytics | On | Search term + result-count logging. |
| Exclude Logged-in Admins From Tracking | On | An admin's own browsing (including while testing this dashboard) never counts toward any number shown here. |

## 2. Google Analytics 4

Manual `gtag.js`, no plugin (`inc/analytics-ga4.php`, hooked on
`wp_head` priority 25, after this project's SEO output). Only prints
once a Measurement ID is saved. Tracks, out of the box: every page
view (via GA4's own automatic pageview), plus theme-specific events
pushed by `assets/js/analytics.js`: `video_click`, `pdf_download`,
`outbound_click`. Registration/verification/login success are recorded
in the internal analytics table (Section 3) rather than pushed to GA4
directly — add a `gtag('event', ...)` call in
`inc/analytics-tracking.php`'s corresponding hook if GA4-side
conversion tracking for those is wanted later.

**Setup:** create a GA4 property, copy its Measurement ID
(`G-XXXXXXXXXX`), paste into Settings -> EduPlatform Analytics.

## 3. Google Search Console

`inc/analytics-ga4.php` prints a `<meta name="google-site-verification">`
tag once a code is saved (Settings -> Ownership verification -> HTML
tag method in Search Console — copy only the `content` value, not the
whole tag). This theme never claims verification succeeded; that
status lives entirely in Google's own dashboard.

**Sitemap submission is manual** (Step 4 scoped this out of
automation): the sitemap index this theme already generates
(`inc/seo-sitemap.php`, Module 13C) is at `/wp-sitemap.xml` (or
whatever permalink structure resolves it) — submit that URL under
Search Console -> Sitemaps once verification is complete.

## 4. Internal event tracker

One table, `wp_eduplatform_analytics_events` (`inc/analytics-events.php`):
`id, created_at, event_type, event_group, object_type, object_id,
user_id, label, meta`. Self-prunes at 20,000 rows. Every write goes
through `eduplatform_analytics_log_event()` — nothing else touches the
table directly.

Event sources:

- **Server-side** (`inc/analytics-tracking.php`): page views, content
  views (video/PDF/news/teacher/subject/grade), dashboard visits,
  search submitted/no-results, 404s, registration/verification/login
  success, password reset requested/changed.
- **Client-side beacon** (`assets/js/analytics.js` ->
  `POST /wp-json/eduplatform/v1/event`, nonce-protected, allow-listed
  event types only): video played, PDF downloaded, outbound link
  clicked, broken image.
- **Monitoring** (`inc/analytics-monitoring.php`): failed logins, rate-
  limit lockouts, verification failures, email failures.

**PDF download counting.** The theme already had a prepared-but-unwired
architecture (`eduplatform_increment_pdf_download_count()` in
`inc/template-tags.php`, flagged in `TODO.md` since Module 6). This
module wires it via the click beacon above rather than a
redirect-through-counter endpoint (e.g. `/download/{id}` redirecting
to the real file). A redirect endpoint was judged higher-risk for this
pass: it changes the download link's URL for every existing PDF note,
which interacts with browser caching, any CDN in front of
`/wp-content/uploads/`, and direct-link sharing that may already exist
in the wild. The tradeoff: a click beacon counts *intent to download*
(the click fired) rather than a *server-confirmed completed download*
— ad blockers, disabled JS, or a closed tab immediately after click
can under-count. This is flagged as a known limitation, not silently
shipped as if it were exact.

## 5. Monitoring

- **404s** — tracked via `template_redirect` alongside every other
  page-view event; Dashboard Overview and CSV export both read the
  same `404` event type.
- **Failed logins / lockouts** — mirrors `inc/login-rate-limit.php`'s
  own `wp_login_failed` listener and `eduplatform_login_lockout`
  action; that module's actual lockout behavior is untouched.
- **Verification failures** — mirrors `inc/email-verification.php`'s
  `eduplatform_verification_failed` action.
- **Email failures** — mirrors core's `wp_mail_failed`, the same hook
  `inc/email-log.php` (Module 13B) already uses; that table remains the
  authoritative detailed record (full recipient + error message), this
  module's table only mirrors a lightweight copy for the unified
  dashboard.
- **PHP errors** — deliberately **not** duplicated into the events
  table. `inc/security-log.php`'s existing `WP_DEBUG_LOG`-gated
  `error_log()` sink remains the only place a raw PHP error/stack trace
  is written, per `SECURITY.md`'s existing stance that this kind of
  data should never sit in a database row a lower-privileged admin
  role might one day be able to query.
- **Broken images** — audited and found there is no true "fallback
  fired" moment to hook: `inc/media-fallbacks.php` (Module 12E) decides
  the fallback (icon/monogram) server-side, at render time, before the
  browser ever requests an image URL that could fail. What
  `assets/js/analytics.js` actually reports is a generic runtime
  `<img>` `error` event anywhere in the main content column — a
  safety net for a genuinely broken, already-rendered image URL
  (deleted upload, dead external URL in a field), not an extension of
  the fallback-chain module itself.

## 6. Dashboard

Settings -> EduPlatform Analytics Dashboard (`inc/analytics-dashboard.php`),
seven tabs: Overview, Content Insights, Search Analytics, Student
Insights, Activity Timeline, Security Events, Email Analytics. Plus a
summary widget on the main wp-admin Dashboard. All tables are plain
`widefat` WordPress admin tables with `<th scope="col">` headers — no
chart library, so no separate accessible/keyboard fallback is needed
(Step 18).

## 7. Export

Settings -> EduPlatform Analytics Dashboard -> **Export CSV Reports**:
Students, Searches, PDF Downloads, Video Views, Errors, each with a
date-range-back picker. Streamed in 500-row batches, never loaded fully
into memory. No password, token, or other secret column exists in the
source tables, so none can be exported.

## 8. Privacy

- Master "Enable Analytics" switch turns off GA4, the tracker script
  enqueue, and every internal-analytics write in one toggle.
- "Exclude Logged-in Admins" (on by default) means testing this
  dashboard never inflates its own numbers.
- Search terms are stored as typed, with a result count — never linked
  to a name, email, or account.
- Failed-login source labels (IP) are visible only on the admin-only
  Security Events tab, never in any CSV export or student-facing page.
- No cookie-consent banner exists in this theme yet; nothing here fires
  before a hypothetical future consent choice, so a banner can gate the
  `enable_analytics` option directly once one exists.

## 9. Regression checklist (this session)

No live WordPress/MySQL/browser environment was available. Verified
instead:

- [x] Every new file's brace/parenthesis balance (programmatic check).
- [x] Every `do_action()` / core action this module hooks into exists
      with the exact name and argument signature used here
      (grep-verified against `inc/auth-handlers.php`,
      `inc/email-verification.php`, `inc/login-rate-limit.php`,
      `inc/user-data.php`, and WordPress core's own `wp_login` /
      `wp_login_failed` / `wp_mail_failed`).
- [x] No duplicate top-level function name anywhere in the theme.
- [x] `inc/video-providers.php` and
      `template-parts/pdf-notes/download.php` diffed to confirm only
      one additive `data-*` attribute changed in each — markup,
      classes, and logic otherwise byte-identical.
- [ ] **Not run** (no environment available): `dbDelta` table creation,
      the REST route end-to-end, the CSV export against real data, the
      GA4/Search Console snippets against a real property, and a
      full-site click-through of Homepage / Dashboard / Registration /
      Login / Email / SEO to confirm nothing else regressed.
