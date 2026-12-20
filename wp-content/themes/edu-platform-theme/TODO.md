# TODO

## Module 2 — completed

- [x] Hero slider, Browse by Grade, Featured Subjects, Latest Videos/
      Notes, Notices, Latest News, Featured Teachers, Platform
      Statistics, Testimonial slider, CTA, grade↔grade_level sync

## Module 3 — completed

- [x] `archive-grade.php` / `single-grade.php`, reverse Grade→Subject
      helpers, shared grade-scoped content row renderer, widened
      `grade_level` to `notice`/`news`

## Module 4 — completed

- [x] `archive-subject.php` / `single-subject.php`, generalized
      taxonomy-sync and content-row-renderer helpers, reverse
      Subject→Teacher lookup, widened `subject_area` to `notice`

## Module 5 — completed

- [x] `archive-video_lesson.php` / `single-video_lesson.php`, completed
      `group_video_meta`, Schema.org + Open Graph, related-videos
      fallback algorithm, `eduplatform_get_videos_for_teacher()`

## Module 6 — completed

- [x] `archive-pdf_note.php` / `single-pdf_note.php`, completed
      `group_pdf_note_meta`, extended `eduplatform_render_taxonomy_content_row()`
      with `$exclude_id`, reverse Subject-by-term lookup, prepared (wired
      in Module 13E via a click beacon — see below) PDF download-count
      architecture

## Module 7 — completed

- [x] `archive-news.php` / `single-news.php` / `archive-notice.php` /
      `single-notice.php`, `content-news.php` / `content-notice.php`
      overrides, `group_notice_meta` / `group_news_meta`, Notice Type
      via existing `event_category` taxonomy

## Module 8 — completed

- [x] `archive-teacher.php` / `single-teacher.php`, completed
      `group_teacher_meta`, Teacher CPT gained `'excerpt'` support,
      `eduplatform_get_pdf_notes_for_teacher()` /
      `eduplatform_get_grades_for_teacher()`, `content-teacher.php`

## Module 9 — completed

- [x] Native `eduplatform_student` role, registration/login/logout/
      forgot-password (all native WP APIs), 7 access-controlled
      `page-*.php` templates, bookmarks/recently-viewed/lesson-progress
      (user meta, no custom table), bookmark + lesson-complete toggle
      buttons, global search type filtering, header account link
- [x] *(Incidental, not actually Module 9 scope)* `group_question_bank_meta`
      and `group_event_meta` completed, Question Bank CPT gained
      `'excerpt'` support

## Module 10 — completed

- [x] Full codebase audit: security, performance, SEO, accessibility, QA
- [x] Fixed `notice_expiry_date` display bug (was showing raw `Ymd`
      instead of a formatted date)
- [x] Fixed profile-photo upload MIME validation gap (explicit `mimes`
      override now passed to `wp_handle_upload()`)
- [x] Closed 2 N+1 query patterns with `wp_cache`-based caching
      (`eduplatform_count_subjects_for_grade()`, new
      `eduplatform_count_posts_by_term()`)
- [x] Added `noindex` for account pages via `wp_robots` (Yoast/RankMath-compatible)
- [x] Added `aria-current` to active search filter chip, `:focus-visible`
      on 3 previously-default-only interactive elements
- [x] Enhanced 404.php with quick links + reused CTA
- [x] Replaced 2 inline `style=""` attributes with proper CSS classes
- [x] Verified clean: no dead code, no `wp_reset_postdata()` gaps, no
      deprecated functions, no ACF PRO-only fields, no cross-student
      data leakage, no debug leftovers — see `CHANGELOG.md`/`DATABASE_STRUCTURE.md`
      Module 10 entries for the full audit record

## Known limitations carried forward from Module 10's audit

- [ ] `group_event_meta`'s date fields (`event_start_date`/
      `event_end_date`) have the same `return_format`-vs-display latent
      issue `notice_expiry_date` had — not yet fixed since no template
      reads them; whichever module builds Event's front end must format
      them with `date_i18n()`, not assume `get_field()` returns a
      display-ready string
