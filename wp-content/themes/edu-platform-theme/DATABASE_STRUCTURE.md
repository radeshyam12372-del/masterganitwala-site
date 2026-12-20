# DATABASE STRUCTURE

All content types are standard WordPress posts (`wp_posts`) differentiated
by `post_type`, related to each other through taxonomies (`wp_terms` /
`wp_term_relationships`) rather than direct foreign keys, which keeps
everything native to WordPress core (no custom tables in Module 1).

## Custom Post Types

| post_type | Public | Has archive | Slug | Registered in |
|---|---|---|---|---|
| `grade` | yes | yes | `/grades/` | `inc/custom-post-types.php` |
| `subject` | yes | yes | `/subjects/` | same |
| `video_lesson` | yes | yes | `/videos/` | same |
| `pdf_note` | yes | yes | `/notes/` | same |
| `assignment` | yes | yes | `/assignments/` | same |
| `question_bank` | yes | yes | `/question-banks/` | same |
| `notice` | yes | yes | `/notices/` | same |
| `news` | yes | yes | `/news/` | same |
| `teacher` | yes | yes | `/teachers/` | same |
| `testimonial` | yes | no (used in queries/shortcodes only) | `/testimonials/` | same |
| `event` | yes | yes | `/events/` | same |
| `download` | yes | yes | `/downloads/` | same |
| `hero_slide` | no (admin-only) | no | — | same |

## Custom Taxonomies

| taxonomy | Hierarchical | Applies to | Purpose |
|---|---|---|---|
| `grade_level` | yes | video_lesson, pdf_note, assignment, question_bank, subject, **notice, news** *(widened in Module 3)* | Tags content with the grade(s) it belongs to |
| `subject_area` | yes | video_lesson, pdf_note, assignment, question_bank, news, **notice** *(widened in Module 4)* | Tags content with its subject |
| `content_topic` | no (free tag) | video_lesson, pdf_note, assignment, question_bank, news | Cross-cutting topic tagging (e.g. "Irrational Numbers") for search/filter |
| `resource_type` | yes | pdf_note, download | Distinguishes Curriculum / Textbook / Teacher's Guide / Specification Grid, etc. |
| `event_category` | yes | event, notice, news | Distinguishes Notice / News / Training / Exam etc. |

## Relationship diagram (conceptual)

```
Grade (CPT, standalone entity)
  └── grade_level (taxonomy term, same name/slug as the Grade it represents)
        ├── tags → Subject (CPT)
        ├── tags → Video Lesson (CPT)
        ├── tags → PDF Note (CPT)
        ├── tags → Assignment (CPT)
        └── tags → Question Bank (CPT)

Subject (CPT)
  └── subject_area (taxonomy term, same name/slug as the Subject it represents)
        ├── tags → Video Lesson (CPT)
        ├── tags → PDF Note (CPT)
        ├── tags → Assignment (CPT)
        ├── tags → Question Bank (CPT)
        └── tags → News (CPT)

content_topic (free taxonomy) — applied independently across all
learning-content CPTs for fine-grained search (e.g. filter "Class 9 +
Optional Math + Trigonometry" without needing a new CPT per topic).

resource_type — applied to pdf_note and download to distinguish
document category (Curriculum / Textbook / Teacher's Guide / etc.)

event_category — applied to event, notice, and news to distinguish
announcement type.

Hero Slide (CPT, admin-only, no taxonomy) — standalone, ordered by
menu_order (page-attributes support), consumed only by the homepage
hero section in a future module.

Teacher / Testimonial (CPTs, no taxonomy) — standalone entities. The
Teacher→Subject relationship (e.g. "this teacher teaches Math") was
implemented in Module 2 as the `teacher_subjects` ACF relationship
field (group_teacher_meta), exactly the many-to-many-friendly ACF
field predicted here rather than a taxonomy. Module 4 added the
reverse lookup, `eduplatform_get_teachers_for_subject()`
(`inc/template-tags.php`), using the same LIKE-on-serialized-meta
technique as the Grade↔Subject helpers below.
```

