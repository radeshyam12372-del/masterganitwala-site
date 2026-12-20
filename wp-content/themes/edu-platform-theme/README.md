# EduPlatform WordPress Theme

A production-ready, minimal, Udemy-inspired custom WordPress theme built
for a content-heavy educational platform (grades, subjects, videos, PDF
notes, question banks, notices, news, teachers, testimonials, events,
downloads).

This is **Version 3.5.0 — Production Release 1.0** (see
`RELEASE_NOTES.md`), the result of an incremental, multi-module build
(Modules 1 through GRAND FINAL). See the project root documentation for
full context:

- `PROJECT_CONTEXT.md` — project background, stakeholders, environment
- `EDU_PLATFORM_MANIFEST.md` — product vision, feature scope, design philosophy
- `DATABASE_STRUCTURE.md` — CPTs, taxonomies, and their relationships
- `COMPONENT_LIBRARY.md` — every UI component and its CSS classes
- `FILE_INDEX.md` — what every file in this theme does
- `CHANGELOG.md` — module-by-module history
- `VERSION_HISTORY.md` — condensed version table
- `RELEASE_NOTES.md` — Production Release 1.0 summary
- `TODO.md` — what's next
- `DEPLOYMENT.md` — hosting, domain, SSL, Cloudflare, production setup
- `BACKUP.md` — backup strategy & disaster recovery
- `TROUBLESHOOTING.md` — common issues by symptom
- `ADMIN_MANUAL.md` — for the person running the site day-to-day
- `DEVELOPER_GUIDE.md` — orientation for a developer extending the theme
- `USER_GUIDE.md` — for students using the site
- `SECURITY.md`, `EMAIL_SYSTEM.md`, `SEO.md`, `PERFORMANCE.md`,
  `ANALYTICS.md`, `DEMO_IMPORTER.md` — per-module deep dives

## Requirements

- WordPress 6.4+
- PHP 8.0+
- Advanced Custom Fields (Free version — 6.8.7+ verified; no PRO
  fields are used anywhere in this theme, see `DEMO_IMPORTER.md`)

## Folder structure

```
edu-platform-theme/
├── style.css                 (required WP theme header + minimal reset)
├── functions.php              (bootstrap only — loads inc/ modules)
├── header.php / footer.php / sidebar.php
├── index.php / front-page.php / page.php / single.php / archive.php
├── search.php / 404.php / comments.php / searchform.php
├── screenshot.png
├── inc/                       (all feature logic, one concern per file)
├── template-parts/            (reusable partials, e.g. content.php)
├── assets/
│   ├── css/                   (design-tokens, base, layout, components)
│   └── js/                    (vanilla JS, no framework dependency)
└── languages/                 (.pot / .mo translation files)
```

## Design philosophy

Minimal, clean, whitespace-first — inspired by Udemy. No gradients, no
glassmorphism, no neumorphism. All visual decisions are expressed as
CSS custom properties in `assets/css/design-tokens.css` — components
never hard-code raw color/spacing values.

## What Module 1 deliberately does NOT include

Per the Module 1 scope, no homepage sections, grade pages, subject
pages, video pages, PDF pages, notice pages, or news pages are built
yet. `front-page.php` exists as a structural placeholder only. These
arrive in later modules, which extend this foundation — they do not
replace it.

## Coding standards

WordPress Coding Standards (PHPCS `WordPress` ruleset), full escaping
on output (`esc_html`, `esc_attr`, `esc_url`, `wp_kses_post`), full
sanitization on input, and i18n-ready strings using the `eduplatform`
text domain throughout.