- [ ] The `wp_cache` caching added in Module 10 uses a coarse
      full-group flush on invalidation (not per-key) — acceptable for
      a display count, called out explicitly as intentional, not an
      oversight, in case a future module wants to tighten it
- [ ] No rate-limiting/CAPTCHA on login (only registration has a
      honeypot) — a determined attacker could still brute-force login;
      flagged, not fixed, since adding one risks new plugin/infra
      dependencies this module's scope didn't call for

## Module 11 — Demo Importer & Sample Content

**Status:** Complete. `inc/demo-importer.php` (Tools → EduPlatform
Demo Importer) can populate/refresh/reset Grades, Subjects, Video
Lessons, PDF Notes, Teachers, Testimonials, News, Notices, and Hero
Slides. See `DEMO_IMPORTER.md` for the full write-up, including known
limitations (no Nepali demo video source; a small real-video pool is
intentionally reused across many lesson titles; no PDF binaries are
generated).

**Module 11.1 (patch):** Complete. Audited and confirmed ACF Free
6.8.7 compatibility (no PRO-only field type or API is used anywhere);
corrected a stale doc comment that had incorrectly claimed otherwise.
No code logic changed.

## Module 12A — Frontend Design System & UI Foundation

**Status:** Complete. Extended the existing `assets/css/` token system
(`base.css`, `components.css`, `layout.css`) with the specific gaps
this module's spec called for: `.btn-outline`/`.btn-ghost`/`.btn-md`
button variants + `:active` states, themed checkboxes/radios +
`.form-success`, `.loading-state`/`.spinner` + `.empty-state--error`,
`.aspect-video`/`.aspect-square`/`.img-cover` image utilities, and a
global `prefers-reduced-motion` rule. Zero PHP/JS files touched, zero
CPTs/taxonomies/ACF fields touched. See `COMPONENT_LIBRARY.md` for the
full component reference and `CHANGELOG.md` for the audit + rationale.

## Module 12B — Homepage Frontend Redesign

**Status:** Complete. Redesigned the homepage's presentation layer —
CTA rows and image fallbacks on every card type, a related-grade badge
on Featured Subjects, richer Featured Teachers cards, notices now
reusing Module 7's richer list item, a heading on Platform Statistics,
an always-visible "View Note" action on PDF cards, and a derived
YouTube thumbnail for video cards that have no featured image — plus
two sitewide bugs the mobile/tablet verification pass surfaced and
fixed (`.col-*` grid utilities had no rule below 1024px; the video
play-icon overlay had no positioned ancestor). All dynamic — every
section still queries WordPress directly, nothing hardcoded. See
`CHANGELOG.md`'s Module 12B entry for the full breakdown.

## Module 12C — Content & Archive Frontend

**Status:** Complete. Fixed two real bugs the audit surfaced: Grade
and Subject posts had no card partial at all (rendered as a blank gap
in search results), and the sitewide "nothing found" state had zero
CSS. Closed a spec gap (added "Related PDF Notes" to the single Video
Lesson page, mirroring what the PDF page already had for videos).
Consolidated the teacher card that had drifted into two versions back
into one, and extended Module 12B's monogram image fallback to every
remaining card type. See `CHANGELOG.md`'s Module 12C entry for the
full breakdown.

## Module 12D — Student Experience Frontend — completed

- [x] Login/Register split-layout redesign, password-visibility
      toggle, frontend-only password-strength meter + confirm-password
      match hint, terms checkbox
- [x] Student dashboard redesign (welcome card + Member since, Quick
      Actions row, card-style empty states)
- [x] Profile page split into sectioned cards (Account Information /
      Change Password / Activity Summary)
- [x] Saved Resources: Videos/PDFs tabs + per-card Remove button
- [x] History: grouped into Most Recently Viewed / Earlier, richer
      cards
