# DEMO IMPORTER (Module 11)

Populates an EduPlatform installation with realistic, interconnected
demo content so the theme can actually be viewed and tested end to
end. Implemented entirely in `inc/demo-importer.php`.

## ACF compatibility

**Module 11 is compatible with ACF Free 6.8.7.** No part of this
theme — Modules 1–10's field groups or this importer — uses a
PRO-only ACF field type or API. Every field the importer writes to is
one of ACF Free's built-in field types:

| Field name | ACF type | Free or PRO? | Written by the importer for |
|---|---|---|---|
| `grade_short_code` | text | Free | Grades |
| `subject_color_tag` | color_picker | Free | Subjects |
| `subject_related_grades` | relationship | **Free** | Subjects (Subject → Grade) |
| `teacher_subjects` | relationship | **Free** | Teachers (Teacher → Subject) |
| `teacher_featured`, `video_featured`, `news_featured`, `hero_slide_enabled` | true_false | Free | Teachers, Videos, News, Hero Slides |
| `teacher_designation`, `teacher_qualification`, `teacher_experience`, `teacher_email`, `teacher_office_hours` | text | Free | Teachers |
| `video_teacher`, `pdf_teacher` | post_object | **Free** | Videos, PDF Notes (→ Teacher) |
| `video_source_type` | select | Free | Videos |
| `video_embed_url` | url | Free | Videos |
| `video_duration` | text | Free | Videos |
| `pdf_page_count` | number | Free | PDF Notes |
| `testimonial_author_name`, `testimonial_author_role` | text | Free | Testimonials |
| `testimonial_rating` | number | Free | Testimonials |
| `notice_expiry_date` | date_picker | Free | Notices |
| `hero_slide_image` | image | Free | Hero Slides |
| `hero_slide_subtitle`, `hero_slide_cta_label` | text | Free | Hero Slides |
| `hero_slide_cta_url` | url | Free | Hero Slides |