## Why taxonomies instead of a Grade↔Subject direct post relationship

A `grade_level` **taxonomy** term is created per grade (mirroring each
`grade` CPT entry) rather than storing a `post_parent` or ACF post-object
field on every content item. This lets a single Video Lesson or PDF
Note be tagged with **multiple** grades at once (common for shared
resources, e.g. a Class 9–10 combined worksheet) without restructuring
the schema — a plain parent/child relationship cannot express that
cleanly.

The trade-off (documented here so future modules don't "fix" it by
accident): the `grade` CPT entry and the matching `grade_level` term
are two separate objects kept in sync by `inc/taxonomy-sync.php`
**(implemented in Module 2)** — on publish/rename of a `grade` post,
a matching `grade_level` term is created or renamed automatically,
and the link is stored in post meta (`_eduplatform_grade_term_id`) so
lookups don't rely on fragile name-matching. Terms are never deleted
automatically when a grade post is trashed, so existing tagged content
doesn't silently lose its taxonomy assignment.

## Module 3 addendum: Grade <-> Subject reverse-lookup helpers

`subject_related_grades` (an ACF relationship field on `subject`,
listed below) is a forward reference only — a Subject knows its
Grades, but a Grade has no native way to list its Subjects. Rather
than add a second, redundant field on the `grade` CPT that editors
would have to keep in sync by hand, Module 3 adds two reverse-lookup
helpers in `inc/template-tags.php`:

- `eduplatform_get_subjects_for_grade( $grade_id, $posts_per_page = -1 )`
  — returns a `WP_Query` of subjects related to a grade
- `eduplatform_count_subjects_for_grade( $grade_id )` — a cheap
  `fields => 'ids'` count of the same

Both query via a `LIKE` match on the serialized `subject_related_grades`
meta value — the standard technique for reverse-querying an ACF
relationship field, since ACF does not expose a dedicated meta key
per related post. This is a known, documented trade-off (not an
indexed join) — acceptable at the scale of a school's subject list,
but worth revisiting if the number of subjects grows large enough to
matter for query performance.

## Module 4 addendum: Subject sync, taxonomy-filtered rows, and Subject <-> Teacher

Module 4 applies the exact `grade` ↔ `grade_level` sync pattern
(above) to `subject` ↔ `subject_area`: `inc/taxonomy-sync.php` was
generalized into a shared `eduplatform_sync_cpt_term()` /
`eduplatform_get_synced_term()` implementation, with
`eduplatform_sync_grade_term()` / `eduplatform_get_grade_term()`
reduced to thin wrappers (same names, same behavior — no Module 3
call site is affected) and new `eduplatform_sync_subject_term()` /
`eduplatform_get_subject_term()` added alongside them.

Similarly, `eduplatform_render_grade_content_row()` (Module 3) was
generalized into `eduplatform_render_taxonomy_content_row()`, which
takes the taxonomy name as a parameter instead of hard-coding
`grade_level`. `eduplatform_render_grade_content_row()` keeps its
exact Module 3 name/signature/behavior as a wrapper; Module 4's
Subject page template-parts call the generic function directly with
`subject_area`.

`subject_area` was widened to also apply to `notice` (was:
video_lesson, pdf_note, assignment, question_bank, news) — mirroring
the `grade_level` widening in Module 3 — so Related Notices on a
subject page can optionally filter by subject.

Subject→Teacher (reverse of the `teacher_subjects` ACF field) uses
the same LIKE-on-serialized-meta technique as the Grade↔Subject
helpers above: `eduplatform_get_teachers_for_subject( $subject_id, $posts_per_page = -1 )`.

## Module 5 addendum: Video Library architecture