- [x] Continue Learning reused on the dashboard (Part 7 of the module
      spec — no separate reusable template part was created since the
      existing inline dashboard section already satisfied it without
      duplication)
- [x] Empty states, mobile layout, and focus-visible accessibility
      pass across all of the above — see `CHANGELOG.md`'s Module 12D
      entry for the full breakdown

## Module 12E — Visual Identity & Media System — completed

- [x] Centralized inline-SVG icon system (`inc/icons.php`,
      `eduplatform_icon()`) — 24 icons, additive; pre-existing inline
      icons elsewhere left as-is (already correct)
- [x] Unified image fallback chain + keyword-based Subject icon
      mapping (`inc/media-fallbacks.php`, `assets/css/media-system.css`)
- [x] Closed two real gaps the audit found: PDF Note and News cards
      had no fallback at all without a featured image
- [x] Added a fallback to every Grade/Subject/Teacher/PDF Note/News
      hero section (previously an empty gap, not a broken image, but
      still short of "never an empty media container")
- [x] Teacher Card portrait ratio (1/1 → 4/5, per this module's own
      Step 12), empty-state icon slot extended to `.empty-state`/
      `.empty-state--page`
- [x] Documented (not built, per the module's own "stop and document"
      instruction) real PDF first-page thumbnail generation — would
      require a new stored/generated asset, a backend change out of
      this module's scope

## Module 12F — Final UX, Performance, Accessibility & QA — completed

- [x] Sitewide audit against the Module 12E baseline (templates,
      `inc/*`, `assets/css/*`, `assets/js/main.js`) — most of this
      module's brief (reduced motion, focus-visible, accessible tabs/
      nav, icon `aria-hidden` defaults, image fallbacks, lazy loading,
      responsive grid) was already built in 12A–12E
- [x] Fixed footer social links announcing each network name twice to
      screen readers (duplicated visible/hidden label, no icon)
- [x] Added `.form-control:disabled`/`[readonly]` styling
- [x] Added skeleton/shimmer loading system (`assets/css/skeleton.css`)
      — live on every existing image-placeholder container; a generic
      `.skeleton*` utility set is shipped but has no live call site
      (theme has no AJAX anywhere yet — see Next up, below)
- [x] Added back-to-top button, alert dismiss button (one wrapper-only
      change to `inc/auth-handlers.php`'s status-message markup, logic
      untouched), card-thumbnail hover and nav-underline
      micro-interactions
- [x] Icon registry additions: `close`, `chevron-up`, `facebook`,
      `youtube`, `twitter`, `tiktok`
- [x] Version bumped to 2.6.0 (`style.css`, `EDUPLATFORM_VERSION`)
- [ ] **Not run**: no WordPress/MySQL/PHP CLI runtime was available in
      this environment — see `CHANGELOG.md`'s Module 12F entry for the
      manual staging-site checklist this still needs

## Module 13A — Security & Authentication Hardening — completed

- [x] Authentication audit (Step 1) — no critical vulnerabilities
      found; see `CHANGELOG.md`'s Module 13A entry for the full summary
- [x] Email verification: pending/active account status, one-time
      hashed tokens, `/verify-email/` page, resend flow
- [x] Account status system (`active`/`pending`/`suspended`/`rejected`
      — last two future-compatible, not yet settable from any UI)
- [x] Login rate limiting (per-IP, transient-based, self-expiring)
- [x] Cloudflare Turnstile bot protection (optional, off by default)
- [x] Password policy (upper/lower/number/special, toggleable) across
      registration, profile change, and core's own password-reset
      screen
- [x] Security response headers (`X-Content-Type-Options`,
      `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`)
- [x] Centralized Settings -> EduPlatform Security admin page
- [x] Lightweight `WP_DEBUG_LOG`-gated security event logging
- [x] `SECURITY.md` added; `CHANGELOG.md`, `DATABASE_STRUCTURE.md`,
      `FILE_INDEX.md` updated