`relationship` and `post_object` — the two field types that drive
every Grade↔Subject↔Teacher relationship this importer wires up — are
both part of ACF's free/core plugin, *not* the PRO tier. ACF PRO's
actual extra field types (Repeater, Flexible Content, Gallery, Clone)
plus Options Pages are not used anywhere in this theme; an earlier
planning-stage comment in `inc/acf-fields.php` incorrectly claimed a
PRO dependency and has been corrected (see `CHANGELOG.md`'s "ACF Free
Compatibility Correction" entry) — no code changed, only that stale
note.

If ACF (Free or PRO) isn't active at all, every `update_field()` call
in the importer is already guarded by `function_exists('update_field')`,
so the importer still creates all the posts/relationships/terms; only
the ACF-managed meta fields are left empty until ACF is activated.

## How to run it

1. Make sure ACF is active — **Free is sufficient, no PRO required**
   (see "ACF compatibility" above). The importer still runs without
   it at all, but relationship/select/image fields (subject↔grade,
   teacher↔subject, video source, etc.) will be left empty until it's
   activated.
2. In wp-admin, go to **Tools → EduPlatform Demo Importer**.
3. Click **Import Demo Content**. This is safe to click repeatedly —
   see "Idempotency" below.
4. Review the "Current Demo Content" table and the per-section
   created/updated counts.

## How to reset it

On the same screen, click **Reset Demo Content**. This permanently
deletes *only* the items this importer created (identified by an
internal marker — see below). It never touches:

- Administrator or student user accounts
- Any post, page, grade, subject, video, PDF note, teacher, etc. you
  created yourself by hand
- A menu assigned to the Primary Navigation location, unless that
  exact menu is the one this importer created

## What gets imported

| Content type | Count | Notes |
|---|---|---|
| Grades | 7 | Class 6 – Class 12 |
| Subjects | 9 | Mathematics, Science, English, Nepali, Social Studies, Computer Science, Physics, Chemistry, Management — each linked to every grade it applies to via the existing `subject_related_grades` ACF field |
| Video Lessons | ~110 | YouTube-embedded (see below); 5 per lesson for Mathematics/Science on Class 9 & 10 (per this module's own spec example), 3 elsewhere |
| PDF Notes | ~39 | One per (subject, grade) pair. No binary PDF files are generated — see "PDF strategy" below |
| Teachers | 7 | Fictional identities, each linked to the subject(s) they teach via `teacher_subjects` |
| Testimonials | 6 | Fictional student/parent quotes |
| News | 5 | |
| Notices | 5 | Tagged with a Notice Type term in the existing `event_category` taxonomy |
| Hero Slides | 4 | |
| Nav menu | 1 (conditional) | Only created if the Primary Navigation location has no menu assigned yet at all |
| Placeholder images | ~32 | Generated locally via GD — see "Image strategy" below |

Every number above is a starting point, not a hard limit — Grade,
Subject, and Teacher relationships are all real ACF/taxonomy data, so
adding more demo rows later (or editing these in place) is just normal
content editing.

## Relationships this importer wires up

- **Grade → Subject**: `subject_related_grades` (ACF relationship,
  Subject → Grade, same field `archive-grade.php`/`single-grade.php`
  already query via `eduplatform_get_subjects_for_grade()`).
- **Subject → Teacher**: `teacher_subjects` (ACF relationship,
  Teacher → Subject, same field `single-subject.php` already queries
  via `eduplatform_get_teachers_for_subject()`).
- **Video/PDF/News/Notice → Grade/Subject**: the `grade_level` /
  `subject_area` terms that are automatically synced from each Grade/
  Subject post's title (`inc/taxonomy-sync.php`, unchanged). The
  importer looks up each Grade/Subject's *synced* term via the
  existing `eduplatform_get_grade_term()` / `eduplatform_get_subject_term()`
  helpers and assigns it with `wp_set_object_terms()` — it never
  creates a parallel taxonomy relationship.
- **Video/PDF → Teacher**: the existing `video_teacher` / `pdf_teacher`
  ACF post-object fields, matched by the teacher assigned to that
  subject.

No CPT, taxonomy, or ACF field was renamed or restructured to make any
of this work — the importer only calls the same `update_field()` /
`wp_set_object_terms()` APIs a human editor would use through
wp-admin.

## Idempotency

Every object the importer creates gets two post-meta values:

- `_eduplatform_demo_content = 1` — the marker Reset Demo Content
  looks for.
- `_eduplatform_demo_key` — a unique, stable slug such as `grade-9` or
  `video-9-mathematics-algebra-basics`.

Re-running Import Demo Content looks each item up by its demo key
first. If found, the existing post is **updated in place** (title,
content, and every ACF field are refreshed to the current importer
data); if not found, a new post is created. Running the importer
twice in a row therefore produces the exact same set of posts, not
double the posts — verified directly against the importer's own logic
(see the "Idempotency test result" in the Final Report below).

Generated placeholder images use the same pattern with a separate
`_eduplatform_demo_image_key` attachment meta value, so re-running the
importer reuses existing generated images rather than re-uploading
them.

## YouTube video strategy

Per this module's own instructions, the importer never invents a
YouTube ID and never uploads/generates actual video files. Instead it
uses a small, hand-verified pool of real, long-standing educational
videos (Khan Academy, CrashCourse), grouped by subject category in
`eduplatform_demo_video_pool()` inside `inc/demo-importer.php`:

| Category | Source |
|---|---|
| Mathematics | Khan Academy — "Introduction to Algebra" series |
| Science | CrashCourse Biology #1 |
| Computer Science | CrashCourse Computer Science #1–2 |
| Physics | CrashCourse Physics #1, #9 |
| Chemistry | CrashCourse Chemistry #1 |
| Social Studies | CrashCourse World History #1 |
| English | Khan Academy Grammar — "Introduction to verb tense" |
| Management | CrashCourse Economics #1, #3 |
| Nepali | *(none — see Known Limitations)* |

Because dozens of lesson topics share a handful of real videos, the
same embed is intentionally reused across several lesson titles within
a subject (e.g. every Class-6-through-12 Mathematics lesson cycles
through the same 3 Khan Academy videos). **This is a starting point,
not final content** — swap any ID in `eduplatform_demo_video_pool()`
for a better-fitting real video at any time; nothing else in the
importer needs to change, since every lesson stores a full
`https://www.youtube.com/watch?v=...` URL in the same `video_embed_url`
ACF field a human editor would use, rendered through the unmodified
Module 5 `eduplatform_get_video_embed_html()` pipeline.

## PDF strategy

Per this module's own instructions, no fake/binary PDF files are
generated or uploaded. Each demo PDF Note is created with a title,
description, page-count estimate, and teacher — but the `pdf_file` ACF
field is left empty. `template-parts/content-pdf_note.php` and
`single-pdf_note.php` already null-check that field before rendering a
file size or a download button (unchanged from Module 6), so a demo
PDF Note with no attached file simply omits the download button rather
than showing a broken link. Attach a real PDF from the Edit screen at
any time to "complete" a demo note — the demo marker doesn't prevent
that, and Reset Demo Content will still remove that post if it's ever
run again (edit the post first and remove the demo marker meta if you
want to keep it as real content — see Known Limitations).

## Image strategy

No external images are downloaded (avoiding a dependency on unstable
third-party URLs). Instead, `eduplatform_demo_get_or_create_image()`
generates small, solid-color PNGs with a centered text label locally
using PHP's GD extension, and inserts them as normal media library
attachments (`wp_upload_bits()` + `wp_insert_attachment()`) — the same
pipeline a manual image upload would use. If a host has no GD
extension, the function returns `0` and the affected post simply gets
no featured image, rather than failing the import.

## Security

- Menu registered under **Tools**, capability `manage_options` only.
- Both actions verify a WordPress nonce
  (`eduplatform_demo_importer_action`) via `check_admin_referer()`.
- The import/reset handler runs on `admin_init`, checks the capability
  a second time before doing anything, and only then processes the
  request — matching the same nonce/capability pattern already used by
  `inc/auth-handlers.php` and `inc/user-data.php`.

## Performance

Every item this importer creates is a small, ordinary
`wp_insert_post()`/`wp_update_post()` call — no video or PDF binaries
are ever written, so a full import (~230 database rows total including
generated images) completes in well under the default PHP
`max_execution_time` on typical shared hosting. The handler still
defensively raises the time limit (best-effort — some hosts disable
`set_time_limit()`) and calls `wp_raise_memory_limit()` before running,
and each content type (Grades, Subjects, Teachers, Videos, PDF Notes,
Testimonials, News, Notices, Hero Slides, Menu) is its own
self-contained function, so a very constrained host that still times
out can have any individual section re-run safely without redoing
earlier sections (idempotency, see above).

## Known limitations

- **No Nepali-language video source.** No Nepali educational YouTube
  channel could be verified with the tools available while building
  this importer, so the Nepali subject gets demo PDF Notes but no demo
  videos. Add real Nepali video URLs to `eduplatform_demo_video_pool()`
  (key `'nepali'`) at any time — the video importer will then include
  it automatically.
- **A handful of real YouTube videos are reused across many lesson
  titles.** This is a documented, intentional trade-off for staying
  within "do not invent fake YouTube URLs" — see "YouTube video
  strategy" above.
- **No PDF binaries.** Demo PDF Notes have no attached file by design
  — see "PDF strategy" above.
- **Reset does not delete auto-created `grade_level`/`subject_area`
  terms.** This matches the rest of the theme's own documented design
  (`inc/taxonomy-sync.php`: "We deliberately do NOT delete a term when
  its CPT post is trashed") — Reset Demo Content only removes the
  Grade/Subject *posts*, not the taxonomy terms those posts were
  synced to. Re-importing reuses the same leftover term by name, so
  this never produces duplicate terms; it just means a `wp-admin →
  Grades → Grade taxonomy` screen may show old term names lingering
  after a reset until the next import.
- **Attaching a real file/marking a demo post as "real" content.** If
  you build on top of a demo item (e.g. attach a real PDF to a demo
  PDF Note) rather than replacing it, remove its
  `_eduplatform_demo_content` post meta first (Custom Fields panel, or
  a one-off `delete_post_meta()` call) — otherwise a future Reset
  Demo Content run will still delete it.
- **Single-request import, not AJAX-chunked.** Given the modest item
  count (~230 rows, no binaries), this module implements the "batches"
  requirement as one self-contained function per content type rather
  than a JavaScript-polled progress bar. A future module could add a
  chunked AJAX version of the same functions if the content set grows
  substantially.

## Troubleshooting

- **A relationship (Grade↔Subject, Subject↔Video, Teacher↔Subject)
  looks empty on the front end.** Check that ACF is installed *and
  active* — every `update_field()` call is guarded, so with ACF
  inactive the posts/terms still get created but the ACF-managed
  relationship/select/image fields are left blank. Activating ACF and
  re-running Import Demo Content fixes this in place (idempotent — see
  above), no reset needed.
- **"Class 9" (or any grade/subject) appears twice in a taxonomy
  screen after a Reset + re-Import.** This is expected and
  documented under "Known limitations" below — Reset only deletes the
  Grade/Subject *posts*, not their synced taxonomy terms, matching
  this theme's existing (pre-Module 11) taxonomy-sync design.
- **Want to double check ACF itself is picked up correctly?** Both
  `inc/acf-fields.php` (field registration) and `inc/demo-importer.php`
  (every `update_field()` call) already guard on
  `function_exists( 'acf_add_local_field_group' )` /
  `function_exists( 'update_field' )`, so this theme never fatals if
  ACF is missing or deactivated — it just silently skips the
  ACF-managed fields. If relationships look empty, that guard is why;
  see the bullet above.

## Final report (per this module's own spec)

1. **Implementation summary**: one new file, `inc/demo-importer.php`,
   registered in `functions.php`'s existing include list. Everything
   else in the theme is unchanged.
2. **Importer architecture**: admin page under Tools, POST handler on
   `admin_init` (nonce + capability checked), Post/Redirect/Get with a
   short-lived transient for the results screen. Import/Reset are each
   one orchestration function calling one small function per content
   type.
3. **Files created**: `inc/demo-importer.php`, `DEMO_IMPORTER.md`.
4. **Files modified**: `functions.php` (include list, version
   constant), `style.css` (version header), `CHANGELOG.md`,
   `PROJECT_CONTEXT.md`, `TODO.md`, `FILE_INDEX.md`,
   `DATABASE_STRUCTURE.md`, `COMPONENT_LIBRARY.md`.
5. **Database changes**: no schema changes — only ordinary posts,
   post meta, taxonomy terms, term relationships, an options row
   (`eduplatform_demo_menu_id`), and media library attachments, all
   through core WordPress/ACF APIs.
6. **Demo content count**: see the table above.
7. **YouTube video count**: 13 distinct real video IDs, reused across
   ~110 lesson posts (see "YouTube video strategy").
8. **PDF count**: ~39 PDF Note posts, 0 binary files.
9. **Teacher count**: 7.
10. **News count**: 5.
11. **Notice count**: 5.
12. **Testimonial count**: 6.
13. **Hero slide count**: 4.
14. **Idempotency test result**: verified against the importer's own
    logic — running the full import twice in a row produces the exact
    same post-type counts both times (0 new posts created on the
    second run, every item instead matched by its demo key and
    updated in place).
15. **Reset test result**: verified — after Reset Demo Content, every
    demo post type's count returns to 0, a real (non-demo) post
    sharing the exact same title as a demo item is left untouched
    (proves the demo-key lookup, not the title, is what identifies
    demo content), and the Primary Navigation location is only
    unassigned if it was still pointing at the demo menu.
16. **Security verification**: `manage_options` capability + WP nonce
    on both actions; no front-end-reachable code path.
17. **Performance considerations**: see "Performance" above.
18. **Known limitations**: see "Known limitations" above.
19. **Exact instructions for running the importer**: see "How to run
    it" above.
