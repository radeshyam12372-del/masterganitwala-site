# FILE INDEX

Quick reference for what every file in this theme does. Update this
whenever a file is added, removed, or its responsibility changes.

## Root

| File | Responsibility |
|---|---|
| `style.css` | Required WP theme header (Theme Name, version, etc.) + minimal safety-net reset |
| `functions.php` | Bootstrap only — requires every file under `inc/` in a documented load order |
| `header.php` | Opens `<html>`/`<head>`, site header (logo, primary nav, mobile nav toggle, search toggle), breadcrumbs; *(Module 9)* added an account link (Dashboard if logged in, Log In otherwise) |
| `footer.php` | Closes content wrapper, site footer (branding, social links, 3 widget columns, bottom bar) |
| `index.php` | Fallback template (blog loop) |
| `front-page.php` | Homepage — **structure only** in Module 1; fires `eduplatform_front_page_sections` action for future modules to hook into |
| `page.php` | Static Page template |
| `single.php` | Single post / CPT entry template (2-column: content + sidebar) |
| `archive.php` | Post type archive + taxonomy term archive template |
| `search.php` | Search results template; *(Module 9)* added content-type filter chips (All/Videos/PDF Notes/Subjects/Grades/Teachers/News/Notices), honored by `inc/search-filters.php`'s `pre_get_posts` hook — the underlying query needed no change, since every listed post type was already included in WordPress's default search; *(Module 10)* added `aria-current` to the active filter chip |
| `404.php` | Not-found template with search form; *(Module 10)* added quick links to major archives + the reused CTA, replaced inline `style=""` attributes with proper CSS classes |
| `archive-grade.php` | *(Module 3)* Grade post type archive — full "Browse by Grade" listing with subject counts |
| `single-grade.php` | *(Module 3)* Single Grade landing page — assembles hero, subjects, videos, PDF notes, news, notices, sidebar, and the reused CTA |
| `archive-subject.php` | *(Module 4)* Subject post type archive — full "Browse Subjects" listing with associated grade(s) and live video/note counts; *(Module 10)* the two per-subject count queries (previously inline, uncached, one N+1 pair per card) now call the shared `eduplatform_count_posts_by_term()` helper |
| `single-subject.php` | *(Module 4)* Single Subject landing page — assembles hero, videos, PDF notes, news, notices, teachers, sidebar, and the reused CTA |
| `archive-video_lesson.php` | *(Module 5)* Video Library — search, Grade/Subject/Teacher filters, Newest/Alphabetical sort, pagination; runs its own `WP_Query` from sanitized `$_GET` state rather than the main query |
| `single-video_lesson.php` | *(Module 5)* Single Video Lesson page — assembles hero/player, share buttons, resources, prev/next nav, related lessons, sidebar, and the reused CTA; *(Module 9)* added a `.video-actions` block (bookmark + lesson-complete toggle buttons) right after share buttons |
| `archive-pdf_note.php` | *(Module 6)* PDF Notes archive — search, Grade/Subject filters, pagination; own sanitized `WP_Query`, reuses the Module 5 `.video-library-filters` filter bar outright |
| `single-pdf_note.php` | *(Module 6)* Single PDF Note page — assembles hero, embedded PDF preview, download section, related videos/notes, sidebar, and the reused CTA; *(Module 9)* added a `.video-actions` block (bookmark toggle button) at the top of the main column |
| `archive-news.php` | *(Module 7)* News archive — search, Grade/Subject filters, pagination; reuses the `.video-library-filters` filter bar |
| `single-news.php` | *(Module 7)* Single News article — hero, full content, Related News (Grade OR Subject), Latest Notices, sidebar, reused CTA |
| `archive-notice.php` | *(Module 7)* Notices archive — search, Grade/Subject/Notice Type filters, pagination; renders as a `.notice-list`, not a card grid (notice has no featured image) |
| `single-notice.php` | *(Module 7)* Single Notice page — title/metadata/content, attachments, Related Notices (Grade OR Subject OR Type), sidebar, reused CTA |
| `archive-teacher.php` | *(Module 8)* Teacher directory — search + Subject filter, pagination; reuses the `.video-library-filters` filter bar |
| `single-teacher.php` | *(Module 8)* Single Teacher profile — hero (contact/social links), biography, Subjects Taught, Grades (derived through Subjects), Latest Videos, Latest PDF Notes, optional Latest News, sidebar, reused CTA |
| `page-register.php` | *(Module 9)* Used by WordPress for a Page with slug `register` — student sign-up |
| `page-login.php` | *(Module 9)* Used for a Page with slug `login` |
| `page-forgot-password.php` | *(Module 9)* Used for a Page with slug `forgot-password` |
| `page-verify-email.php` | *(Module 13A)* Used for a Page with slug `verify-email` |
| `page-dashboard.php` | *(Module 9)* Used for a Page with slug `dashboard` — access-controlled, logged-out visitors are redirected to `/login/` before this template ever renders |
| `page-profile.php` | *(Module 9)* Used for a Page with slug `profile` — access-controlled |
| `page-saved.php` | *(Module 9)* Used for a Page with slug `saved` — access-controlled |
| `page-history.php` | *(Module 9)* Used for a Page with slug `history` — access-controlled |
| `sidebar.php` | Blog sidebar widget area (no-ops if empty) |
| `comments.php` | Threaded comments + comment form |
| `searchform.php` | Custom search form markup (overrides WP default) |
| `screenshot.png` | Admin theme-picker preview image (placeholder — replace before release) |
| `README.md` | Setup, requirements, folder structure overview |
| `DEMO_IMPORTER.md` | *(Module 11)* How to run/reset the Demo Importer, exact content counts, YouTube/PDF/image strategy, and known limitations |