- [x] Version bumped to 3.0.0 (`style.css`, `EDUPLATFORM_VERSION`)
- [ ] **Not run**: no WordPress/MySQL/PHP CLI runtime was available in
      this environment — see `CHANGELOG.md`'s Module 13A entry for the
      manual staging-site checklist this still needs (full
      registration→verification→login cycle, lockout behavior,
      Turnstile against a real site key, actual email delivery)
- [ ] **Site setup required**: create a Page titled "Verify Email"
      with slug `verify-email` before this goes live — see
      `SECURITY.md` §2

## Module 13B — SMTP, Email System & Notification Infrastructure — completed

- [x] Email system audit (Step 1) — mapped every existing `wp_mail()`
      call site; no duplicate sending introduced
- [x] Settings -> EduPlatform Email: SMTP fields, From/Reply-To,
      branding, logging toggle, admin-notification toggles
- [x] SMTP mailer via `phpmailer_init` (Gmail/Outlook/Zoho/SendGrid/
      Mailgun/custom); graceful fallback to PHP `mail()` when off or
      misconfigured
- [x] Shared email layout extended: second button support, auto
      plain-text `AltBody`, configurable brand color/logo
- [x] Welcome email (once per account, either path to 'active')
- [x] Verification email retagged for logging (template itself
      unchanged from Module 13A)
- [x] Password-changed confirmation email
- [x] Resend-verification per-account cooldown
- [x] Admin notifications: new registration, verification success,
      failed verification, login lockout, password reset requested —
      each individually toggleable
- [x] Email log (`wp_eduplatform_email_log` table, self-pruned to
      2000 rows) + read-only admin viewer
- [x] Send Test Email tool with success/failure/config-error states
- [x] `EMAIL_SYSTEM.md` added; `CHANGELOG.md`, `DATABASE_STRUCTURE.md`,
      `FILE_INDEX.md`, `PROJECT_CONTEXT.md` updated
- [x] Version bumped to 3.1.0 (`style.css`, `EDUPLATFORM_VERSION`)
- [ ] **Not implemented (deliberate scope limitation)**: "account
      locked" / "account unlocked" student notifications — the
      rate-limit system is per-IP, not per-account; see
      `CHANGELOG.md`'s Module 13B entry for the reasoning
- [ ] **Not run**: no WordPress/MySQL/PHP CLI runtime was available in
      this environment — see `CHANGELOG.md`'s Module 13B entry for the
      manual staging-site checklist this still needs (SMTP against a
      real provider, actual test-email delivery, full registration→
      welcome-email→password-change→reset cycle, admin notification
      delivery)
- [ ] **Site setup recommended**: configure SMTP under Settings ->
      EduPlatform Email before going live — see `EMAIL_SYSTEM.md`

## Module 13C — SEO, Discoverability & PWA Foundation — completed

