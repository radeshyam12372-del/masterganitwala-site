# PROJECT CONTEXT

**Client:** Radheshyam Yadav
**Project type:** Production WordPress educational platform (custom theme)
**Status:** GRAND FINAL module complete — Production Deployment, Launch,
Backup, Cloudflare, Documentation & Release 1.0 (v3.5.0). Version 3 is
closed.
**Last updated:** GRAND FINAL module

## 1. Background

This project builds a real, production-use educational website. It is
functionally inspired by https://rakeshghimire.com.np/ (a Nepali
teacher's content site covering curriculum materials, question papers,
simulation files, videos, and downloads) but is being rebuilt from
scratch with:

- A significantly better UI/UX
- A modern, modular WordPress architecture
- A clean, maintainable codebase (no page-builder lock-in, no bloated
  plugin stack)
- A minimal design philosophy inspired by Udemy (whitespace-first,
  no gradients/glassmorphism/neumorphism, strong typography)

## 2. Non-negotiable working agreements

- This is **not** a demo, prototype, or proof of concept. Every module
  ships production-quality, reviewed code.
- Completed modules are final. Future modules **extend**, they never
  rewrite or replace, unless a module is explicitly reopened by name.
- Every admin-manageable content type (hero banners, grades, subjects,
  videos, PDF notes, assignments, question banks, notices, news,
  teachers, testimonials, events, downloads) must eventually be fully
  editable from wp-admin without touching code.
- Documentation (this file + the other 6 root docs) is updated at the
  end of every module — not retroactively, not skipped.

## 3. Environment & dependencies

| Requirement | Value |
|---|---|
| WordPress | 6.4+ |
| PHP | 8.0+ |
| Required plugin | Advanced Custom Fields — **Free version is sufficient for the entire theme**, confirmed through Module 11. Every field group ever built (image, text, url, true/false, color picker, relationship, post object, number, date picker, date/time picker, select, file) uses only field types included in ACF Free. Hero slides and question banks — the two content types originally expected to need a repeater — both ended up using plain single fields instead, so the PRO-only repeater/flexible-content/gallery/clone/options-page fields were never actually needed. (Module 1/2's changelog entries still describe the original PRO assumption as history; it didn't hold once those modules were actually built — see the Module 11 ACF Free compatibility revision in `CHANGELOG.md`.) |
| Page cache | Not yet decided — theme is built cache-agnostic (see `inc/performance.php` notes) |
| CDN | Not yet decided — all asset URLs use `get_template_directory_uri()` so a CDN/reverse-proxy rewrite works transparently |

### Deploy checklist (grows each module)
- [ ] Purge page cache after every deploy (cache-busting relies on
      `filemtime()`, not a manually bumped version string)
- [ ] Confirm `DISALLOW_FILE_EDIT` is also set at the `wp-config.php`
      level in production (theme sets it defensively, but config-level
      is the authoritative source)
- [ ] Confirm ACF (**Free** — no PRO required, see `README.md`) is
      installed and active before activating Module 2+
- [ ] Module 9: create 7 WordPress Pages with these exact slugs —
      `register`, `login`, `forgot-password`, `dashboard`, `profile`,
      `saved`, `history` — content can be left blank; each
      `page-{slug}.php` template renders automatically once the
      matching Page exists
- [ ] Module 13A: create an 8th WordPress Page, slug `verify-email`
      (content can be left blank) — see `SECURITY.md` §2
- [ ] Module 13B: visit Settings -> EduPlatform Email and configure
      SMTP (recommended for production — PHP `mail()` is often
      unreliable/flagged-as-spam on shared hosting), From/Reply-To
      address, and admin notification recipient; send a Test Email to
      confirm delivery before going live — see `EMAIL_SYSTEM.md`
- [ ] Module 13A: confirm `wp_mail()` actually delivers on the
      production host — email verification is required by default, so
      broken mail delivery blocks every new signup (see `SECURITY.md` §10)
- [ ] Module 13C: run through `SEO.md`'s Regression Checklist on a live
      URL (Search Console, Rich Results Test, Sharing Debugger, a real
      PWA install test) — none of that was possible without a deployed
      site