**Provider abstraction.** `video_lesson` stores a `video_source_type`
(youtube / vimeo / self_hosted) plus either `video_embed_url` or
`video_file` (group_video_meta, below). `inc/video-providers.php`'s
`eduplatform_get_video_embed_html()` is the single place that turns
those fields into embeddable HTML, filtered through
`eduplatform_video_embed_html` so a future provider (or a
consent-gated/lite embed) can be added without touching any template.

**Related Videos algorithm.** `eduplatform_get_related_videos()`
(`inc/template-tags.php`) implements the spec's Same Subject → Same
Grade → Same Teacher fallback: each tier only runs its query if the
previous tier(s) haven't already filled the limit, and results are
deduplicated via `post__not_in` as each tier adds to the running list
— never more than 3 queries, and typically just 1.

**Video↔Teacher (reverse).** `video_teacher` (group_video_meta) is an
ACF **post_object** field — a single ID, not a serialized relationship
array — so `eduplatform_get_videos_for_teacher()` uses a plain exact
meta match, unlike the `LIKE`-on-serialized-meta technique the
Grade↔Subject and Subject↔Teacher helpers need for ACF **relationship**
fields.

**Video Library filtering.** `archive-video_lesson.php` does not rely
on `pre_get_posts` or the main query — it builds its own `WP_Query`
from sanitized `$_GET` state (search term, `grade_level`/`subject_area`
term slugs, `video_teacher` post ID, sort) so filter state round-trips
through the form and survives pagination without touching how any
other archive template queries.

## Module 6 addendum: PDF Notes architecture

**Related content, strictly.** Unlike News/Notices on Grade/Subject
pages (which optionally fall back to unfiltered "latest" content when
untagged), PDF Note's Related Videos and Related PDF Notes are always
`strict = true` — per the Module 6 spec's "Only show related content",
an empty state is shown rather than ever displaying something
unrelated under a "Related" heading.

**`eduplatform_render_taxonomy_content_row()` extended, not
duplicated.** "Related PDF Notes" needed to exclude the note currently
being viewed from its own related list — something no existing call
site needed. Rather than write a fifth near-identical query/render
block, the function gained one new trailing parameter,
`$exclude_id = 0`. Because it's optional and appended at the end,
every pre-Module-6 call (Grade/Subject pages' Videos/PDF Notes/News,
Module 5's video sections had no reason to use this function) is a
positional 6-argument call and is completely unaffected.

**Subject term → Subject post (reverse of the Module 4 sync).**
`eduplatform_get_subject_term()` (Module 4) goes Subject CPT → term.
The PDF Note sidebar's "Related Subjects" widget needed the reverse —
term → Subject CPT, to link to an actual page — so
`eduplatform_get_subject_post_by_term_id()` was added: an exact
meta_query match on the same `_eduplatform_subject_term_id` meta key
the Module 4 sync already writes. No new data was needed, just a new
lookup direction over data that already existed.

**File size is never stored.** `pdf_file` uses ACF's
`return_format => 'array'`, which exposes the real, current
`filesize` in bytes. Every template reads that live value through
`size_format()` rather than a separate manually-entered field — it
can never drift from the actual uploaded file.

**Download count: prepared, not wired.** Per the spec's own "prepare
architecture only if not yet implemented", `_eduplatform_pdf_download_count`
post meta plus `eduplatform_get_pdf_download_count()` /
`eduplatform_increment_pdf_download_count()` exist and are safe to
call, but nothing currently calls the increment function — a real
download event can't be observed by a template alone (the browser
navigates directly to the file URL). A future module would add a
redirect-through-counter endpoint (rewrite rule or admin-ajax action)
that calls the increment function before serving the file; until then
`eduplatform_get_pdf_download_count()` always returns 0 and the
download-count UI stays hidden (see `COMPONENT_LIBRARY.md`).

## Module 7 addendum: News & Notices architecture

