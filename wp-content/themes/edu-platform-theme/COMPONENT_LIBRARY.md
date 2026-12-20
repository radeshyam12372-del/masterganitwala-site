# COMPONENT LIBRARY

Living reference for every component defined in `assets/css/components.css`.
Keep this in sync whenever a component's markup or classes change —
this is the source of truth future modules read before building new
templates, so they reuse rather than reinvent components.

## Design tokens

All values below reference custom properties in
`assets/css/design-tokens.css`. Never hard-code a raw hex/px value in
component markup or CSS — add or reuse a token instead.

## Buttons

| Class | Use |
|---|---|
| `.btn.btn-primary` | Primary action (solid near-black) |
| `.btn.btn-secondary` | Secondary action (outlined, filled on hover) |
| `.btn.btn-outline` *(Module 12A)* | Brand-colored outline action — use where `.btn-secondary`'s neutral gray would be too quiet against a colored section (e.g. inside a colored hero/CTA) |
| `.btn.btn-ghost` *(Module 12A)* | Lowest-emphasis action — no border, subtle hover fill (toolbar/card-level actions, "Cancel" next to a primary button) |
| `.btn.btn-link` | Tertiary / inline text action |
| `.btn.btn-danger` | Destructive action |
| `.btn-sm` / `.btn-md` *(Module 12A)* / `.btn-lg` | Size modifiers, combine with any variant above. `.btn-md` is identical to the unsuffixed default — use it when you want the size explicit in markup. |

Every variant has `:hover`, `:active` *(Module 12A)*, and a shared
`:disabled`/`[aria-disabled="true"]` state (dimmed + `pointer-events: none`).
`:focus-visible` is handled once, globally, in `base.css` for every
`<a>`/`<button>`/form control — never add a per-component focus ring.

## Forms

```html
<div class="form-group">
  <label class="form-label" for="field-id">Label *</label>
  <input class="form-control" id="field-id" type="text">
  <p class="form-hint">Optional helper text</p>
  <p class="form-error">Shown only on validation failure</p>
  <p class="form-success">Shown only on successful validation *(Module 12A)*</p>
</div>
```
`.form-control` is shared by `<input>`, `<select>`, and `<textarea>` —
don't create a parallel `.form-select`/`.form-textarea` class. Add
`.is-invalid` to `.form-control` to pair it with `.form-error`
(themes the border/focus ring red).

Checkboxes/radios *(Module 12A)* need no special class — `input[type="checkbox"]`
and `input[type="radio"]` are themed globally via `accent-color`. For
a labeled checkbox row, wrap both in `.form-check`:
```html
<label class="form-check">
  <input type="checkbox" name="remember" value="1">
  Remember me
</label>
```

## Cards

```html
<article class="card">
  <a class="card-media"><img ...></a>
  <div class="card-body">
    <h3 class="card-title">Title</h3>
    <div class="card-meta">Meta line (date/author)</div>
    <a class="card-cta">View →</a> <!-- or <span class="card-cta"> if the whole card is already a link (Module 12B) -->
  </div>
</article>
```
Used today by `template-parts/content.php` for the generic post card,
plus every CPT-specific card (grade, subject, teacher, video, PDF
note, news). `.card` is `display:flex;flex-direction:column` (Module
12B) specifically so `.card-cta`'s `margin-top:auto` pins it to the
bottom of the card regardless of how much text sits above — this is
what keeps a row of cards the same height, not just a shared border.
Do not invent a parallel card style per CPT.

**No-image fallback** *(Module 12B)*: when a post has no featured
image yet, render `.card-media.card-media--fallback` with a `<span>`
containing `eduplatform_first_letter( get_the_title() )`
(`inc/template-tags.php`) instead of skipping the media block
entirely:
```html
<div class="card-media card-media--fallback" aria-hidden="true"><span>M</span></div>
```
Used by grade/subject/teacher cards on the homepage. Never invent a
stock-photo fallback or hardcode a placeholder image path — this
monogram is derived purely from the post's own title.

**Video thumbnails** *(Module 12B)*: `eduplatform_get_video_thumbnail_url()`
(`inc/video-providers.php`) returns, in order: an actual featured
image if set → a YouTube-derived thumbnail for `youtube`-sourced
videos (via the existing `eduplatform_extract_youtube_id()`, no new
field, no API key) → `''`, meaning the calling template should use the
`.card-media--fallback` monogram instead. Reach for this instead of a
bare `has_post_thumbnail()` check on any future video-related card.

## Tables

Standard class `.table` applied to any `<table>` — used for future
question-bank listings, schedule grids, etc.

## Alerts

`.alert.alert-info|success|warning|danger` — reserved strictly for
system/status messages (form validation, admin notices surfaced to the
front end), never for decorative callouts.

## Navigation

- `.site-header` / `.site-header__inner` — sticky header shell
- `.primary-nav` — desktop nav, hover/focus-reveals `.sub-menu` dropdowns
- `.mobile-nav` / `.mobile-nav-backdrop` — off-canvas mobile menu,
  toggled by `assets/js/main.js` (`initMobileNav`)