- [x] SEO audit (Step 1) — mapped every existing meta/schema/head
      output (`inc/video-schema.php`'s VideoObject+OG, Module 10's
      `wp_robots` noindex, Module 1/13A's head cleanup) before adding
      anything, so nothing below duplicates it
- [x] Settings -> EduPlatform SEO: description, share image, Twitter
      handle, Facebook URL, Enable Indexing/Sitemap/Schema toggles,
      theme/background/pinned-tab colors
- [x] Dynamic `document_title_parts`, meta description, canonical
      (archive/term/search/pagination — singular already covered by
      core), sitewide `wp_robots` master switch + 404 handling
- [x] Open Graph + Twitter Cards on every page, skipping OG on Video
      Lesson pages (already handled by Module 5) while still adding
      Twitter Cards there
- [x] JSON-LD: `EducationalOrganization`, `WebSite`+`SearchAction`,
      `BreadcrumbList`, `Course` (Subject), `Article` (News), `Person`
      (Teacher), `CreativeWork` (PDF Note) — `VideoObject` intentionally
      left to Module 5's existing implementation
      (`inc/breadcrumbs.php` extended with a reusable
      `eduplatform_get_breadcrumb_trail()` helper to back the
      `BreadcrumbList` schema without duplicating trail logic)
- [x] Dynamic `sitemap_index.xml` + paginated per-type sitemaps,
      excluding the account pages and any content type not named in
      this module's spec
- [x] Dynamic `robots.txt` (filters core's own output — no static file)
- [x] `manifest.json` + theme-color/apple-mobile-web-app meta (PWA
      foundation only — no service worker/offline caching)
- [x] Image `alt` fallback for untagged Media Library images
- [x] `SEO.md` added; `CHANGELOG.md`, `TODO.md`, `FILE_INDEX.md`,
      `PROJECT_CONTEXT.md` updated
- [x] Version bumped to 3.2.0 (`style.css`, `EDUPLATFORM_VERSION`)
- [x] **Partially run, unlike prior modules**: a PHP 8.3 CLI was
      available this session. Every theme `.php` file passes `php -l`
      with zero syntax errors, and every new function was exercised
      against a WordPress-function stub harness (JSON-LD validity,
      Video Lesson duplicate-output guards, sitemap/robots/manifest
      output, settings sanitizer, title enrichment) — see `CHANGELOG.md`'s
      Module 13C entry for the full list of what was and wasn't checked
- [ ] **Still not run**: no live WordPress/MySQL environment, no actual
      Google Search Console / Rich Results Test / Facebook Sharing
      Debugger validation, no real ACF runtime, no real-device PWA
      install test — see `SEO.md`'s Regression Checklist for what a
      staging-site pass still needs to confirm
- [ ] **Follow-up noted, not built**: a `<link rel="mask-icon">` Safari
      pinned-tab tag needs a real single-color SVG asset that doesn't
      exist anywhere in the theme yet; the color setting for it is
      captured and ready

## Next up (not yet started)

- [ ] Per-view history timestamps, if literal "Today / This Week"
      calendar grouping is ever wanted (Module 12D used positional
      grouping instead — see its Known Limitation note — since adding
      a timestamp would mean changing what
      `eduplatform_track_recently_viewed()` stores)
- [ ] Wire the Module 12F `.skeleton` utility set into an actual
      loading state, if/when any part of the theme gains AJAX (a
      filtered video/PDF results panel, a paginated dashboard widget)
      — currently unused, since every page here is a full server
      render today

Not started. Do not mark complete until actually run.

## Later, not yet scheduled

- [ ] Real PDF first-page thumbnail generation (Module 12E documented
      this instead of building it — needs a new generated/stored
      image asset, a backend change out of that module's scope)
- [ ] `archive-question_bank.php` / `single-question_bank.php` — ACF
      already complete; build the front end: listing/filter UI by exam
      year, grade, subject
- [ ] `archive-event.php` / `single-event.php` — ACF already complete
      (see the date-formatting caveat above); build the front end
- [ ] `archive-download.php` — listing page with `resource_type` filter
- [ ] Assignment CPT front end + `group_assignment_meta` (due_date,
      file upload, difficulty)
- [ ] Real full-text search relevance/weighting — current search is
      WordPress's native `LIKE`-based search, adequate but not fuzzy
      or ranked
- [ ] Second downloadable resource/attachment per video lesson, PDF
      note, or notice requires an ACF PRO repeater field — currently
      single-file fields by design
- [ ] Popularity/view-count tracking for "Popular Subjects" widgets —
      the raw view-count data now exists in Module 13E's
      `wp_eduplatform_analytics_events` table
      (`eduplatform_analytics_most_popular( 'subject_viewed', 'subject' )`);
      not yet wired into the homepage widget itself
- [ ] `.pot` translation file generation once UI strings stabilize
- [ ] Replace `screenshot.png` placeholder with a real theme screenshot
      before any production release
- [ ] Login rate-limiting/CAPTCHA if brute-force becomes a real concern

## Explicitly out of scope until the client asks

- [ ] Payments / checkout / WooCommerce / subscriptions
- [ ] Course enrollment / access control (Module 9 built the user
      foundation this would sit on top of, deliberately, without
      implementing it)
- [ ] Quizzes / certificates

## Open questions to resolve with the client

- Is a paid/premium content tier ever in scope?
- Multilingual strategy: is the Nepali/English toggle seen on the
  reference site (rakeshghimire.com.np) expected here?
- Analytics/visitor-counter requirement? — **Resolved by Module 13E**:
  first-party internal analytics + optional GA4/Search Console now
  ship, all configurable/off-able from Settings -> EduPlatform
  Analytics. Still open: whether a real GA4 property/Search Console
  site should be connected (needs client-provided credentials).
- Confirm ACF (free) is sufficient long-term, or budget PRO for
  multi-resource-per-lesson/note and a repeater-based Question Bank builder.
- Should Module 11's demo content ship as a one-click importer (WXR
  file / custom import script) or documented manual setup instructions?

## Module 13D — completed

- [x] Transient cache for the 8 uncached homepage queries + stats bar
      (`inc/query-cache.php`), hero image preload, video facade/lite
      embed for YouTube/Vimeo, async image decoding, targeted resource
      hints — see `PERFORMANCE.md` for the full writeup
- [ ] Real Lighthouse/PageSpeed measurement on a staging site (no
      browser available in this environment — see `PERFORMANCE.md` §7)
- [ ] Expose cache TTL as a Settings page option if per-site tuning is
      ever requested
- [ ] Critical-CSS extraction — deferred, needs a build tool or real
      above-the-fold measurement (see `PERFORMANCE.md` §8)

## Module 13E — completed

- [x] Internal event tracker (`inc/analytics-events.php`), GA4 +
      Search Console integration (`inc/analytics-ga4.php`), Analytics
      Dashboard + wp-admin widget (`inc/analytics-dashboard.php`), CSV
      export (`inc/analytics-export.php`), monitoring mirrors for
      failed logins/lockouts/verification failures/email failures
      (`inc/analytics-monitoring.php`) — see `ANALYTICS.md` for the
      full writeup
- [ ] Connect a real GA4 property + Search Console site to verify the
      integration end-to-end (`ANALYTICS.md` §9) — needs client-
      provided credentials, not possible in this session
- [ ] Consider a redirect-through-counter endpoint for PDF downloads
      instead of the click-beacon approach, if a server-confirmed
      count is ever needed (`ANALYTICS.md` §4)
- [ ] Wire `eduplatform_analytics_most_popular()` into the homepage's
      "Popular Subjects" widget (see the "Later" section above)

## GRAND FINAL — completed

- [x] Environment detection & production-config reference layer
      (`inc/environment.php`), 404 logging + health-check endpoint
      (`inc/monitoring.php`) — additive, no existing module changed
- [x] Full deployment documentation package: `DEPLOYMENT.md`,
      `BACKUP.md`, `TROUBLESHOOTING.md`, `RELEASE_NOTES.md`,
      `VERSION_HISTORY.md`, `ADMIN_MANUAL.md`, `DEVELOPER_GUIDE.md`,
      `USER_GUIDE.md`
- [ ] Execute the deployment against a real host/domain — everything in
      this module is a specification/checklist, **NOT VERIFIED** against
      live infrastructure (no server was available in this session)
- [ ] Run an actual restore drill (`BACKUP.md` §5) once real hosting
      exists
- [ ] Connect real GA4/Search Console/SMTP credentials in production
      and confirm end-to-end (still blocked on client-provided
      credentials, same open item as Module 13E)
- [ ] 2FA for wp-admin, cookie-consent integration — explicitly out of
      scope for Version 3, candidates for a future phase (see
      `RELEASE_NOTES.md`'s roadmap section)