**No new taxonomy for Notice Type.** `event_category` was already
registered against `event`, `notice`, and `news` since Module 1. The
spec's suggested notice categories (General/Examination/Holiday/
Admission/Event/Scholarship/Urgent) are simply terms an admin creates
under that existing taxonomy — reusing it instead of adding a second,
overlapping taxonomy was the whole point of "do not duplicate existing
fields" applied one level up, to taxonomies.

**Card overrides added beyond the module's own file list.**
`template-parts/content-news.php` and `template-parts/content-notice.php`
weren't named in the Module 7 spec's `template-parts/news/` /
`template-parts/notices/` lists, but both were "absolutely necessary"
in the same sense earlier modules' extensions were: without them,
`get_template_part( 'content', 'news' )` / `get_template_part( 'content', 'notice' )`
— already called by the homepage, Grade pages, and Subject pages since
Modules 2–4 — would keep falling back to the generic, meta-poor card.
Adding these two files upgrades every existing call site automatically,
with zero edits to any of those pre-existing templates.

**`content-notice.php` renders an `<li>`, not a `<article class="card">`.**
Unlike every other CPT's card override, Notice has no featured-image
support (a Module 1 decision, unchanged), and notices were already
displayed sitewide as a `.notice-list` (a `<ul>` of link + date). This
override keeps that exact visual language rather than introducing a
second, inconsistent notice presentation — it just adds the richer
per-item data (`.notice-list__item--rich` modifier) the spec asks for.

**Related News (OR across two taxonomies) is a new, standalone query.**
`eduplatform_render_taxonomy_content_row()` filters by exactly one
taxonomy/term. "Same Grade OR Subject" doesn't fit that shape, so
`template-parts/news/related-news.php` (and, similarly, single-notice.php's
inline Related Notices, OR-ing a third taxonomy, `event_category`) write
their own small `tax_query` with `'relation' => 'OR'` rather than forcing
an ill-fitting reuse of the existing helper.

## Module 8 addendum: Teacher system architecture

**Grades reached only through Subjects — no new relationship field.**
The spec explicitly asks for Grades "linked through Subjects," and a
transitive path already exists: `teacher_subjects` (Teacher→Subject,
Module 2) plus `subject_related_grades` (Subject→Grade, Module 3).
`eduplatform_get_grades_for_teacher()` walks both and deduplicates,
rather than adding a third, redundant Teacher↔Grade field an editor
would have to keep in sync with the other two by hand.

**PDF Notes reverse lookup mirrors the Video one exactly.**
`pdf_teacher` (Module 6) and `video_teacher` (Module 2) are both ACF
**post_object** fields — single values, not relationship arrays — so
`eduplatform_get_pdf_notes_for_teacher()` (Module 8) uses the identical
exact-meta-match query shape `eduplatform_get_videos_for_teacher()`
(Module 5) already established, just against a different meta key and
post type.

**Teacher CPT gained `'excerpt'` support.** The Teacher CPT's
`register_post_type()` args (`inc/custom-post-types.php`) previously
supported only `title`, `editor`, `thumbnail` — no excerpt box existed
for an admin to fill in, even though `has_excerpt()` / `get_the_excerpt()`
calls already existed in Module 2's homepage `featured-teachers.php`
and Module 4's Subject `teachers.php` (both silently no-op until now).
Module 8 needed a real "Short biography" field for the archive card,
so adding `'excerpt'` was the correct, minimal fix — it also
retroactively activates those two dormant call sites with no changes
to either file.

**Teacher archive's Subject filter reuses the existing
reverse-relationship technique.** `archive-teacher.php` filters by
Subject with the same `LIKE` match on serialized `teacher_subjects`
meta that `eduplatform_get_teachers_for_subject()` (Module 4) already
uses — applied directly in the archive's `WP_Query` rather than
wrapped in a new helper function, since (unlike Grade/Subject/Teacher
reverse lookups reused in multiple places) this shape is only needed
in this one archive.

## Module 9 addendum: Student account system