## 4. Module history (summary — see CHANGELOG.md for full detail)

- **Module 1** — Theme foundation: base template files, design system,
  responsive framework, WordPress configuration, CMS architecture
  (CPTs + taxonomies + ACF planning), performance/accessibility/SEO
  foundations. No front-end page content built yet.
- **Module 2** — Complete, fully dynamic homepage: hero slider, grade
  grid, featured subjects, latest videos/notes, notices, latest news,
  featured teachers, platform statistics, testimonial slider, CTA.
  Every section is admin-manageable and renders nothing (not empty
  chrome) when there's no content yet. See `CHANGELOG.md` for the
  full file-by-file detail.
- **Module 3** — Grade browsing experience: `archive-grade.php` (full
  grade listing with subject counts) and `single-grade.php` (hero,
  related subjects, grade-scoped videos/notes/news/notices, sidebar,
  reused CTA). Widened the `grade_level` taxonomy to also apply to
  `notice`/`news` so those two sections can optionally filter by
  grade. Added reverse Grade→Subject query helpers since the
  Subject→Grade relationship was, until now, a one-way ACF field.
- **Module 4** — Subject browsing experience: `archive-subject.php`
  and `single-subject.php`, mirroring Module 3's pattern exactly
  (hero, subject-scoped videos/notes, optionally-filtered news/
  notices, related teachers, sidebar, reused CTA). Generalized the
  Module 3 taxonomy-sync and content-row-renderer helpers into shared
  implementations (existing Module 3 function names/behavior
  unchanged) rather than duplicating them for Subject. Widened
  `subject_area` to also apply to `notice`. Added a reverse
  Subject→Teacher lookup over the Module 2 `teacher_subjects` field.
- **Module 5** — Video Library System: `archive-video_lesson.php`
  (search + Grade/Subject/Teacher filters + sort + pagination, its own
  `WP_Query` rather than the main query) and `single-video_lesson.php`
  (provider-agnostic embedded player, share buttons, downloadable
  resource, prev/next nav, related lessons, sidebar, reused CTA).
  Completed `group_video_meta` (video source/URL/file, duration,
  resource, Featured toggle). Added Schema.org VideoObject + Open
  Graph output for video pages (skipped if a known SEO plugin is
  active). Publishing, homepage, Grade, and Subject integration all
  work automatically — no new sync code was needed for those, since
  Modules 2–4 already query `video_lesson` by taxonomy/date.
- **Module 6** — PDF Notes System: `archive-pdf_note.php` (search +
  Grade/Subject filters + pagination, reusing Module 5's filter-bar
  component outright) and `single-pdf_note.php` (hero, embedded PDF
  preview with a real HTML fallback, download section with live file
  size, related videos/notes strictly scoped to the current subject,
  sidebar, reused CTA). Completed `group_pdf_note_meta`. Extended
  `eduplatform_render_taxonomy_content_row()` with one optional,
  backward-compatible parameter rather than duplicating it a third
  time. Prepared (but did not wire up) a PDF download-count
  architecture per the module's own scope note.
- **Module 7** — News & Notices System: `archive-news.php` /
  `single-news.php` and `archive-notice.php` / `single-notice.php`,
  both reusing the Module 5/6 filter-bar component. Added
  `content-news.php` and `content-notice.php` card overrides —
  neither was named in the module's own template-parts list, but both
  were added anyway since they automatically upgrade every existing
  homepage/Grade/Subject call site that already renders News/Notices,
  with zero edits to those pre-existing files. Notice Type reuses the
  existing `event_category` taxonomy rather than a new one. Related
  News/Notices use a new OR-across-taxonomies query (Grade OR Subject
  OR, for notices, Notice Type) since the existing single-taxonomy
  helper doesn't fit that shape.
