# SEO, Discoverability & PWA Foundation

Module 13C. Everything here is implemented natively in the theme — no
Yoast SEO, Rank Math, All in One SEO, or PWA plugin is installed or
required.

## Settings

**Settings -> EduPlatform SEO**

| Field | Purpose |
|---|---|
| Default Meta Description | Fallback description for the homepage and any page with no excerpt/content to summarize from. |
| Default Share Image URL | Open Graph / Twitter image fallback when a page has no featured image. |
| Twitter / X Handle | Powers `twitter:site` (and `twitter:creator` on Teacher pages). |
| Facebook Page URL | Reserved for future `sameAs`/verification use; Facebook sharing itself just reads Open Graph tags, which need no separate configuration. |
| Enable Indexing | Master switch. Off = sitewide `noindex,nofollow` + `robots.txt: Disallow: /`. |
| Enable XML Sitemap | Off = `/sitemap_index.xml` and all `/sitemap-*.xml` URLs 404. |
| Enable Structured Data | Off = no JSON-LD is printed anywhere. |
| Theme Color / Background Color | Feed `manifest.json`, the browser `theme-color` meta tag, and `msapplication-TileColor`. |
| Safari Pinned Tab Color | Captured for a future `mask-icon` SVG asset; not yet output anywhere (see Known Limitations in CHANGELOG.md). |

Site Title and Tagline still come from **Settings -> General**, as
before. Favicons still come from **Appearance -> Customize -> Site
Identity -> Site Icon**, as before — this module reuses that image; it
doesn't replace it.

## Metadata

- `<title>`: still WordPress core's title-tag output
  (`add_theme_support('title-tag')`). Module 13C only enriches it via
  `document_title_parts` — Video Lesson, PDF Note, Assignment, and
  Question Bank titles get their Subject appended (`Chapter 3 Notes –
  Compulsory Math`) when the post has a `subject_area` term.
- Meta description priority: `_eduplatform_meta_description` post meta
  (future-compatible custom field — no UI writes to it yet) → manual
  excerpt → trimmed/stripped post content → site default.
- Canonical URL: singular posts/pages still use core's own
  `rel_canonical()`. Archive, taxonomy, and search pages get a
  canonical tag from this module, including a `/page/N/` suffix on
  paginated archives.
- `robots` meta: layered onto the same `wp_robots` filter Module
  10/13A already used for the account pages — never overrides it, only
  adds the sitewide Enable Indexing switch and 404 handling.

## Social Sharing

- Open Graph (`og:site_name`, `og:type`, `og:title`, `og:description`,
  `og:url`, `og:image`, `og:locale`) on every page **except** single
  Video Lessons, which keep their existing Open Graph tags from
  `inc/video-schema.php` (Module 5) untouched.
- Twitter Cards (`summary_large_image` when an image is available,
  `summary` otherwise) on **every** page, including Video Lessons —
  `inc/video-schema.php` never added Twitter support, so there's
  nothing to skip there.
- Share image priority: featured image → Default Share Image setting →
  custom logo.

## Structured Data (Schema.org JSON-LD)

| Type | Where |
|---|---|
| `EducationalOrganization` | Every page |
| `WebSite` + `SearchAction` | Front page only |
| `BreadcrumbList` | Every non-front page (reuses the same trail `inc/breadcrumbs.php` renders visibly) |
| `Course` | Single Subject |
| `Article` | Single News |
| `Person` | Single Teacher |
| `CreativeWork` | Single PDF Note |
| `VideoObject` | Single Video Lesson — **still handled by `inc/video-schema.php`** (Module 5); not duplicated here |

Validate with Google's [Rich Results Test](https://search.google.com/test/rich-results)
once deployed — this was not run in this session (no live URL to test).

## Sitemap

- `/sitemap_index.xml` lists one sub-sitemap per content type that has
  at least one published item: Pages, Posts, Grades, Subjects, Video
  Lessons, PDF Notes, Teachers, News.
- Each `/sitemap-{type}.xml` paginates into `-2.xml`, `-3.xml`, etc.
  past 1,000 URLs.
- Excluded: the account pages (`/login/`, `/register/`,
  `/forgot-password/`, `/dashboard/`, `/profile/`, `/saved/`,
  `/history/`, `/verify-email/`) and any content type not in the list
  above (Assignments, Question Banks, Notices, Events, Downloads,
  Testimonials, the private Hero Slide CPT).
- Referenced from `robots.txt` automatically when Enable XML Sitemap
  is on.

## robots.txt

Dynamically filtered (core's own `robots_txt` filter — no static file
is written, so it never shadows a host-level `/robots.txt`). Blocks
`/wp-admin/` and the account-page slugs, discourages indexing of
internal search results, and points at the sitemap index.

## PWA Foundation

- `/manifest.json`: name, short name, description, icons (192/512,
  sourced from the existing Site Icon via `get_site_icon_url()`), theme
  color, background color, `display: standalone`. Generated live from
  Settings -> General / Customizer / Settings -> EduPlatform SEO — no
  static file to keep in sync.
- `<link rel="manifest">`, `theme-color`, `msapplication-TileColor`,
  and `apple-mobile-web-app-*` meta tags in `<head>`.
- **Foundation only**: no service worker, no offline caching, no
  install-prompt handling. Explicitly out of scope for this module.

## Regression Checklist

Run through this after deploying, on a real site:

- [ ] View source on Homepage / a Grade / a Subject / a Video Lesson /
      a Teacher / a News article / a PDF Note — confirm unique
      `<title>` and `<meta name="description">` on each.
- [ ] Confirm `/sitemap_index.xml` loads and each linked sub-sitemap
      loads.
- [ ] Confirm `/robots.txt` loads and references the sitemap.
- [ ] Confirm `/manifest.json` loads as valid JSON.
- [ ] Confirm `og:image` renders in Facebook's Sharing Debugger /
      Twitter's Card Validator for a page with a featured image and
      one without.
- [ ] Run a Subject, News, and Teacher page through Google's Rich
      Results Test.
- [ ] Confirm `/dashboard/`, `/login/`, `/register/`, etc. are absent
      from the sitemap and carry `noindex` + are `Disallow`ed in
      robots.txt.
- [ ] **Report whether Google Search Console validation was actually
      performed — if not, that step remains NOT VERIFIED.**