**Note on Question Bank / Event ACF groups above:** those two field
groups were completed in this same working session, immediately
before Module 9's actual (very different) spec arrived — the prompt
that started this session described a Question Bank/Event content
module; the real Module 9 turned out to be the student account
system below. The ACF work was harmless, additive, and already
applied, so it was kept rather than reverted (reverting would itself
have been an unnecessary rewrite) — but it is **not** part of
Module 9's actual scope and has no front-end templates yet. Recorded
here so a future module doesn't duplicate it.

### User role

`eduplatform_student` — a native WordPress role (`inc/student-role.php`),
added via `add_role()` on `after_switch_theme` (idempotent; re-checked
on `admin_init` in case a plugin ever removes it). Capabilities mirror
`subscriber` (`read` only) — no post-editing, upload, plugin, theme,
or user-management capabilities. Students are redirected away from
wp-admin entirely (`admin_init`) and never see the admin toolbar.

### Authentication

No custom authentication system — every credential-handling operation
uses a native WordPress function:

| Operation | Function used |
|---|---|
| Create account | `wp_insert_user()` (hashes the password internally) |
| Log in | `wp_signon()` (accepts username or email natively) |
| Log out | `wp_logout_url()` (core's own nonce-protected logout flow) |
| Request password reset | `get_password_reset_key()` (core's own token generation/storage) |
| Complete password reset | WordPress core's own `wp-login.php?action=rp` screen — this theme only emails the link, it never implements the reset-form step itself |
| Change password (profile) | `wp_check_password()` to verify the current one, `wp_set_password()` to set the new one |

All form processing happens in `inc/auth-handlers.php` and
`inc/user-data.php` on `template_redirect`, before any output — every
handler verifies a nonce specific to its action and re-checks
`is_user_logged_in()` / ownership before touching any data.

### User meta schema

No custom database table — every piece of student data below is
WordPress user meta, chosen because each list is bounded per-user and
never queried across users (see the rationale comment at the top of
`inc/user-data.php`).

| Meta key | Shape | Written by |
|---|---|---|
| `eduplatform_bookmarks` | flat array of post IDs (any mix of `video_lesson`/`pdf_note`) | `eduplatform_toggle_bookmark()` |
| `eduplatform_recently_viewed` | array of post IDs, most-recent-first, capped at `EDUPLATFORM_RECENTLY_VIEWED_CAP` (20), re-viewing moves an entry to the front instead of duplicating it | `eduplatform_track_recently_viewed()`, auto-called on every singular Video Lesson/PDF Note view |
| `eduplatform_viewed_videos` | uncapped, unique array of `video_lesson` IDs — used only for the "Total Lessons Viewed" progress stat, deliberately separate from the capped/ordered recently-viewed list | `eduplatform_track_viewed_video()` |
| `eduplatform_completed_lessons` | flat array of `video_lesson` IDs the student explicitly marked complete | `eduplatform_toggle_lesson_complete()` |
| `eduplatform_phone`, `eduplatform_school_class` | plain strings | Profile form |
| `eduplatform_profile_photo_id` | attachment ID (uploaded via a scoped, capability-independent `wp_handle_upload()` call — see below) | Profile form |
| `eduplatform_account_status` | one of `pending` / `active` / `suspended` / `rejected`; missing entirely = `active` (pre-Module-13A accounts) | `eduplatform_set_account_status()` in `inc/email-verification.php` |
| `eduplatform_verification_token_hash` | `wp_hash()` of a one-time verification token — the plain token itself is never stored, only emailed once | `eduplatform_issue_verification_token()` |
| `eduplatform_verification_token_expires` | unix timestamp, 24 hours from issue | `eduplatform_issue_verification_token()` |

Module 13A also adds one options row, `eduplatform_security_options`
(Settings API, not user meta) — see `SECURITY.md`.

Profile fields that map to WordPress's own user table use core
functions instead of custom meta: full name → `display_name`/
`first_name`, email → `user_email`, bio → `description`, all via
`wp_update_user()`.

**Progress percentage** = `count(eduplatform_completed_lessons) / wp_count_posts('video_lesson')->publish * 100`,
rounded — i.e. completed lessons as a share of every published lesson
site-wide, matching the spec's own "7 / 20 lessons completed" example.

**Profile photo upload** runs through `wp_handle_upload()` directly
(requiring `wp-admin/includes/file.php` on the front end, since it
isn't loaded there by default) rather than gating on the
`upload_files` capability students don't have — the upload path is
fully theme-controlled (fixed allowed MIME types, a 2MB size cap, no
media-library UI exposed), so this is a deliberate, narrow exception,
not a capability bypass of anything students could otherwise reach.

### Search architecture

No new search implementation — WordPress's own default search already
spans every public, non-excluded post type, which every content CPT
in this project has been since Module 1 (`public => true` implies
`exclude_from_search => false` unless overridden, and none of them
override it). `inc/search-filters.php` adds exactly one thing:
an optional `type` query var that narrows the existing query to one
post type via `pre_get_posts`, strictly scoped to
`is_search() && is_main_query()`. `search.php`'s new filter chips are
plain links carrying `?type=`, so filtering works with JavaScript
disabled.

## Module 10 addendum: audit findings and hardening

Module 10 was a full-codebase audit pass — no new content model. What
follows is the record of what was actually found and fixed (not a
generic checklist restated).

**Genuine bugs found and fixed:**
- `notice_expiry_date` (`group_notice_meta`, Module 7) uses ACF
  `return_format => 'Ymd'` — required so `template-parts/content-notice.php`
  and `template-parts/notices/content.php` can string-compare it
  against `current_time('Ymd')` to detect expiry. But that same
  `return_format` also meant `get_field()` never returned a
  human-readable date, so the "Expires ..." label was rendering the
  raw `Ymd` string (e.g. "20260315") instead of a formatted date —
  the field's `display_format` only affects the admin date-picker
  widget, not what `get_field()` returns to templates. Fixed by
  formatting the raw value with `date_i18n( get_option( 'date_format' ), ... )`
  at display time, keeping the raw value for the comparison. **Same
  latent issue exists in the still-unused `group_event_meta`**
  (`event_start_date`/`event_end_date`, `Y-m-d H:i:s` return format) —
  noted in `TODO.md` for whichever future module builds Event's front end.
- Profile photo upload (`inc/user-data.php`, Module 9) checked only
  the client-supplied (spoofable) `$_FILES[...]['type']` string before
  calling `wp_handle_upload()`, which by default validates against
  WordPress's *entire* allowed-mimes list — not just images. Fixed by
  passing an explicit `mimes` override restricting `wp_handle_upload()`'s
  own server-side extension + file-signature check
  (`wp_check_filetype_and_ext()`) to exactly the four allowed image types.

**Verified clean (checked, nothing to fix):**
- No `wp_reset_postdata()` gaps — every `WP_Query` that calls
  `the_post()`/`setup_postdata()` is followed by a reset; the
  count-only queries (`fields => 'ids'`, never looped via `the_post()`)
  correctly don't need one.
- No dead code — every `eduplatform_*` function without a direct
  in-code call site is a WordPress hook callback (`add_action`/
  `add_filter`), which is the expected pattern, not an unused function.
- No deprecated WordPress functions, no direct `$wpdb` usage, no
  `var_dump()`/`print_r()`/`error_log()` debug leftovers, no JS
  `console.*`/`debugger` statements.
- No ACF PRO-only field types (`repeater`, `flexible_content`,
  `gallery`, `clone`, `options_page`) anywhere in `inc/acf-fields.php` —
  confirms the project's ACF-free-is-sufficient decision still holds.
- Cross-student data isolation — every dashboard/profile/saved/history
  read and every bookmark/progress write operates on
  `get_current_user_id()` exclusively; no code path accepts a
  user ID from request input, so there is no IDOR path to another
  student's data.
- Search never exposes private data — WordPress's default `'s'` query
  only returns `post_status = publish` content, and no user/account
  data is a registered searchable post type.

**Performance: two N+1 patterns closed with `wp_cache`, not new
infrastructure.** `eduplatform_count_subjects_for_grade()` (Module 3,
used by `archive-grade.php`) and a new shared
`eduplatform_count_posts_by_term()` (replacing two inline duplicate
queries in `archive-subject.php`, Module 4) now cache their result via
WordPress's built-in object-cache API (`wp_cache_get`/`wp_cache_set`,
group `eduplatform`, 1-hour TTL). This works as a safe per-request-only
cache on stock hosting with no persistent object cache, and as a real
cross-request cache if the host has one (Redis/Memcached via a
caching plugin) — no infrastructure dependency was added either way.
Cache invalidation is a full-group flush (`wp_cache_flush_group()`,
WP 6.1+) on save of any post whose taxonomy/relationship data could
affect a count (`subject`, `video_lesson`, `pdf_note`) — deliberately
coarse rather than per-key, since precise invalidation would require
diffing ACF relationship fields for what is ultimately a display
count; the 1-hour TTL is the fallback correction either way. This
trade-off is intentional, not an oversight.

**SEO: account pages now `noindex`.** `eduplatform_noindex_account_pages()`
(`inc/auth-handlers.php`) adds `noindex` via the `wp_robots` filter
(WP 5.7+) for `login`/`register`/`forgot-password`/`dashboard`/
`profile`/`saved`/`history`. Chosen over a plugin-specific approach
because `wp_robots` is the modern core filter Yoast and RankMath both
also hook into — this composes with either plugin rather than
conflicting, and does nothing if neither is installed.

## ACF field groups

**Implemented (Module 2):**

| Field group | Post type | Fields |
|---|---|---|
| `group_hero_slide` | `hero_slide` | Slide Image, Subtitle, Button Label, Button URL, Enabled (true/false toggle — lets an admin hide a slide without unpublishing it) |
| `group_grade_meta` | `grade` | Short Code |
| `group_subject_meta` | `subject` | Accent Color (color picker), Related Grades (relationship → `grade`) |
| `group_video_meta` | `video_lesson` | Teacher (post object → `teacher`); *(Module 5, completes this group)* Video Source (select: youtube/vimeo/self_hosted), YouTube/Vimeo URL (conditional), Video File (conditional file upload), Duration (text, "MM:SS"), Downloadable Resource (file), Featured Video (true/false) |
| `group_teacher_meta` | `teacher` | Subjects Taught (relationship → `subject`), Show in Featured Teachers (true/false); *(Module 8, completes this group)* Designation, Qualification, Experience (text), Email, Phone, Office Hours, Facebook/LinkedIn/X/Website (url) |
| `group_testimonial_meta` | `testimonial` | Author Name, Author Role, Rating (1–5) |
| `group_pdf_note_meta` | `pdf_note` | *(Module 6)* PDF File (file, `return_format => array` so filesize is read live — never a manual field), Page Count (number), Teacher (post object → `teacher`), Download Button Label (text) |
| `group_notice_meta` | `notice` | *(Module 7)* Expiry Date (date picker, visual-only flag), Attachment (file) — Notice Type deliberately reuses the existing `event_category` taxonomy rather than a new field; Priority was considered and dropped as redundant with an "Urgent" `event_category` term |
| `group_news_meta` | `news` | *(Module 7)* Featured News (true/false, reserved for a future featured treatment) — Author is core WordPress post-author data, no field needed |
| `group_question_bank_meta` | `question_bank` | *(Completed incidentally ahead of Module 9's real scope — see the note at the top of that CHANGELOG entry)* Exam Year (text), Full Marks (number), Question Paper File, Solution File |
| `group_event_meta` | `event` | *(Completed incidentally, same as above)* Start Date, End Date (date/time pickers), Location (text), Registration URL |

**Still planned (bodies added in the module that builds each CPT's own
front end):**

- `group_assignment_meta` → `assignment` (due_date, file upload, difficulty)

All registered in code via `acf_add_local_field_group()` in
`inc/acf-fields.php`, not the database, so field definitions are
version-controlled and environment-portable.

## Module 11 addendum: Demo Importer meta keys

No new post types, taxonomies, or ACF field groups were added by
Module 11 — the Demo Importer (`inc/demo-importer.php`) only writes
data through the exact same APIs (`wp_insert_post()`, `update_field()`,
`wp_set_object_terms()`) a human editor would use. Two new post-meta
keys (and one matching attachment-meta key) exist purely for the
importer's own idempotency/cleanup bookkeeping and carry no front-end
meaning:

| Meta key | Applies to | Purpose |
|---|---|---|
| `_eduplatform_demo_content` | Any demo-generated post or attachment | `1` marks this object as importer-created. Reset Demo Content only ever deletes objects carrying this marker. |
| `_eduplatform_demo_key` | Any demo-generated post | A unique, stable slug (e.g. `grade-9`, `video-9-mathematics-algebra-basics`) the importer looks up before creating a new post, so re-running Import Demo Content updates the existing post instead of duplicating it. |
| `_eduplatform_demo_image_key` | Generated placeholder attachments only | Same idempotency pattern as `_eduplatform_demo_key`, scoped to the small GD-generated placeholder images (see DEMO_IMPORTER.md's "Image strategy"). |

One new `wp_options` row, `eduplatform_demo_menu_id`, stores the term
ID of the nav menu the importer creates (only when the `primary`
theme location has no menu assigned at all yet) — used so Reset Demo
Content can find and remove that exact menu again later without
guessing.

See `DEMO_IMPORTER.md` for the full relationship/idempotency write-up.

### Module 11.1: ACF Free compatibility confirmed

Every ACF field the Demo Importer writes to — including the
`subject_related_grades` and `teacher_subjects` **relationship**
fields and the `video_teacher`/`pdf_teacher` **post_object** fields
that drive every Grade↔Subject↔Teacher relationship — is a field type
included in ACF's free/core plugin, not a PRO-only type. An earlier
top-of-file comment in `inc/acf-fields.php` incorrectly claimed a PRO
dependency; that was corrected (no field, CPT, or taxonomy was
renamed or changed) — see `CHANGELOG.md`'s "ACF Free Compatibility
Correction" entry and `DEMO_IMPORTER.md`'s "ACF compatibility"
section for the full field-by-field audit.

## Module 13B addendum: Email system

No CPT, taxonomy, or ACF field group was touched. One new `wp_options`
row, one new user-meta key, and one new (self-pruning) database table:

| Storage | Key / Name | Purpose |
|---|---|---|
| `wp_options` | `eduplatform_email_options` | Single array — SMTP settings, From/Reply-To, branding (color/logo), logging toggle, admin-notification toggles + destination address, resend cooldown seconds. Same pattern as Module 13A's `eduplatform_security_options`. |
| `wp_options` | `eduplatform_email_log_table_version` | Internal `dbDelta` version marker for the table below — not user-facing. |
| User meta | `eduplatform_welcome_email_sent` | Boolean flag set the first time a student's welcome email goes out, so it can never be sent a second time regardless of which path (verification-off vs. verification-then-confirmed) activated the account. |
| Table | `{$wpdb->prefix}eduplatform_email_log` | One row per `wp_mail()` send: `sent_at`, `recipient`, `email_type`, `status` (`sent`/`failed`), `error_message`. Self-prunes to the most recent 2000 rows on every insert — no cron, no unbounded growth. Never stores passwords, verification tokens, or reset keys. |

The email log table is created via `dbDelta()` (WordPress core's own
schema-migration helper — the same approach any well-behaved plugin
uses for a custom table), hooked to `after_switch_theme` plus an
`admin_init` safety net for sites updating the theme files in place
without a re-activation event.
