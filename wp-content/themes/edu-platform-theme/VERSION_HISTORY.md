# VERSION HISTORY

Condensed module-by-module version table. See `CHANGELOG.md` for full
per-module detail (file-by-file changes, rationale, regression notes).

| Version | Module | Summary |
|---|---|---|
| 1.0.0 | Module 1 | Theme foundation — base templates, design system, CPTs/taxonomies/ACF planning, no front-end content yet |
| — | Module 2 | Dynamic homepage — hero, grade grid, featured subjects/videos/notes, notices, news, teachers, stats, testimonials, CTA |
| 1.2.0 | Module 3 | Grade archive/single pages |
| 1.3.0 | Module 4 | Subject archive/single pages |
| 1.4.0 | Module 5 | Video Library system |
| 1.5.0 | Module 6 | PDF Notes system |
| 1.6.0 | Module 7 | News & Notices system |
| 1.7.0 | Module 8 | Teacher system |
| 1.8.0 | Module 9 | Student account system — register/login/dashboard/profile/saved/history |
| 1.9.0 | Module 10 | Final engineering, QA & hardening pass |
| 2.0.0 | Module 11 | Demo Importer & sample content |
| 2.0.1 | Module 11.1 | ACF Free compatibility correction |
| 2.1.0 | Module 12A | Frontend design system & UI foundation |
| 2.2.0 | Module 12B | Homepage frontend redesign |
| 2.3.0 | Module 12C | Content & archive frontend |
| 2.4.0 | Module 12D | Student experience frontend |
| 2.5.0 | Module 12E | Visual identity & media system |
| 2.6.0 | Module 12F | Final UX, performance, accessibility & QA |
| 3.0.0 | Module 13A | Security & authentication hardening |
| 3.1.0 | Module 13B | SMTP, email system & notification infrastructure |
| 3.2.0 | Module 13C | SEO, discoverability & PWA foundation |
| 3.3.0 | Module 13D | Production performance engine |
| 3.4.0 | Module 13E | Analytics, monitoring & admin insights |
| **3.5.0** | **GRAND FINAL** | **Production deployment, launch, backup, Cloudflare, documentation & Release 1.0** |

## GRAND FINAL module (v3.5.0) — what's new

- `inc/environment.php` — environment detection (local/staging/production)
  and centralized production-config reference, additive to every prior
  module.
- `inc/monitoring.php` — 404 logging (shared sink with `inc/security-log.php`)
  and a `/wp-json/eduplatform/v1/health` uptime-check endpoint.
- `DEPLOYMENT.md`, `BACKUP.md`, `TROUBLESHOOTING.md`, `RELEASE_NOTES.md`,
  `ADMIN_MANUAL.md`, `DEVELOPER_GUIDE.md`, `USER_GUIDE.md` — new
  documentation.
- No existing CPT, taxonomy, ACF field, authentication, email,
  dashboard, importer, analytics, SEO, caching, or frontend logic was
  renamed, rewritten, or broken — see `PROJECT_CONTEXT.md`'s
  non-negotiable working agreements.