- `.breadcrumbs` — rendered via `eduplatform_breadcrumbs()` in
  `inc/breadcrumbs.php`, auto-included in `header.php` on all non-front
  pages
- **Site title / `<h1>`** *(Module 12B)*: `header.php` renders
  `.site-branding`'s title as an `<h1>` only when `is_front_page()` —
  every inner page already has its own `<h1>` from its own template,
  so never make this unconditional or every inner page would get two.

## Footer

- `.site-footer` — dark surface, three widget/menu columns
  (`footer-1/2/3`) plus a branding column
- `.footer-bottom` — copyright + tagline row

## Layout primitives

- `.container` — responsive max-width wrapper (see breakpoints in
  `design-tokens.css`)
- `.grid` + `.col-1`…`.col-12` — 12-column grid (desktop), collapsing
  to 8-col (tablet) / 4-col (mobile) automatically. **Module 12B**
  fixed a real bug here: the `.col-*` span rules only existed at
  `≥1024px`; below that every `.col-*` element (every card grid *and*
  every single-post-type page's two-column layout) had no span at
  all and collapsed to a 1-track sliver. Now: mobile = full-width row,
  tablet = the literal span scaled to 8 columns (2-per-row for
  `.col-3`/`.col-4`), desktop = the original literal span.
- `.section` — standard vertical rhythm padding for page sections
- `.aspect-video` / `.aspect-square` + `.img-cover` *(Module 12A)* —
  standalone image-ratio utilities for markup that isn't a `.card`
  (teacher portraits, hero media, future thumbnail treatments).
  `.card-media` already does this internally for cards; reach for
  these two only outside a card context so the ratio/`object-fit`
  logic isn't duplicated.

## Icons

Inline SVG using `class="icon"` (currentColor fill, 1em square) — no
icon font dependency. Two are in use today (search, hamburger) in
`header.php`; add new ones the same way rather than introducing an
icon font or sprite system.

## Hero Slider *(Module 2)*

`.hero-slider` / `.hero-slide` / `.hero-slider__prev` / `.hero-slider__next` / `.hero-slider__dots`

Server-rendered carousel (all slides in the DOM, one visible via
`[hidden]` + `.is-active`) driven by `initHeroSlider()` in
`assets/js/main.js`. Autoplays every 6s, pauses on hover/focus. Data
source: `hero_slide` CPT + `group_hero_slide` ACF fields (image,
subtitle, CTA label/URL, Enabled toggle). Consumed by
`template-parts/homepage/hero-slider.php`.

## Grade / Subject Card *(Module 2)*

`.card.grade-card` inside a `.grid.grade-grid` wrapper — the same
`.card` primitive as the generic content card, with a small pill
badge (`.grade-card__badge`) for the optional short code. Used by
both `grade-grid.php` and `featured-subjects.php` (subject cards add
an inline `border-top` accent from the `subject_color_tag` ACF field
instead of a new CSS class, to avoid a near-duplicate component).

## Video Card *(Module 2)*

Extends the generic `.card` (via `template-parts/content-video_lesson.php`,
which overrides `content.php` for the `video_lesson` post type only)
with `.video-card__play` (a play-button overlay revealed on hover) and
`.video-card__meta` (grade / subject / teacher / date pills).

## Teacher Card *(Module 2)*

`.card.teacher-card` — square media (`.teacher-card__media`) plus
`.teacher-card__bio` for the excerpt. Data source: `teacher` CPT +
`group_teacher_meta` ACF fields (Subjects Taught, Featured toggle).

## Notice List

```html
<ul class="notice-list">
  <li class="notice-list__item">
    <a class="notice-list__title" href="#">Notice title</a>
    <span class="notice-list__date">Date</span>
  </li>
</ul>
```
Intentionally list-style, not grid-style — notices are short,
frequent, and read better dense than in cards. Consumed by
`notices-strip.php`.

## Platform Statistics *(Module 2)*

`.stats-section` / `.stats-grid` / `.stat-item` / `.stat-item__count[data-stat-count]`

Counts come from `wp_count_posts()` in `platform-statistics.php` —
never hardcoded. `.stat-item__count` renders the real final number in
markup; `initStatCounters()` in `assets/js/main.js` progressively
enhances it into a count-up animation on scroll-into-view (skipped
entirely under `prefers-reduced-motion`).

## Testimonial Slider *(Module 2)*

`.testimonial-slider` (CSS scroll-snap, horizontally scrollable with
zero JS) / `.testimonial-slider__item` / `.testimonial-slider__prev`
/ `.testimonial-slider__next`. The individual card inside each slide
is the same `.card.testimonial-card` markup introduced with the
testimonials section — only the outer wrapper and nav buttons are new.

## CTA Section *(Module 2)*

`.cta-section` / `.cta-box` — dark, centered banner. Content comes
from the "Homepage CTA Section" Customizer settings
(`inc/customizer.php`, `eduplatform_customize_register_homepage_cta()`),
not a CPT — the section renders nothing until a heading is set. Reused
as-is (no new markup) at the bottom of `single-grade.php`.

## Grade Hero *(Module 3)*

`.grade-hero` / `.grade-hero__inner` / `.grade-hero__media` /
`.grade-hero__title` / `.grade-hero__description` — full-width banner
at the top of `single-grade.php`. Does not render its own breadcrumb;
the global breadcrumb trail from `header.php` already covers it.

## Grade Single Two-Column Layout *(Module 3)*

`.grade-single__layout` (wraps the existing `.grid` / `.col-8` /
`.col-4` primitives from Module 1 — no new column classes), plus
`.grade-single__main` and `.grade-single__sidebar` (sticky on
desktop, static/stacked below `1024px`).

## Subject Card (grade page) *(Module 3)*

`.card.subject-card` — same `.card` primitive as the homepage
Featured Subjects section, with a `.subject-card` layout tweak
(flex column) rather than a new card component.

## Grade-scoped Content Sections *(Module 3)*

`.grade-content-section` — wraps the Latest Videos / Latest PDF Notes
/ Latest News sections on `single-grade.php`, rendered by the shared
`eduplatform_render_grade_content_row()` helper
(`inc/template-tags.php`) so the query + empty-state logic isn't
duplicated per section. Videos and PDF Notes are strictly scoped to
the current grade (empty state if untagged); News falls back to the
site-wide latest if the grade isn't tagged yet.

## Sidebar Widgets (grade page) *(Module 3)*

`.grade-sidebar` / `.widget` / `.widget-title` / `.sidebar-list` —
compact linked-title lists for Recent Videos, Popular Subjects,
Recent PDF Notes, and Recent News, plus the existing search form
(`searchform.php`, unchanged). "Popular Subjects" currently orders by
title, since no popularity/view-count tracking exists yet anywhere in
the project (see `TODO.md`).

## Empty State *(Module 3, extended Module 12A)*

`.empty-state` — dashed-border, muted message box used whenever a
grade-scoped section (or the grade archive) has nothing to show yet.
Distinct from `template-parts/content-none.php` (which is a full
no-results page state); this is an inline, single-section placeholder.
Reused as-is (no new markup) throughout Module 4's Subject sections.

`.empty-state--error` *(Module 12A)* — same shape, danger-tinted, for
an inline "something went wrong" state (e.g. a failed AJAX fetch in a
future module) rather than "nothing here yet."

`.loading-state` + `.spinner` *(Module 12A)* — the "still working on
it" counterpart to `.empty-state`, for any future async-loaded content
(a future search-as-you-type results panel, a paginated dashboard
section, etc.). Not used anywhere yet in Modules 1–11 — this is
foundation for later modules, per this module's own scope.
```html
<div class="loading-state"><span class="spinner"></span> Loading…</div>
```

## Subject Hero *(Module 4)*

`.subject-hero` / `.subject-hero__inner` / `.subject-hero__media` /
`.subject-hero__grades` / `.subject-hero__title` /
`.subject-hero__description` — visually mirrors `.grade-hero` (Module
3), but kept as its own class rather than reused, since Subject Hero
has one extra element `.grade-hero` doesn't: the associated-grade
label line, sourced from the `subject_related_grades` ACF field.

## Subject Single Layout *(Module 4)*

Reuses `.grade-single__layout` / `.grade-single__main` /
`.grade-single__sidebar` from Module 3 outright — no new layout class
was introduced, since the two-column structure is identical.

## Subject Card (archive) *(Module 4)*

`.card.grade-card` (same primitive as the Grade archive card) plus
`.subject-card__grades`, a small uppercase label line for the
associated grade(s). Reuses the `grade-card` class rather than
introducing a separate archive card component.

## Video Player *(Module 5)*

`.video-player` — 16:9 responsive wrapper (aspect-ratio, absolutely
positioned `iframe`/`video` child) around whatever
`eduplatform_get_video_embed_html()` returns (`inc/video-providers.php`).
`.video-player__fallback` shows the featured image + an `.empty-state`
message when no usable video source is set.

## Video Card duration + excerpt *(Module 5, extends the Module 2 card)*

`.video-card__duration` — a small badge positioned over the
Module 2 `.card-media` thumbnail; `.video-card__excerpt` — the
video's short description below the existing `.video-card__meta`
line. Both are additive to `template-parts/content-video_lesson.php`;
no Module 2 element or class was changed.

## Video Library Filter Bar *(Module 5)*

`.video-library-filters` — a `<form>` wrapping the existing
`.form-group` / `.form-control` primitives (Module 1) for Search,
Grade, Subject, Teacher, and Sort. Submits as a plain GET request
(works with JS disabled); `archive-video_lesson.php` reads and
re-populates every field from `$_GET` so filters persist across
pagination.

## Pagination *(Module 5)*

`.page-numbers` — styles WordPress core's own `paginate_links()`
output (`type => 'list'`), used by `archive-video_lesson.php`'s custom
query. No existing pagination component existed before this (the
Module 1 `eduplatform_pagination()` helper wraps
`the_posts_pagination()`, which targets the *main* query only, and
doesn't apply here since the Video Library runs its own query).

## Previous / Next Lesson Nav *(Module 5)*

`.video-prev-next` / `.video-prev-next__link` / `.video-prev-next__prev`
/ `.video-prev-next__next` — two-column nav card, stacks to one
column under `768px`.

## Share Buttons *(Module 5)*

`.video-share` / `.video-share__link` / `.video-share__copy` — plain
share links (no JS SDKs) for Facebook/X/WhatsApp, plus a "Copy Link"
button progressively enhanced by `initShareCopyLink()` in
`assets/js/main.js`.

## Video Resource Link *(Module 5)*

`.video-resource-link` — a `.btn.btn-secondary` (Module 1 button
primitive) with a download icon, used both in the main content
(`template-parts/video/resources.php`) and, at `.btn-sm` size, in the
sidebar.

## PDF Note Card *(Module 6)*

`.card.col-4` (the same generic card primitive every other content
card uses) via `template-parts/content-pdf_note.php`. Reuses
`.video-card__meta` and `.video-card__excerpt` (Module 5) outright for
the Grade/Subject/file-size/page-count line and short description —
the meta line's needs are identical to the video card's, so no new
class was introduced.

## PDF Preview *(Module 6)*

`.pdf-preview` — a bordered, rounded `<iframe>` wrapper at `70vh`
(`60vh` under `768px`) pointed directly at the uploaded PDF file. The
fallback message for browsers that can't render inline PDFs is real
HTML inside the `<iframe>` tag (not JS-detected), so it's always
present as a working escape hatch, never an empty box.

## PDF Download Section *(Module 6)*

`.pdf-download-section` / `.pdf-download-button` (a `.btn.btn-primary.btn-lg`)
/ `.pdf-download-meta` (reuses `.card-meta`'s pill-row pattern for
file size / page count / download count). Download count only renders
once `eduplatform_get_pdf_download_count()` returns a value greater
than zero — see `DATABASE_STRUCTURE.md`'s Module 6 addendum for why
that's currently always 0 (architecture prepared, not yet wired to an
actual download event).

## PDF Note Hero *(Module 6)*

Reuses `.subject-hero` / `.subject-hero__inner` / `.subject-hero__media`
/ `.subject-hero__title` / `.subject-hero__description` (Module 4)
outright — the layout need (image + title + meta + short text) is
identical, so no new hero class was introduced. The Grade/Subject/
Teacher/Date meta line reuses `.video-card__meta` (Module 5), same as
the PDF Note card above.

## News Card *(Module 7)*

`.card.col-4` via `template-parts/content-news.php`. Reuses
`.video-card__meta` / `.video-card__excerpt` (Module 5) outright for
the date/author/Grade/Subject line and excerpt — identical need to
the video and PDF cards, so no new class was introduced. News Hero
similarly reuses `.subject-hero` (Module 4), same as the PDF Note Hero
above.

## Rich Notice List Item *(Module 7)*

`.notice-list__item--rich` — an additive modifier on the existing
`.notice-list__item` (Module 2); the base rule is untouched, this only
lays out the extra `.notice-list__main` / `.notice-list__side` /
`.notice-list__tags` children `content-notice.php` introduces
(stacks to one column under `600px`). Used by `archive-notice.php` and
every Related Notices section — the homepage's `notices-strip.php`
and the Grade/Subject `notices.php` partials (Modules 2–4) keep their
own simpler inline markup, unmodified, inside the same base
`.notice-list` component.

## Notice Type Badge *(Module 7)*

`.notice-type-badge` — a small pill styled identically to
`.grade-card__badge`'s color treatment, showing the notice's
`event_category` term (e.g. "Examination", "Urgent"). No new
taxonomy — this reuses the `event_category` taxonomy already
registered for `notice` since Module 1.

## Expired Notice indicator *(Module 7)*

`.notice-list__item--expired` (dims the title) and
`.notice-list__expired-label` (red "Expired" text), driven by
comparing the `notice_expiry_date` ACF field to `current_time( 'Ymd' )`.
Purely a visual flag — an expired notice is never automatically
unpublished.

## Teacher Hero *(Module 8)*

Reuses `.subject-hero` / `.subject-hero__inner` / `.subject-hero__content`
/ `.subject-hero__title` (Module 4) outright via an added `.teacher-hero`
class on the same section, plus genuinely new elements this profile
layout needs and no prior hero did: `.teacher-hero__media` (circular
photo crop), `.teacher-hero__designation`, `.teacher-hero__contact`
(email/phone links), and `.teacher-hero__socials` (Facebook/LinkedIn/
X/Website link chips, each rendered only if its URL field is set).

## Teacher Card designation line *(Module 8)*

`.teacher-card__designation` — a single new rule (brand-colored,
medium weight) added to the existing `.card.teacher-card` component
(first established inline in Module 2's homepage and Module 4's
Subject page, now also produced by `content-teacher.php`) for the
Designation line the archive card needs.

## Account Forms *(Module 9)*

`.account-form-wrapper` (centered, `460px` max-width;
`--wide` modifier at `640px` for the profile page) / `.account-form`
— wraps `login.php` / `register.php` / `forgot-password.php` /
`profile.php`. Every field reuses the Module 1 `.form-group` /
`.form-label` / `.form-control` primitives outright; `.alert-danger` /
`.alert-success` / `.alert-info` (Module 1) render the status
messages `eduplatform_render_auth_message()` produces. Nothing new
was needed for form fields themselves.

## Dashboard *(Module 9)*

`.dashboard__welcome` (photo + heading), `.dashboard__section`
(spacing wrapper reused for Continue Learning / Saved / Recent
Activity — each section's inner content is otherwise the existing
`.grid` card layout or `.sidebar-list`), `.dashboard__activity-list`,
`.dashboard__actions`. The stats row reuses `.stats-grid` /
`.stat-item` (Module 2's Platform Statistics component) outright — a
student's four counts are visually the same shape as the homepage's
four site-wide counts.

## Progress Bar *(Module 9)*

`.progress-bar` / `.progress-bar__fill` / `.progress-bar__label` — a
simple filled-width bar (`role="progressbar"`, ARIA value attributes)
showing lesson-completion percentage.

## Bookmark & Lesson-Complete Buttons *(Module 9)*

`.video-actions` (wrapper), `.bookmark-button-form` /
`.lesson-complete-form` (plain POST forms, no JS dependency) —
buttons themselves are the existing `.btn.btn-primary` /
`.btn.btn-secondary` primitives with an `.is-saved` / `.is-completed`
state class that tints the icon. Used on `single-video_lesson.php`
(both buttons) and `single-pdf_note.php` (bookmark only).

## Search Type Filter Chips *(Module 9)*

`.search-type-filters` / `.search-type-filters__chip` (`.is-active`
state) — plain links (not a form; each chip carries `?type=` in its
own `href`), so filtering works with JavaScript fully disabled.

## Header Account Link *(Module 9)*

`.header-account-link` — a single circular icon-button added to the
existing `.header-actions` group (Module 1), linking to `/dashboard/`
when logged in or `/login/` otherwise. The pre-existing search toggle
and mobile-nav toggle buttons in that group are unchanged.

## Module 10 — QA/hardening pass (no new visual components)

Module 10 was an audit pass, not a feature module — the only CSS
additions are housekeeping, not new components:

- `.breadcrumbs__list` — replaces an inline `style=""` attribute on
  `inc/breadcrumbs.php`'s `<ol>` with a proper class. Visual result unchanged.
- `.error-404`, `.error-404__search`, `.error-404__links` — replace
  404.php's inline styles the same way, plus new quick-link markup
  (reuses plain text links, no new button/chip component).
- A `:focus-visible` rule was added for three interactive elements
  (`.search-type-filters__chip`, `.notice-list__title`,
  `.sidebar-list a`) that previously relied on the browser's default
  focus ring rather than this project's `--shadow-focus` token — every
  other interactive element already had this from Modules 1–9.

No component's markup shape, class name, or visual appearance changed.
Full audit findings (what was checked, what was found) are in
`CHANGELOG.md`'s Module 10 entry.

## Module 11 — Demo Importer (no new visual components)

Module 11 (`inc/demo-importer.php`) is a wp-admin-only tool (Tools →
EduPlatform Demo Importer) that populates existing front-end templates
with content; it introduces no new CSS classes, front-end markup, or
components. Its own admin-screen markup uses only core WordPress
admin UI (`.wrap`, `.widefat`, `.notice`, `submit_button()`), not this
theme's `components.css`. See `DEMO_IMPORTER.md` for details.

Module 11.1 corrected a stale documentation comment claiming ACF PRO
was required (it was never actually needed — see
`DEMO_IMPORTER.md`'s "ACF compatibility" section). No component,
template, or field changed.

## Module 12A — Frontend Design System & UI Foundation

Extended (not replaced) the existing token-driven system Modules 1–10
had already built. New/extended global components, all covered above
in their relevant section rather than repeated here:

- Buttons: `.btn-outline`, `.btn-ghost`, `.btn-md`, `:active` states
  on every variant, `pointer-events: none` on disabled — see "Buttons".
- Forms: `.form-success`, `.form-check`, themed native checkboxes/
  radios via `accent-color` — see "Forms".
- States: `.empty-state--error`, `.loading-state` + `.spinner` — see
  "Empty State".
- Images: `.aspect-video`, `.aspect-square`, `.img-cover` — see
  "Layout primitives".
- Accessibility: one global `prefers-reduced-motion` rule in
  `base.css` covering every current and future CSS animation/
  transition/smooth-scroll from a single place.

No homepage/teacher/subject/video/PDF/news/dashboard redesign, no new
demo content, no JavaScript changes — all out of scope for this
module, deferred to future frontend modules per its own spec. Full
rationale for what was added vs. deliberately left alone (tokens,
container system, card system, and form-field base styling were all
already sufficient) is in `CHANGELOG.md`'s Module 12A entry.

## Module 12B — Homepage Frontend Redesign

Presentation-only pass over every homepage section — no query,
data source, CPT, taxonomy, or ACF field changed anywhere. New/extended
patterns, all covered above in their relevant section rather than
repeated here:

- Cards: `.card-cta`/`.card-cta-btn` bottom-pinned CTA row,
  `.card-media--fallback` monogram fallback, the derived-YouTube-
  thumbnail helper — see "Cards".
- Layout: fixed the `.col-*` mobile/tablet bug — see "Layout
  primitives".
- Accessibility: front-page-only `<h1>` on the site title — see
  "Navigation".
- Notices now reuse Module 7's richer list-item component instead of a
  thinner duplicate — no new markup in this file to document.

Two real, sitewide (not homepage-specific) bugs were found and fixed
during this module's required mobile/tablet verification pass — the
`.col-*` breakpoint gap above, and a missing `position: relative` on
`.card-media` that left the video play-icon overlay positioned against
the wrong ancestor. Full rationale and the complete verification
performed are in `CHANGELOG.md`'s Module 12B entry.

## Module 12C — Content & Archive Frontend

Consolidated card markup that had drifted into slightly different
versions across Modules 2–8, and closed two real gaps the audit
surfaced:

- **`content-grade.php` / `content-subject.php`** *(new)* — the
  canonical Grade and Subject cards. `archive-grade.php`/
  `archive-subject.php` and `search.php` all render the exact same
  partial now — previously neither existed, so a Grade or Subject
  appearing in search results rendered nothing at all (WordPress's
  `get_template_part()` silently no-ops on a missing file). Same
  `.card-media--fallback` monogram pattern as every other card.
- **`content-teacher.php`** — now the *only* teacher card definition
  used by an archive/detail/search page. `template-parts/subject/teachers.php`
  (Module 4) previously built its own second, thinner inline card;
  it now calls `get_template_part( 'template-parts/content', 'teacher' )`
  like every other teacher listing does.
  `template-parts/homepage/featured-teachers.php` (Module 12B) is the
  one deliberate exception — it's a terser homepage-teaser variant
  with its own fallback/CTA already, and Module 12B is this project's
  homepage visual source of truth, not something 12C re-edits.
- **`.empty-state--page`** *(new modifier)* — the whole-page "nothing
  found" state (`template-parts/content-none.php`, shown by every
  empty archive and zero-result search) now reuses the `.empty-state`
  visual language instead of the old `.no-results` class, which had no
  CSS at all anywhere in the theme.
- **`eduplatform_get_related_pdf_notes()`** (`inc/template-tags.php`)
  + **`template-parts/video/related-pdf-notes.php`** *(new)* — the
  single Video Lesson page's missing "Related PDF Notes" section
  (`single-pdf_note.php` already had the reverse — related videos and
  related notes — since Module 6). Same same-subject-then-same-grade
  tiering `eduplatform_get_related_videos()` already uses, and reuses
  the existing `content-pdf_note.php` card via the same
  `setup_postdata()` pattern `template-parts/video/related.php`
  already established.

No access-control system exists anywhere in the project (confirmed by
audit) — every Grade/Subject/Video/PDF/Teacher/News post is fully
public by design, so there was nothing for this module to preserve or
accidentally bypass. Full rationale and verification performed are in
`CHANGELOG.md`'s Module 12C entry.

## Module 12E — Visual Identity & Media System

Sitewide fallback/icon system, extending Modules 12A–12D rather than
replacing anything. Full rationale, audit findings, and the two real
gaps this module found and fixed (PDF Note and News cards had no
fallback at all without a featured image) are in `CHANGELOG.md`'s
Module 12E entry.

- **`eduplatform_icon( $name, $args )`** (`inc/icons.php`) — the new
  centralized inline-SVG icon function. 29 icons: one per content type
  (grade/subject/video/pdf/teacher/news/notice/event), UI actions
  (dashboard/saved/history/search/download/play/view/arrow/login/
  profile/image/book/clock), and 8 subject-family icons (math/science/
  computer/language/geography/art/music/commerce) for the mapping
  below. Pre-existing inline `<svg>` icons elsewhere in the theme
  (header, video play overlay, bookmark/lesson-complete, password
  toggle, quick actions, Module 12D's `empty-state--card` icons) are
  unchanged — they already render correctly; only new icons this
  module and future ones add go through this function.
- **`eduplatform_get_subject_icon( $title )`** (`inc/media-fallbacks.php`)
  — keyword-matches a Subject's own post title against a fixed
  keyword→icon map (math/science/computer/language/geography/art/
  music/commerce), falling back to a generic `book` icon for anything
  unmatched. No subject name is hardcoded into any relationship — this
  is presentation-only pattern matching on whatever text an editor
  typed, so a brand-new Subject in any language still renders
  correctly.
- **`.card-media--fallback` icon badge** *(extends Module 12B)* — the
  existing monogram fallback now optionally carries a small circular
  icon badge (`.card-media__icon-badge`, top-left) via
  `eduplatform_render_media_fallback( $title, $icon_slug, $extra_class )`.
  The underlying `.card-media--fallback` class and monogram `<span>`
  are byte-for-byte the same markup Module 12B already shipped — any
  existing render of that markup is unaffected; this is purely an
  additive child element templates now opt into.
- **`.hero-media--fallback`** — the hero-scale equivalent, via
  `eduplatform_render_hero_media_fallback()`, used by the Grade/
  Subject/Teacher/PDF Note/News hero sections (all five previously had
  no fallback element at all — an empty gap in the two-column layout,
  not a broken image, but still short of "never an empty media
  container"). `.teacher-hero__media.hero-media--fallback` keeps the
  existing circular profile-photo aspect ratio (Module 8); every other
  hero uses a `4/3` rectangular fallback.
- **`.pdf-cover` / `.pdf-cover__badge`** — the branded PDF fallback
  (`eduplatform_render_pdf_cover()`), closing the real gap where
  `content-pdf_note.php` previously rendered no media block at all for
  a note with no featured image. Deliberately a styled icon+badge
  block, not a generated preview image — real first-page PDF thumbnail
  generation is documented as a deferred, backend-touching option in
  `CHANGELOG.md`'s Module 12E entry, not built now.
- **`.news-card__tag`** — small pill styling for the News card's
  Grade/Subject meta pills (a new class, not a reuse of
  `.grade-card__badge`, since News needed its own — info-blue — color
  rather than the grade accent color).
- **Teacher Card portrait ratio** — `.teacher-card__media` changed
  from a `1/1` square crop to `4/5` portrait, per this module's own
  Step 12 guidance. `.teacher-hero__media`'s circular `1/1` profile
  photo (Module 8) is a different, already-correct use case and is
  untouched.
- **Empty-state icon slot** *(extends Module 12A/12D)* — `.empty-state`
  and `.empty-state--page` gained the same `.icon` sizing/color rule
  `.empty-state--card` (Module 12D) already had, so
  `content-none.php`'s sitewide "nothing found" state can now show a
  leading icon (search icon for a zero-result search, book icon
  otherwise) without a new CSS class.
- **Icon-size utilities** — `.icon-sm` (16px) / `.icon-md` (24px) /
  `.icon-lg` (32px) / `.icon-xl` (48px), for the standalone icon uses
  this module introduces where the base `.icon` rule's `1em` sizing
  isn't large enough (fallback badges, hero fallbacks, empty-state
  icons).

## Planned components (not yet built — placeholders for future modules)

- Filter/search bar (grade + subject + topic dropdowns, built on the
  `grade_level` / `subject_area` / `content_topic` taxonomies) — grade
  and subject sidebars each have a plain search widget; the Video
  Library (Module 5), PDF Notes archive (Module 6), News/Notices
  archives (Module 7), and Teacher directory (Module 8) all have full
  filter bars built on `.video-library-filters`; a sitewide faceted
  filter UI is still not built
- Assignment / Question Bank cards (pending their ACF field groups)
- Event card / calendar view

Each of these gets its own section added here, plus its ACF field
group documented in `DATABASE_STRUCTURE.md`, in the module that builds it.

## Module 12D — Student Experience Frontend components

- **`.auth-split`** (+ `__brand`, `__brand-logo/-heading/-copy/-points`,
  `__form`) — the login/register two-column layout (brand panel +
  form), collapsing to a single stacked column under 900px. Wraps the
  existing `.account-form-wrapper` unchanged.
- **`.password-field` / `.password-toggle`** — wraps a password
  `<input>` with a show/hide button (`data-password-toggle`). Purely
  a `type="password"` ↔ `type="text"` swap; no value is ever sent
  anywhere differently.
- **`.password-strength`** (+ `__track`, `__segment`, `__label`,
  `data-password-strength-input`) — a 4-segment frontend-only estimate
  (length + case mix + digits + symbols) shown live while typing.
  Cosmetic guidance only — `eduplatform_handle_registration()`'s own
  8-character minimum remains the actual, authoritative check.
- **`.password-match-hint`** (+ `data-password-original` /
  `data-password-confirm`) — live "Passwords match" / "do not match"
  text under a confirm-password field. Never blocks submission
  client-side.
- **`.form-checkbox-row`** — shared styling for "Remember me" and the
  register page's terms-and-privacy checkbox.
- **`.btn.is-submitting`** — added to a submit button on `.account-form`
  submit (`initFormSubmitLoadingState()`, `main.js`) for a brief
  in-flight spinner state. The form still submits/reloads normally.
- **`.quick-actions` / `.quick-action-card`** — dashboard shortcut
  tiles (Saved, History, Profile, Browse Lessons), 2-up on mobile.
- **`.profile-page` / `.profile-section` / `.profile-summary`** —
  the profile page's three cards (Account Information, Change
  Password, Activity Summary).
- **`.tabs__list` / `.tabs__tab` / `.tabs__panel`** — accessible tabs
  (`role="tablist"`/`"tab"`/`"tabpanel"`, arrow-key navigation,
  `initAccountTabs()` in `main.js`). Currently used on Saved Resources
  for Videos/PDFs; written generically enough for reuse elsewhere via
  a `[data-tabs]` wrapper.
- **`.saved-card` / `.saved-card__remove`** — an overlay "Remove"
  button on each Saved Resources card. Posts to the same
  `eduplatform_toggle_bookmark` nonce action / `toggle_bookmark` value
  the existing single-page bookmark button (`bookmark-button.php`,
  Module 9) already uses.
- **`.history-group` / `.history-group__label` / `.history-card`**
  (+ `__thumb`, `__body`, `__title`, `__meta`, `__side`) — History's
  grouped timeline. Grouping is positional (first 5 / rest), not
  calendar-based — see `CHANGELOG.md`'s Module 12D "Known limitation"
  note for why.
- **`.empty-state--card`** — icon + copy + optional action button,
  used wherever Module 9's plain-text `.empty-state` previously stood
  alone (dashboard's three sections, Saved Resources per tab, History).

All of the above are additive on top of Module 9's existing
`.account-form-wrapper`, `.btn*`, `.form-*`, `.stat-item`,
`.progress-bar`, `.dashboard__*`, and `.notice-list*` — none of those
were redefined, only reused.

## Module 12F — Final UX, Performance, Accessibility & QA components

- **`.skeleton` / `.skeleton-text` / `.skeleton-circle` / `.skeleton-card`**
  (`assets/css/skeleton.css`) — generic shimmer placeholder utilities.
  **No current call site in this theme** — every archive/dashboard/
  search page renders fully server-side on page load, so nothing needs
  a JS-driven loading state today. Shipped now so a future AJAX-driven
  module (filtered results, a paginated widget) can reuse a shimmer
  that already matches the design system instead of inventing one.
  Use `.skeleton-text:last-child` for a naturally shorter final line
  in a text block; `.skeleton-card` wraps a card-shaped placeholder
  (its own shimmer disables the inner `.card-media`'s so only the
  outer shape shimmers, not two overlapping animations).
- **Media-placeholder shimmer (live)** — `.card-media`, `.aspect-video`,
  `.aspect-square`, `.grade-hero__media`, `.subject-hero__media`,
  `.teacher-hero__media`, `.history-card__thumb` now shimmer instead of
  sitting on a flat gray background while their image loads. No markup
  change anywhere — this is a background-only override in
  `skeleton.css`, loaded after `media-system.css`. A `.card-media--fallback`
  element (the "no image at all" terminal state, not a loading state)
  opts back out to a flat background so it doesn't imply the fallback
  is still loading.
- **`.back-to-top`** (`footer.php`, `data-back-to-top`,
  `initBackToTop()` in `main.js`) — fixed bottom-right button, appears
  past one viewport of scroll, smooth-scrolls to `#masthead` and moves
  focus there (instant jump under `prefers-reduced-motion`). Inert
  without JS — safe to leave in the footer template unconditionally.
- **`.alert__dismiss`** (`data-alert-dismissible` wrapper +
  `initAlertDismiss()` in `main.js`) — optional close button for an
  `.alert`. Opt in by wrapping the existing `<div class="alert ...">`
  in `<div data-alert-dismissible>` and adding
  `<button type="button" class="alert__dismiss">` with an icon inside.
  Currently used only by `inc/auth-handlers.php`'s GET-param status
  message (login/register/forgot-password/dashboard/profile). Without
  JS the alert just has an inert button — never rely on this to
  actually hide anything the user needs to act on.
- **`.footer-social__link`** — icon-only footer social link (icon from
  `eduplatform_icon()`, accessible name from a single
  `.screen-reader-text` span — see `CHANGELOG.md`'s Module 12F entry
  for the double-announcement bug this replaced).
- **Card thumbnail hover** — `.card-media img` scales subtly on
  `.card:hover`/`.card:focus-within`. Automatic on every existing
  `.card`; no markup change needed.
- **Primary nav underline** — `.primary-nav > ul > li > a` gets an
  animated underline on hover/`.current-menu-item` instead of the
  browser-default underline. Scoped to top-level links only —
  dropdown (`.sub-menu`) links are unaffected.
- **`.form-control:disabled` / `[readonly]`** — dimmed background +
  `cursor: not-allowed`, matching every other form state
  (`.form-control.is-invalid`, `:focus`) already documented above.

New icons registered in `inc/icons.php` for the above:
`close`, `chevron-up`, `facebook`, `youtube`, `twitter`, `tiktok`.