- **Module 8** — Teacher System: `archive-teacher.php` /
  `single-teacher.php` (hero with contact/social links, biography,
  Subjects Taught, Grades derived transitively through Subjects,
  Latest Videos/PDF Notes reusing Modules 5/6's per-teacher lookups,
  optional Latest News, sidebar, reused CTA). Completed
  `group_teacher_meta`. Added `'excerpt'` support to the Teacher CPT —
  a small, necessary registration fix that also retroactively
  activated dormant `has_excerpt()` calls already sitting in Module
  2's homepage and Module 4's Subject page. Added
  `eduplatform_get_pdf_notes_for_teacher()` (mirrors Module 5's video
  equivalent exactly) and `eduplatform_get_grades_for_teacher()`
  (walks the existing Teacher→Subject and Subject→Grade relationships
  instead of adding a third, redundant one).
- **Module 9** — Student Account System: the user-experience
  foundation (registration, login, logout, forgot password, dashboard,
  profile editing, bookmarks, recently-viewed history, lesson
  progress, global search with type filtering) — explicitly **not**
  payments/e-commerce/subscriptions/courses, per the module's own
  scope limits. Added a native `eduplatform_student` role, seven
  `page-*.php` templates driven by WordPress Pages with matching
  slugs (`register`/`login`/`forgot-password`/`dashboard`/`profile`/
  `saved`/`history`), and `template-parts/account/`. All student data
  is WordPress user meta (no custom table — see
  `DATABASE_STRUCTURE.md`'s Module 9 addendum for why). Extended
  `single-video_lesson.php`/`single-pdf_note.php` with bookmark/
  completion buttons and `search.php` with type filter chips — both
  changes were explicitly required by this module's own spec, so they
  don't conflict with "don't modify Modules 1–8" instructions from
  earlier sessions. Note: `group_question_bank_meta`/`group_event_meta`
  were completed in this same session immediately before Module 9's
  real spec arrived — see the note at the top of the Module 9
  `CHANGELOG.md` entry; that work is unrelated to Module 9's actual scope.
- **Module 10** — Full codebase audit and hardening pass (security,
  performance, SEO, accessibility, QA) — no new user-facing features,
  no demo content, no rewrite. Found and fixed two genuine bugs (a
  `notice_expiry_date` display bug, a profile-photo-upload MIME
  validation gap), closed two N+1 query patterns with `wp_cache`-based
  caching, added `noindex` for account pages, and verified (not just
  assumed) several things clean: no dead code, no
  `wp_reset_postdata()` gaps, no cross-student data leakage, no
  deprecated functions. Full findings — including what was checked and
  came back clean — are in `DATABASE_STRUCTURE.md`'s Module 10
  addendum and `CHANGELOG.md`'s Module 10 entry.

- **Module 11** — Demo Importer & Sample Content
  (`inc/demo-importer.php`, Tools → EduPlatform Demo Importer,
  admin-only). Idempotent (re-running never duplicates; matched by an
  internal `_eduplatform_demo_key` post meta value) and reset-safe
  (Reset Demo Content only ever deletes objects carrying the
  `_eduplatform_demo_content` marker — real content, including a real
  post that happens to share a demo item's exact title, is untouched,
  since the lookup is by demo key, never by title). Populates Grades,
  Subjects, Video Lessons (real YouTube URLs from a small hand-verified
  pool — no fake IDs, no uploaded video files), PDF Notes (no binary
  files — templates already null-check the file field gracefully),
  Teachers, Testimonials, News, Notices, Hero Slides, a conditional
  demo nav menu, and small GD-generated placeholder images. No CPT,
  taxonomy, ACF field, or existing template was touched — every
  relationship (Grade↔Subject, Subject↔Teacher, Video/PDF→Grade/Subject)
  is wired using the exact same fields/taxonomy-sync helpers Modules
  1–10 already built. Full write-up, including known limitations (no
  Nepali demo video source), in `DEMO_IMPORTER.md`.

- **Module 11.1** — ACF Free Compatibility Correction. Audited every
  ACF field group and every `update_field()` call in the Demo
  Importer against ACF's published free-vs-PRO field list. Found zero
  PRO-only field types or APIs in use anywhere in the theme; corrected
  a stale planning-era comment in `inc/acf-fields.php` that incorrectly
  claimed PRO was required. No code logic changed.

- **Module 12A** — Frontend Design System & UI Foundation. Frontend-
  only; audited the existing token-driven CSS system (already built
  incrementally across Modules 1–10) and extended it to close the
  specific gaps this module's spec called out: Outline/Ghost button
  variants and `:active` states, themed checkboxes/radios and a
  `.form-success` class, a reusable `.loading-state`/`.spinner` and an
  `.empty-state--error` modifier, standalone `.aspect-video`/
  `.aspect-square`/`.img-cover` image utilities, and one global
  `prefers-reduced-motion` rule covering every current and future
  animation. Touched only `base.css`/`components.css`/`layout.css` —
  zero PHP or JS files changed, zero CPTs/taxonomies/ACF fields
  touched. No page was redesigned (that's deferred to future frontend
  modules) and no new demo content was added (still the Module 11
  Demo Importer's job). Full rationale in `CHANGELOG.md`'s Module 12A
  entry and `COMPONENT_LIBRARY.md`.

- **Module 12B** — Homepage Frontend Redesign. Audited every homepage
  section's data source/template/query before touching anything;
  closed presentation gaps against this module's spec (CTA rows and
  image fallbacks on every card, a related-grade badge on Featured
  Subjects, richer Featured Teachers, notices reusing Module 7's list
  item, a heading on Platform Statistics, an always-visible PDF card
  action, a derived-from-YouTube video thumbnail requiring no new
  field). Verifying at mobile/tablet width surfaced and fixed two real
  sitewide bugs: `.col-*` grid utilities had no rule below 1024px
  (affected every card grid *and* every single-post-type page's
  two-column layout, not just the homepage), and the video play-icon
  overlay had no positioned ancestor. Zero CPTs/taxonomies/ACF
  fields/queries changed — every section is still fully dynamic. Full
  breakdown in `CHANGELOG.md`'s Module 12B entry.

- **Module 12C** — Content & Archive Frontend. Audited every
  archive/detail template's URL→template→query→field→relationship
  chain before touching anything; found the existing Module 1–11
  implementation already extremely thorough (most archives already had
  search/filter/sort/pagination, most detail pages already had hero +
  related-content + sidebar sections matching this module's own
  suggested layouts). Fixed two real bugs the audit surfaced: Grade
  and Subject posts had no card partial at all (both are searchable,
  so they rendered as a blank gap in search results), and the sitewide
  "nothing found" empty state had zero CSS. Closed one gap against
  this module's own spec (added "Related PDF Notes" to the single
  Video Lesson page). Consolidated a teacher card that had drifted
  into two slightly different versions back into one, and extended
  the monogram image fallback to every remaining card type. Zero
  CPTs/taxonomies/ACF fields/queries changed; no access-control system
  exists anywhere in the project to preserve or bypass (confirmed by
  audit — all content is public by design). Full breakdown in
  `CHANGELOG.md`'s Module 12C entry.

