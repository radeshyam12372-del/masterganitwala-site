# EDU PLATFORM MANIFEST

## Vision

A premium educational platform where an administrator with no coding
knowledge can manage the entire site's content — hero banners, grades,
subjects, videos, PDF notes, assignments, question banks, notices,
news, teachers, testimonials, events, and downloads — entirely from
the WordPress Admin Panel.

## Reference & differentiation

**Reference site:** https://rakeshghimire.com.np/ — a Nepali teacher's
educational content site. It demonstrates real demand for this kind of
content (curriculum documents, question paper collections, simulation
files, teacher training material, videos) but has clear UX gaps: dense
un-grouped navigation, a generic slider with no clear CTA, unfilled
footer placeholders, and no structured way to browse by grade/subject.

**This platform differentiates by:**
- Structuring content around **Grade → Subject → Resource** rather
  than a flat page-per-item navigation
- A single, consistent card-based visual language (Udemy-style) instead
  of ad hoc post formatting
- Real search/filter by grade, subject, and topic (built on taxonomies,
  not manual link lists)
- A clean, whitespace-first visual design with a real design system
  instead of theme-default styling

## Content types (full scope — built incrementally across modules)

| Content type | Purpose | Module 1 status |
|---|---|---|
| Hero Banners | Homepage slider, admin-manageable | CPT registered (`hero_slide`), no front-end yet |
| Grades | Class 8 / 9 / 10 etc. | CPT + taxonomy registered |
| Subjects | Compulsory Math, Optional Math, Science, etc. | CPT + taxonomy registered |
| Videos | Lesson videos per grade/subject | CPT registered |
| PDF Notes | Downloadable notes per grade/subject | CPT registered |
| Assignments | Homework/practice sets | CPT registered |
| Question Banks | Past papers / practice questions | CPT registered |
| Notices | Short announcements | CPT registered |
| News | Longer-form articles/updates | CPT registered |
| Teachers | Staff profiles | CPT registered |
| Testimonials | Student/parent quotes | CPT registered |
| Events | Trainings, exams, workshops | CPT registered |
| Downloads | General downloadable files | CPT registered |

## Design philosophy

- **Inspiration:** Udemy — minimal, clean, elegant, generous whitespace,
  strong typographic hierarchy, restrained color use.
- **Explicitly avoided:** gradients, glassmorphism, neumorphism, drop-
  shadow-heavy "card soup," decorative clutter.
- **Color:** near-black text on white surfaces; a single brand blue
  reserved for links and primary actions; semantic colors (success/
  warning/danger/info) reserved strictly for status, never decoration.
- **Typography:** system font stack for performance (no webfont
  request blocking first paint) with a dedicated Devanagari fallback
  for Nepali-language content, since the reference site and much of
  the expected content is bilingual (Nepali/English).

## Non-goals (explicitly out of scope for this platform)

- No e-commerce / paid-course checkout in Module 1–scope planning
  (may be considered in a later phase, not assumed here)
- No native mobile app
- No custom LMS quiz-grading engine — Question Banks are informational/
  downloadable content, not an interactive quiz system, unless a future
  module explicitly redefines this