## `/inc/` — feature logic, one file per concern

| File | Responsibility |
|---|---|
| `theme-setup.php` | `add_theme_support()` calls, image sizes, nav menu locations, sidebars, i18n loading |
| `enqueue-scripts.php` | Registers/enqueues all CSS and JS, `filemtime()`-based cache busting |
| `custom-post-types.php` | Registers all 13 CPTs + shared label generator; *(Module 8)* Teacher CPT gained `'excerpt'` support (needed for the "Short biography" archive card field; also retroactively activates dormant `has_excerpt()` calls in Modules 2/4); *(incidental, ahead of Module 9's actual scope)* Question Bank CPT also gained `'excerpt'` support alongside completing its ACF field group — see the note at the top of `CHANGELOG.md`'s Module 9 entry |
| `custom-taxonomies.php` | Registers all 5 taxonomies + shared label generator |
| `acf-fields.php` | ACF field group registration; *(Module 5)* `group_video_meta` completed; *(Module 6)* `group_pdf_note_meta` added (PDF file, page count, Teacher, download label — file size deliberately computed live, not stored); *(Module 7)* `group_notice_meta` (expiry date, attachment) and `group_news_meta` (Featured News toggle) added — Notice Type reuses the existing `event_category` taxonomy rather than a new field; *(Module 8)* `group_teacher_meta` completed (Designation, Qualification, Experience, Email, Phone, Office Hours, Facebook, LinkedIn, X/Twitter, Website); *(incidental, ahead of Module 9's actual scope)* `group_question_bank_meta` and `group_event_meta` also completed — see the note at the top of `CHANGELOG.md`'s Module 9 entry |
| `template-tags.php` | `eduplatform_posted_on()`, `eduplatform_entry_meta()`, `eduplatform_pagination()`, excerpt filters, body classes; *(Module 3)* `eduplatform_get_subjects_for_grade()`, `eduplatform_count_subjects_for_grade()`, `eduplatform_render_grade_content_row()`; *(Module 4)* `eduplatform_render_taxonomy_content_row()` (generalized implementation `eduplatform_render_grade_content_row()` now wraps), `eduplatform_get_teachers_for_subject()`; *(Module 5)* `eduplatform_get_videos_for_teacher()`, `eduplatform_get_related_videos()`; *(Module 6)* `eduplatform_render_taxonomy_content_row()` gained an optional trailing `$exclude_id` param (backward compatible), plus new `eduplatform_get_subject_post_by_term_id()`, `eduplatform_get_pdf_download_count()`, `eduplatform_increment_pdf_download_count()` (architecture prepared, not yet wired to a download event); *(Module 8)* `eduplatform_get_pdf_notes_for_teacher()`, `eduplatform_get_grades_for_teacher()` (walks the existing Teacher→Subject and Subject→Grade relationships rather than adding a direct one); *(Module 10)* `eduplatform_count_subjects_for_grade()` gained `wp_cache` caching (1hr TTL, flushed on subject save); new `eduplatform_count_posts_by_term()` — a shared, cached count helper that replaced two inline duplicate queries in `archive-subject.php` |
| `breadcrumbs.php` | `eduplatform_breadcrumbs()` — self-contained breadcrumb trail generator; *(Module 10)* inline `style=""` on the list element replaced with the `.breadcrumbs__list` CSS class; *(Module 13C)* trail-building logic extracted into `eduplatform_get_breadcrumb_trail()` so `inc/seo-schema.php`'s `BreadcrumbList` JSON-LD can reuse it — `eduplatform_breadcrumbs()`'s rendered HTML is unchanged |
| `customizer.php` | Customizer settings: contact phone/email, footer text, social URLs |
| `security.php` | Hardening: remove generator tag, strip version query strings, disable file editor + XML-RPC, RSD/WLW cleanup |
| `performance.php` | Lazy-load tuning, emoji script removal, head cleanup, conditional oEmbed script dequeue, CDN/cache notes; *(Module 13D)* async image decoding, front-page hero-image preload, targeted video-embed preconnect hints |
| `query-cache.php` | *(Module 13D)* Transient cache for public homepage list queries — caches post-ID lists (not post objects) keyed off a per-post-type generation counter; used by `homepage-sections.php`'s template parts only, never for logged-in/personalized data |
| `taxonomy-sync.php` | *(Module 2)* Keeps `grade` CPT entries and `grade_level` taxonomy terms in sync (create/rename); *(Module 4)* generalized into shared `eduplatform_sync_cpt_term()` / `eduplatform_get_synced_term()`, and extended to `subject` ↔ `subject_area` via `eduplatform_sync_subject_term()` / `eduplatform_get_subject_term()`. `eduplatform_get_grade_term()` keeps its exact Module 3 name/behavior. |
| `homepage-sections.php` | *(Module 2)* Hooks every homepage section template-part onto `eduplatform_front_page_sections` in display order — the single place that defines homepage section order |
| `video-providers.php` | *(Module 5)* Provider-agnostic video embed rendering — `eduplatform_get_video_embed_html()`, YouTube/Vimeo ID extraction, duration↔seconds↔ISO8601 conversion helpers; *(Module 13D)* `eduplatform_get_video_facade_html()` — click-to-load poster+play-button facade for YouTube/Vimeo, reusing the existing thumbnail helper
| `video-schema.php` | *(Module 5)* Schema.org VideoObject JSON-LD + Open Graph output for singular `video_lesson` pages, skipped automatically if a known SEO plugin is active; *(Module 10)* reviewed, no changes needed — the SEO-plugin guard already worked as intended |
| `student-role.php` | *(Module 9)* Registers the `eduplatform_student` role (read-only, subscriber-equivalent capabilities) on theme activation; restricts wp-admin access and hides the admin toolbar for students |
| `security-settings.php` | *(Module 13A)* Settings -> EduPlatform Security admin page (Settings API); single `eduplatform_security_options` row; `eduplatform_security_option( $key )` is the one read path every other Module 13A file uses |
| `security-log.php` | *(Module 13A)* `eduplatform_security_log()` — lightweight `error_log()` event logging, gated behind `WP_DEBUG_LOG`; no secrets ever logged |
| `password-policy.php` | *(Module 13A)* `eduplatform_validate_password_strength()` — shared policy (8-char minimum always; upper/lower/number/special when the policy toggle is on); also wired into core's own `wp-login.php?action=rp` reset screen via `validate_password_reset` |
| `login-rate-limit.php` | *(Module 13A)* Per-IP failed-login tracking and temporary, self-expiring lockout via transients, hooked at `authenticate` (protects `wp-login.php` too, not just the front-end form) |
| `turnstile.php` | *(Module 13A)* Optional Cloudflare Turnstile bot protection — widget rendering + server-side `siteverify` check; no-op until a Site Key is configured |
| `email-settings.php` | *(Module 13B)* Settings -> EduPlatform Email: SMTP fields, From/Reply-To/branding, logging toggle, admin-notification toggles, the Send Test Email form, and the read-only Email Log admin page |
| `email-log.php` | *(Module 13B)* `wp_eduplatform_email_log` table (created via `dbDelta`, self-pruned to the most recent 2000 rows); logs every `wp_mail()` send by hooking core's `wp_mail_succeeded`/`wp_mail_failed` — no call site touched |
| `email-mailer.php` | *(Module 13B)* SMTP transport via `phpmailer_init` (Gmail/Outlook/Zoho/SendGrid/Mailgun/custom — falls back to PHP `mail()` if SMTP is off or misconfigured); From/Reply-To headers; auto-generated plain-text `AltBody`; the Send Test Email `admin-post` handler |
| `email-templates.php` | *(Module 13A/13B)* `eduplatform_send_themed_email()` — one shared branded HTML email template (now reading brand color/logo from `email-settings.php`) used by every transactional email; original 6-argument call shape unchanged, Module 13B's second button/log-type/preheader are additive |
| `email-verification.php` | *(Module 13A, extended 13B)* Pending/active/suspended/rejected account status (user meta, missing = active); one-time hashed verification tokens; `/verify-email/` link processing + resend flow (now with a per-account resend cooldown); blocks sign-in for non-active accounts via `wp_authenticate_user`; fires `eduplatform_email_verified` / `eduplatform_verification_failed` notification hooks |
| `email-notifications.php` | *(Module 13B)* Welcome email (sent once, either right after registration or on successful verification), password-changed confirmation email, and the five toggleable admin-notification events |
| `security-headers.php` | *(Module 13A)* Sends `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: SAMEORIGIN` on front-end requests; no default CSP (see `SECURITY.md`) |
| `seo-settings.php` | *(Module 13C)* Settings -> EduPlatform SEO admin page (Settings API); single `eduplatform_seo_options` row; `eduplatform_seo_option( $key )` is the one read path every other Module 13C file uses — same pattern as `security-settings.php`/`email-settings.php` |
| `seo-meta.php` | *(Module 13C)* `document_title_parts` enrichment, meta description (custom field -> excerpt -> content -> site default), canonical URL for archive/term/search/pagination, sitewide `wp_robots` indexing switch, Open Graph, Twitter Cards, image `alt` fallback; skips Open Graph on `video_lesson` singulars (already handled by `video-schema.php`) |
| `seo-schema.php` | *(Module 13C)* Sitewide JSON-LD: `EducationalOrganization` (every page), `WebSite`+`SearchAction` (front page), `BreadcrumbList` (every non-front page, via `breadcrumbs.php`'s `eduplatform_get_breadcrumb_trail()`), `Course` (Subject), `Article` (News), `Person` (Teacher), `CreativeWork` (PDF Note); intentionally skips `VideoObject` on `video_lesson` singulars — `video-schema.php` already owns that |
| `seo-sitemap.php` | *(Module 13C)* Dynamic `/sitemap_index.xml` + paginated `/sitemap-{type}.xml` per public content type (page/post/grade/subject/video_lesson/pdf_note/teacher/news), excluding the account-page slugs |
| `seo-robots.php` | *(Module 13C)* Filters core's dynamic `robots_txt` output — blocks `/wp-admin/` + account pages + internal search, references the sitemap, full `Disallow: /` when indexing is off |
| `pwa-manifest.php` | *(Module 13C)* Dynamic `/manifest.json` (icons sourced from the existing Site Icon via `get_site_icon_url()`) + `theme-color`/`apple-mobile-web-app-*` head tags; PWA foundation only, no service worker |
| `auth-handlers.php` | *(Module 9)* Registration, login, and forgot-password form processing (all via native `wp_insert_user()` / `wp_signon()` / `get_password_reset_key()`); `eduplatform_protect_student_pages()` access control for `/dashboard/`, `/profile/`, `/saved/`, `/history/`; `eduplatform_render_auth_message()` shared status-message renderer; *(Module 10)* `eduplatform_noindex_account_pages()` — `wp_robots` filter keeping account pages out of search engine results; *(Module 13A)* password-policy + Turnstile checks added to registration/login, `resend_verification` added to the form dispatcher, login error handling distinguishes rate-limit/account-status codes from plain bad credentials |
| `user-data.php` | *(Module 9)* Bookmarks, recently-viewed, lesson-progress, and profile-update logic — all via user meta (see `DATABASE_STRUCTURE.md`'s Module 9 addendum); POST-based toggle handlers for bookmark/lesson-complete/profile-update, no JS required; *(Module 10)* profile photo upload now passes an explicit `mimes` allow-list to `wp_handle_upload()`, closing a gap where only the spoofable client-supplied MIME type was checked; *(Module 13A)* password-change now runs through the shared `eduplatform_validate_password_strength()` policy instead of a length-only check |
| `search-filters.php` | *(Module 9)* `eduplatform_searchable_post_types()` (the type list `search.php`'s filter chips render) and a `pre_get_posts` filter, strictly scoped to `is_search() && is_main_query()`, that narrows results to one type when `?type=` is present |
| `icons.php` | *(Module 12E)* Centralized inline-SVG icon registry — `eduplatform_icon( $name, $args )`. Pre-existing inline icons elsewhere in the theme are unchanged (already correct); this is the system new icons route through. |
| `media-fallbacks.php` | *(Module 12E)* Unified image fallback chain (real image → derived thumbnail → branded icon+monogram fallback → PDF/News-specific covers) and `eduplatform_get_subject_icon()`'s keyword-based Subject icon mapping. |
| `demo-importer.php` | *(Module 11)* Admin-only Demo Importer & Reset (Tools → EduPlatform Demo Importer, `manage_options` only). Idempotent create-or-update by an internal `_eduplatform_demo_key` post meta value; every generated object is tagged `_eduplatform_demo_content = 1` so Reset only ever removes what this importer created. Populates Grades, Subjects (linked via the existing `subject_related_grades` ACF field), Teachers (linked via `teacher_subjects`), YouTube-embedded Video Lessons and PDF Notes (tagged with the existing synced `grade_level`/`subject_area` terms — no new relationship system), Testimonials, News, Notices, Hero Slides, a conditional demo nav menu, and small GD-generated placeholder images. See `DEMO_IMPORTER.md` for the full breakdown. |
| `analytics-settings.php` | *(Module 13E)* Settings → EduPlatform Analytics: master switch, GA4 ID, Search Console code, internal-analytics/error/activity/popular-content/search toggles, exclude-admins privacy toggle. Loads before every other `analytics-*.php` file, which all read it via `eduplatform_analytics_option()`. |
| `analytics-events.php` | *(Module 13E)* Internal event tracker: `wp_eduplatform_analytics_events` table (self-pruning at 20,000 rows), `eduplatform_analytics_log_event()` single write path, and query helpers (`_count_since`, `_most_popular`, `_recent`, `_top_labels`) every other analytics file uses. |
| `analytics-tracking.php` | *(Module 13E)* Hooks the tracker onto existing real events (registration/verification/login success, page/content views, search, 404s) and registers the `POST /wp-json/eduplatform/v1/event` REST route for client-only events (video played, PDF downloaded, outbound click, broken image). |
| `analytics-monitoring.php` | *(Module 13E)* Mirrors failed logins, rate-limit lockouts, verification failures, and email failures into the analytics events table for the dashboard's Security/Error views — does not modify the modules it listens to. |
| `analytics-ga4.php` | *(Module 13E)* Manual GA4 `gtag.js` injection (only once a Measurement ID is set), Search Console verification meta tag, and the front-end tracker script enqueue + localized config. |
| `analytics-dashboard.php` | *(Module 13E)* Tabbed Analytics Dashboard admin screen (Overview/Content/Search/Students/Activity/Security/Email) plus a wp-admin Dashboard widget. |
| `analytics-export.php` | *(Module 13E)* CSV export (Students, Searches, PDF Downloads, Video Views, Errors) via `admin-post.php`, streamed in batches. |
| `environment.php` | *(GRAND FINAL)* Environment detection (`eduplatform_get_environment()`, `_is_production()`, `_is_local_or_staging()`), non-production admin-bar badge, documentation-only recommended-config reference — loads first in `functions.php`. |
| `monitoring.php` | *(GRAND FINAL)* Production monitoring: 404 logging via the existing `eduplatform_security_log()` sink, `GET /wp-json/eduplatform/v1/health` uptime-check REST route. |

## `/template-parts/`

| File | Responsibility |
|---|---|
| `content.php` | Generic entry card (used by index/archive/search loops) |
| `content-video_lesson.php` | *(Module 2)* Video Lesson card override — adds Grade/Subject/Teacher/Date meta and a play-button overlay on top of the same `.card` markup; *(Module 5)* additionally adds a duration badge and short description |
| `content-pdf_note.php` | *(Module 6)* PDF Note card override — Grade/Subject, live file size, page count, excerpt, "View Note" button, on top of the same `.card` markup; *(Module 12E)* added the branded PDF-cover fallback for notes with no featured image (previously rendered no media block at all) |
| `content-news.php` | *(Module 7)* News card override — date, author, Grade/Subject, excerpt, "Read More" button. Not explicitly requested by Module 7's own template-parts list, but added because every existing `get_template_part( 'content', 'news' )` call site (homepage, Grade/Subject Related News) benefits automatically; *(Module 12E)* added a branded fallback for News with no featured image (same prior gap as PDF Notes) and `.news-card__tag` styling on the Grade/Subject meta pills |
| `content-notice.php` | *(Module 7)* Notice list-item override — renders an `<li>` compatible with the existing `.notice-list` component (Module 2), adding Notice Type badge, Grade/Subject, and an expired-notice indicator |
| `content-teacher.php` | *(Module 8)* Teacher card override — Designation, Qualification, Primary Subjects, short biography (via the CPT's new `excerpt` support), "View Profile" button, matching the `.card.teacher-card` markup already established by the homepage and Subject pages |
| `content-none.php` | Empty-state partial (no results / no posts) |

## `/template-parts/homepage/` *(Module 2)*

Each file below is a self-contained homepage section: it runs its own
`WP_Query`, renders nothing (`return;`) if there's no content yet, and
is wired to the homepage by exactly one hook in `inc/homepage-sections.php`.
*(Module 13D: the matching post-ID list for each query below is now
transient-cached via `inc/query-cache.php` — same result shape, no
behavior change; see `PERFORMANCE.md` §3.)*

| File | Responsibility |
|---|---|
| `hero-slider.php` | Renders published, "Enabled" `hero_slide` posts as an accessible, autoplaying carousel (image, subtitle, CTA) |
| `grade-grid.php` | "Browse by Grade" — queries the `grade` CPT |
| `featured-subjects.php` | "Featured Subjects" — queries the `subject` CPT, reuses the grade-grid card layout |
| `latest-content.php` | "Latest Videos" + "Latest PDF Notes" rows; also defines `eduplatform_render_latest_content_row()`, reused by the Latest News hook |
| `notices-strip.php` | Compact "Notices" list (not card-based — see COMPONENT_LIBRARY.md) |
| `featured-teachers.php` | "Featured Teachers" — prefers posts with the `teacher_featured` ACF toggle, falls back to most recent |
| `platform-statistics.php` | Animated stat counters sourced from `wp_count_posts()` — never hardcoded |
| `testimonials.php` | Horizontal scroll-snap testimonial slider |
| `cta.php` | Closing call-to-action banner, driven by Customizer settings, hidden until an admin fills in a heading |

## `/template-parts/grade/` *(Module 3)*

Self-contained sections for the single Grade landing page, assembled
in order by `single-grade.php`. Each queries its own data and renders
a friendly empty-state message (never a blank/broken layout) when
there's nothing to show yet.

| File | Responsibility |
|---|---|
| `hero.php` | Grade image, title, description (breadcrumbs are NOT duplicated here — header.php already renders them) |
| `subjects.php` | Subjects related to this grade, via `eduplatform_get_subjects_for_grade()` |
| `videos.php` | Latest Videos strictly scoped to this grade (empty state if the grade isn't tagged yet) |
| `pdf-notes.php` | Latest PDF Notes strictly scoped to this grade |
| `news.php` | Latest News, filtered by grade if tagged, else falls back to site-wide latest |
| `notices.php` | Latest Notices, filtered by grade if tagged, else falls back to site-wide latest — uses the list layout (not cards), matching the homepage notices strip |
| `sidebar.php` | Recent Videos, Popular Subjects, Recent PDF Notes, Recent News, and a search widget — all scoped to the current grade |

## `/template-parts/subject/` *(Module 4)*

Self-contained sections for the single Subject landing page, assembled
in order by `single-subject.php`. Follows the exact same pattern as
`/template-parts/grade/` (Module 3): each section queries its own
data and renders a friendly empty-state message when there's nothing
to show yet.

| File | Responsibility |
|---|---|
| `hero.php` | Subject image, associated grade(s), title, description (breadcrumbs not duplicated here either) |
| `videos.php` | Video Lessons strictly scoped to this subject, via `eduplatform_render_taxonomy_content_row()` |
| `pdf-notes.php` | PDF Notes strictly scoped to this subject |
| `news.php` | Related News, filtered by subject if tagged, else falls back to site-wide latest |
| `notices.php` | Related Notices, filtered by subject if tagged, else falls back to site-wide latest — list layout, not cards |
| `teachers.php` | Related Teachers, via `eduplatform_get_teachers_for_subject()` — reuses the homepage's `.card.teacher-card` markup |
| `sidebar.php` | Recent Videos, Recent PDF Notes, Other Subjects in the same Grade, Recent News, search widget — reuses `eduplatform_sidebar_title_list()` from `template-parts/grade/sidebar.php` |

## `/template-parts/video/` *(Module 5)*

Self-contained sections for the single Video Lesson page, assembled
in order by `single-video_lesson.php`.

| File | Responsibility |
|---|---|
| `hero.php` | Embedded player (via `eduplatform_get_video_embed_html()`), title, Grade/Subject/Teacher/Duration/Date meta, description |
| `resources.php` | Downloadable resource link (renders nothing if `video_resource` isn't set) |
| `related.php` | "Related Lessons" card grid — takes a pre-computed video list via `$args['videos']`, no query of its own |
| `prev-next.php` | Previous/Next lesson navigation via core's `get_previous_post()`/`get_next_post()` |
| `share-buttons.php` | Facebook/X/WhatsApp share links + a progressively-enhanced "Copy Link" button |
| `sidebar.php` | Related Videos (reuses the same `$args['videos']` as `related.php`), Latest Videos, Downloadable Resources, Teacher Card |

## `/template-parts/pdf-notes/` *(Module 6)*

Self-contained sections for the single PDF Note page, assembled in
order by `single-pdf_note.php`.

| File | Responsibility |
|---|---|
| `hero.php` | Featured image, title, Grade/Subject/Teacher/Date meta, excerpt — reuses the `.subject-hero` classes (Module 4) outright |
| `content.php` | Embedded `<iframe>` PDF preview with a real (non-JS-detected) fallback message + link for browsers that can't render it inline |
| `download.php` | Large download button, live file size, page count, download count (shown only once the prepared-but-unwired counter architecture actually has a nonzero value) |
| `related-videos.php` | Videos from the same Subject, via `eduplatform_render_taxonomy_content_row()` |
| `related-notes.php` | Other PDF Notes from the same Subject, excluding the current note (uses the new `$exclude_id` parameter) |
| `sidebar.php` | Recent PDF Notes, Recent Videos, Related Subjects (via `eduplatform_get_subject_post_by_term_id()`), Latest News, search widget |

## `/template-parts/news/` *(Module 7)*

| File | Responsibility |
|---|---|
| `hero.php` | Featured image, title, date/author/Grade/Subject meta — reuses `.subject-hero` (Module 4) outright |
| `content.php` | Full article content |
| `related-news.php` | News sharing the same Grade OR Subject (a genuinely new OR-relation `tax_query` — no existing helper covers filtering by two taxonomies at once) |
| `sidebar.php` | Latest News, Latest Notices, Search, Popular Subjects |

## `/template-parts/notices/` *(Module 7)*

| File | Responsibility |
|---|---|
| `content.php` | Title, metadata (Notice Type, date, Grade, Subject, expiry), and full content — notice has no featured image, so this replaces the hero.php pattern every other CPT uses |
| `attachments.php` | Notice attachment download link (renders nothing if `notice_attachment` isn't set) |
| `sidebar.php` | Recent Notices, Recent News, Search |

## `/template-parts/teacher/` *(Module 8)*

| File | Responsibility |
|---|---|
| `hero.php` | Photo, name, Designation, Qualification, Experience, Email/Phone (optional), social links (optional) — reuses `.subject-hero` (Module 4) outright |
| `profile.php` | Full biography (main editor content); renders nothing if empty |
| `subjects.php` | Subjects Taught — reads the existing `teacher_subjects` field directly, no query needed |
| `videos.php` | Latest Video Lessons via `eduplatform_get_videos_for_teacher()` (Module 5, unused until this module) |
| `pdf-notes.php` | Latest PDF Notes via `eduplatform_get_pdf_notes_for_teacher()` (new, Module 8) |
| `sidebar.php` | Recent Teachers, Recent Videos, Recent PDF Notes, search widget |

## `/assets/css/`

| File | Responsibility |
|---|---|
| `design-tokens.css` | Every color, font, spacing, radius, shadow, breakpoint, z-index value as a CSS custom property |
| `base.css` | Element defaults, typography rendering, skip link, screen-reader-text utility |
| `layout.css` | Container, 12-col grid, responsive breakpoints, flex utilities |
| `components.css` | Buttons, forms, cards, tables, alerts, nav, footer, breadcrumbs, icons |
| `editor-style.css` | Gutenberg editor preview styles (imports design tokens) |
| `media-system.css` | *(Module 12E)* Visual identity/media system — icon-size utilities, fallback icon badge, PDF cover, hero fallback, news tag pill, empty-state icon slot, teacher-card portrait ratio |

## `/assets/js/`

| File | Responsibility |
|---|---|
| `main.js` | Mobile nav toggle, header search reveal, dropdown keyboard support — vanilla JS, no dependencies |
| `analytics.js` | *(Module 13E)* Client-side tracker: video-played (mirrors the video-facade click), PDF-downloaded, outbound-link clicks, generic broken-`<img>` safety net. Sends a beacon to `/wp-json/eduplatform/v1/event` and, when GA4 is configured, mirrors the same events via `gtag()`. Only enqueued when Settings → EduPlatform Analytics has the master switch and internal analytics both on. |

## `/languages/`

Empty in Module 1 — `.pot`/`.mo` files are generated once real UI
strings stabilize past this foundational module.

## `/template-parts/account/` *(Module 9)*

Form partials and page bodies for the student account system, each
included by its matching `page-*.php` root template.

| File | Responsibility |
|---|---|
| `register.php` | Registration form (honeypot spam field, full name/username/email/password/confirm) |
| `login.php` | Login form (identifier + password + remember me), preserves `redirect_to` |
| `forgot-password.php` | Password-reset request form |
| `dashboard.php` | Welcome, quick stats, progress bar, Continue Learning, Saved Resources, Recent Activity, profile/logout shortcuts |
| `profile.php` | Profile edit form (photo, name, email, bio, phone, school/class) + separate password-change form |
| `saved.php` | Full bookmarked-resources grid |
| `history.php` | Full recently-viewed list |
| `bookmark-button.php` | Reusable Save/Remove toggle, used on both `single-video_lesson.php` and `single-pdf_note.php` |
| `lesson-complete-button.php` | Reusable Mark Completed toggle, used on `single-video_lesson.php` |
| `verify-email.php` | *(Module 13A)* Verify-email page body — processes a `?uid=&token=` link, or shows a resend-verification form when there isn't one |

## Root documentation (outside the theme, project-level)

| File | Responsibility |
|---|---|
| `PROJECT_CONTEXT.md` | Background, working agreements, environment, module history, key architectural decisions |
| `EDU_PLATFORM_MANIFEST.md` | Product vision, full content-type scope, design philosophy, non-goals |
| `DATABASE_STRUCTURE.md` | CPT/taxonomy list + relationship diagram + rationale |
| `COMPONENT_LIBRARY.md` | Every UI component, its markup shape, and its CSS classes |
| `FILE_INDEX.md` | This file |
| `CHANGELOG.md` | Module-by-module change history |
| `TODO.md` | What's next |
| `SECURITY.md` | *(Module 13A)* Authentication/security hardening reference: settings, email verification, rate limiting, Turnstile, headers, password policy, known limitations |
| `EMAIL_SYSTEM.md` | *(Module 13B)* SMTP setup, supported providers, settings reference, notification list, log/troubleshooting |
| `SEO.md` | *(Module 13C)* Settings reference, metadata/schema/sitemap/robots/manifest documentation, regression checklist, known limitations |
| `PERFORMANCE.md` | *(Module 13D)* Audit findings, transient query-cache design, Core Web Vitals changes (with what's NOT verified), regression checklist, known limitations |
| `ANALYTICS.md` | *(Module 13E)* Settings reference, GA4/Search Console setup, internal event-tracker architecture, monitoring, dashboard, export, privacy, regression checklist |
