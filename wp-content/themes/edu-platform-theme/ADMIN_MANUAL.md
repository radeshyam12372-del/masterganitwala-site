# ADMIN MANUAL

For the person running the site day-to-day from wp-admin — not a
developer manual (see `DEVELOPER_GUIDE.md` for that).

## 1. Managing content

Every content type is a normal wp-admin post type — Grades, Subjects,
Videos, PDF Notes, News, Notices, Teachers, and the rest listed in
`EDU_PLATFORM_MANIFEST.md`. Add/edit them exactly like a WordPress Post:
title, content, featured image, and the type's own fields (grouped
under an "ACF" box on the edit screen — e.g. a Video Lesson has a
provider/URL field, a Teacher has designation/qualification/contact
fields).

Grades, Subjects, and other taxonomy-backed relationships are set from
the same edit screen (a checkbox/select list in the sidebar) — no
separate step.

## 2. Settings screens

All under **Settings** in the wp-admin sidebar:

| Screen | Controls |
|---|---|
| EduPlatform Email | SMTP connection, From/Reply-To address, admin notification recipient, Send Test Email |
| EduPlatform SEO | Search Console verification tag, sitewide meta defaults |
| EduPlatform Analytics | GA4 Measurement ID, master on/off switch, "Exclude Logged-in Admins" |
| EduPlatform Security | Turnstile site/secret keys, login rate-limit threshold |

## 3. Analytics Dashboard

**Settings → EduPlatform Analytics Dashboard** (also summarized as a
widget on the main wp-admin Dashboard): seven tabs — Overview, Content
Insights, Search Analytics, Student Insights, Activity Timeline,
Security Events, Email Analytics. Export any of them to CSV from the
same screen.

## 4. Demo Importer

**Tools → EduPlatform Demo Importer** — one-click sample content for
evaluation, testing, or screenshots. See `DEMO_IMPORTER.md` for exact
content counts and how to reset it. Do not run this on a live site with
real student data unless you specifically want to add sample content
alongside it — it does not delete existing content, but review
`DEMO_IMPORTER.md` first.

## 5. Managing students

Student accounts appear as normal WordPress Users with the "Student"
role (`inc/student-role.php`, Module 9) — they cannot access wp-admin.
A student's bookmarks/history/progress live under the hood and surface
on their own Dashboard page; there is no admin screen to view another
student's saved items directly (by design — see `ANALYTICS.md` §8 on
privacy).

## 6. Required pages

Eight WordPress Pages must exist with these exact slugs (created once,
content can stay blank): `register`, `login`, `forgot-password`,
`dashboard`, `profile`, `saved`, `history`, `verify-email`. Each
`page-{slug}.php` template renders automatically once the Page exists.
Do not delete or rename these Pages.

## 7. Before going live

Run through `DEPLOYMENT.md` §18 (installation wizard) and §17 (release
validation checklist).

## 8. If something breaks

Check `TROUBLESHOOTING.md` first — it's organized by symptom.