- **Module 12D** — Student Experience Frontend. Redesigned every
  student-facing authenticated page's presentation layer only: login/
  register got a split brand+form layout, a password visibility
  toggle, a frontend-only password-strength meter and confirm-password
  match hint, and a client-side terms checkbox (not read by the
  handler, nothing new stored). The dashboard gained a richer welcome
  card ("Member since" from WordPress core's own `user_registered`),
  a Quick Actions row, and card-style empty states. Profile was split
  into three labeled sections (Account Information, Change Password,
  Activity Summary) — no new profile-photo backend field; the existing
  Gravatar/initials fallback is reused as-is. Saved Resources got
  Videos/PDFs tabs (both panels render in full server-side; JS only
  toggles which is shown) and a per-card "Remove" button that posts to
  the exact same `eduplatform_toggle_bookmark()` action the single-
  page bookmark button already used. History was grouped into "Most
  Recently Viewed" / "Earlier" — literal Today/This-Week buckets
  weren't possible since `eduplatform_get_recently_viewed()` stores an
  ordered ID list with no per-view timestamp, and adding one was out
  of scope (no schema change). All submit buttons gained a brief
  in-flight loading state. Zero CPTs/taxonomies/ACF fields/auth logic/
  schema changed — see `CHANGELOG.md`'s Module 12D entry for the full
  breakdown and verification.

- **Module 12E** — Visual Identity & Media System. A sitewide,
  audit-first pass building strictly on Modules 12A–12D: a centralized
  inline-SVG icon system (`inc/icons.php`), a unified image-fallback
  chain and keyword-based Subject icon mapping (`inc/media-fallbacks.php`,
  `assets/css/media-system.css`), and closing two real gaps the audit
  found (PDF Note and News cards previously rendered no media block at
  all without a featured image — every other card type already had a
  fallback). Every Grade/Subject/Teacher/PDF Note/News hero section
  also gained a fallback for the same reason. Zero CPTs, taxonomies,
  ACF fields, relationships, queries, or auth/access-control logic
  were touched — confirmed by diffing every `inc/` file against the
  Module 12D baseline. Full breakdown, what was deliberately deferred
  (real PDF thumbnails, rewriting already-working inline icons), and
  the verification actually possible without a WordPress/PHP runtime
  in this environment are in `CHANGELOG.md`'s Module 12E entry.

- **Module 12F** — Final UX, Performance, Accessibility & QA. The
  final module of Version 2.x. An audit-first pass (every template,
  every `inc/` file, `assets/css/*`, `assets/js/main.js` read against
  the Module 12E baseline before anything changed) found that Modules
  12A–12E had already built most of this module's brief in advance —
  reduced-motion support, a global focus-visible rule, accessible
  tabs/mobile-nav, an icon system defaulting to `aria-hidden`, image
  fallbacks, lazy loading, and a 320–1440px responsive grid all
  already existed. Two real gaps were found and fixed: footer social
  links announced each network name twice to screen readers (a
  duplicated visible/hidden label with no icon), and form fields had
  no `:disabled`/`[readonly]` styling. Added a skeleton/shimmer loading
  system (`assets/css/skeleton.css`) — live on every existing image
  placeholder, plus a documented, not-yet-wired utility set for a
  future AJAX-driven module — a back-to-top button, a dismiss button
  for `.alert` messages, and small hover/underline micro-interactions.
  One presentation-only wrapper change to `inc/auth-handlers.php`'s
  status-message markup (its actual auth logic, GET-param handling,
  and message strings are untouched); every other CPT/taxonomy/ACF/
  query/auth/permission file is byte-for-byte unchanged from Module
  12E. No WordPress/MySQL runtime or PHP CLI was available in this
  environment (network access is restricted to a package-registry
  allowlist), so this module's changes were verified by direct
  read/diff rather than execution — see `CHANGELOG.md`'s Module 12F
  entry for exactly what that covered and what still needs a manual
  staging-site pass.

- **Module 13A — Security & Authentication Hardening (v3.0.0).**
  Email verification (pending/active status, one-time hashed tokens),
  login rate limiting, optional Cloudflare Turnstile, a stronger
  password policy, security response headers, and a centralized
  Settings -> EduPlatform Security page. See `SECURITY.md` and
  `CHANGELOG.md`'s Module 13A entry.

- **Module 13B — SMTP, Email System & Notification Infrastructure
  (v3.1.0).** SMTP delivery via `phpmailer_init` with graceful fallback
  to PHP `mail()`, a welcome email, a password-changed confirmation
  email, five toggleable admin notifications, a resend cooldown, an
  email log, and a Send Test Email tool. No CPT/taxonomy/ACF/auth logic
  touched. See `EMAIL_SYSTEM.md` and `CHANGELOG.md`'s Module 13B entry.

- **Module 13C — SEO, Discoverability & PWA Foundation (v3.2.0).**
  Centralized meta title/description/canonical/robots system, Open
  Graph + Twitter Cards, sitewide JSON-LD (Organization, WebSite,
  BreadcrumbList, Course, Article, Person, CreativeWork — deliberately
  *not* duplicating Module 5's existing VideoObject/OG on Video Lesson
  pages), a dynamic paginated XML sitemap, a dynamic `robots.txt`, and
  a `manifest.json` PWA foundation (no service worker/offline caching).
  No SEO or PWA plugin installed; no CPT/taxonomy/ACF/auth logic
  touched. A PHP CLI was available this session, so — unlike every
  prior module — the new code was actually exercised against a
  WordPress-function stub harness, not just read/diffed; still no live
  WordPress/MySQL/Search-Console verification. See `SEO.md` and
  `CHANGELOG.md`'s Module 13C entry.

- **Module 13D — Production Performance Engine (v3.3.0).** A
  transient-based cache for the 8 previously-uncached homepage list
  queries plus the stats bar (post-ID lists only, invalidated by a
  narrow per-post-type generation counter — never a broad flush), a
  hero-image `<link rel=preload>`, a click-to-load facade for YouTube/
  Vimeo embeds on Video Lesson pages, async image decoding, and
  targeted (not sitewide) resource hints. No CPT/taxonomy/ACF/auth/SEO
  logic touched; no caching/optimization plugin installed. No browser
  was available this session, so no Lighthouse/PageSpeed numbers are
  reported anywhere — every change is documented as a specific
  mechanism instead of a claimed score. See `PERFORMANCE.md` and
  `CHANGELOG.md`'s Module 13D entry.

- **Module 13E — Analytics, Monitoring & Admin Insights (v3.4.0).** A
  first-party internal event tracker (one self-pruning table), manual
  GA4 `gtag.js` injection and Search Console verification (both
  configuration-gated, no plugin), a tabbed Analytics Dashboard
  (Overview/Content/Search/Students/Activity/Security/Email) plus a
  wp-admin widget, CSV export, and monitoring mirrors for failed
  logins, lockouts, verification failures, 404s, and email failures —
  every monitoring hook attaches to an action a prior module already
  fires, none of them rewritten. Also wired the Module 6 PDF
  download-count architecture that had sat prepared-but-unused since
  then, via a click beacon rather than a redirect endpoint. GA4 and
  Search Console are **not verified** against a real property — no
  Measurement ID/verification code was available to test with this
  session. See `ANALYTICS.md` and `CHANGELOG.md`'s Module 13E entry.

## 5. Next module

No module is currently in progress. `TODO.md`'s "Later, not yet
scheduled" section lists the remaining candidates for a future
planning pass: Question Bank and Event front-end templates (ACF
already done), per-view history timestamps if literal Today/This-Week
grouping is ever wanted, real PDF first-page thumbnail generation,
wiring the Module 12F skeleton-loading utility into an actual AJAX
interaction if one is ever added, an admin-side way to set the new
`suspended`/`rejected` account statuses, a `<link rel="mask-icon">`
Safari pinned-tab tag once a real SVG asset exists (Module 13C
captured the color setting for this), course-access control atop the
Module 9 foundation if the client wants paid/gated content, a real
Lighthouse/PageSpeed pass on a staging site to measure what Module 13D
changed (`PERFORMANCE.md` §7), and connecting a real GA4
property/Search Console site to verify Module 13E's integration
end-to-end (`ANALYTICS.md` §9).

## 6. Key architectural decisions and why

- **No page builder.** Content is modeled as CPTs + ACF fields, and
  rendered through theme templates. This keeps output HTML clean,
  fast, and fully under version control — the alternative (Elementor/
  Divi-style builders) generates bloated markup and stores layout data
  in post content, which fights the "clean codebase, easy long-term
  maintenance" requirement directly.
- **Vanilla JS, no jQuery dependency for new code.** WordPress core
  still ships jQuery for backward compatibility, but no new theme code
  requires it. Keeps the JS bundle small and modern.
- **CSS custom properties as the single source of design truth.**
  Every color, spacing, radius, and shadow value is a token in
  `assets/css/design-tokens.css`. A future rebrand or dark-mode pass
  touches one file, not every component.
- **Modular `inc/` includes instead of a monolithic `functions.php`.**
  Each concern (CPTs, taxonomies, security, performance, customizer)
  lives in its own file so future modules can extend one file at a
  time with minimal diff noise and no merge conflicts across concerns.
