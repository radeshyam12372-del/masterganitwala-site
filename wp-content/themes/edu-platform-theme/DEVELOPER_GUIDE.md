# DEVELOPER GUIDE

Orientation for a developer picking up this theme — not an admin manual
(see `ADMIN_MANUAL.md` for that).

## 1. Start here

- `PROJECT_CONTEXT.md` — project background, non-negotiable working
  agreements (read this first — completed modules are final and are
  extended, not rewritten), environment/dependencies, module history.
- `FILE_INDEX.md` — what every file in the theme does, one line each.
- `DATABASE_STRUCTURE.md` — every CPT, taxonomy, and ACF field group,
  and how they relate.
- `COMPONENT_LIBRARY.md` — every UI component and its CSS classes.
- `CHANGELOG.md` — full module-by-module history, file-by-file.

## 2. Architecture

`functions.php` is bootstrap-only — it requires every file under `inc/`
in a documented, alphabetized-by-concern load order (setup → assets →
content model → presentation helpers → security → email → analytics).
**Never add feature logic directly to `functions.php`** — add a new
file under `inc/` and require it there, in the correct position
relative to what it depends on (each existing entry has an inline
comment noting load-order dependencies, e.g. `analytics-settings.php`
must load before every other `analytics-*.php` file).

Templates follow standard WordPress template hierarchy
(`archive-{cpt}.php`, `single-{cpt}.php`, `page-{slug}.php`) — no custom
routing layer.

## 3. Coding standards

WordPress Coding Standards (PHPCS `WordPress` ruleset), full output
escaping (`esc_html`, `esc_attr`, `esc_url`, `wp_kses_post`), full input
sanitization, i18n-ready strings under the `eduplatform` text domain.
All local variables in `inc/` files are prefixed `$eduplatform_` to
avoid collisions given the file-per-concern structure — follow this
convention in any new file.

## 4. The project's working agreements (do not violate these)

From `PROJECT_CONTEXT.md` §2:

- This is production code, not a prototype — every change should be
  reviewed, production-quality code.
- Completed modules are final. Extend them; don't rewrite or replace
  them unless a module is explicitly reopened by name.
- Every admin-manageable content type must eventually be fully editable
  from wp-admin without touching code.
- Update the relevant `.md` doc(s) at the end of any change — not
  retroactively, not skipped.

## 5. Environment & config layer

`inc/environment.php` (GRAND FINAL module) is the place to check "what
environment am I in" — `eduplatform_get_environment()`,
`eduplatform_is_production()`, `eduplatform_is_local_or_staging()`. Use
these in any new module that needs environment-aware behavior instead
of re-deriving it from `$_SERVER['HTTP_HOST']` or similar.

## 6. Testing constraints in this environment

No live WordPress/MySQL/browser environment has been available for any
module to date (see the "Known limitations / NOT VERIFIED" section in
`SECURITY.md`, `ANALYTICS.md`, `DEPLOYMENT.md`, and `BACKUP.md`).
Verification has consistently meant: brace/parenthesis balance checks,
grep-verifying every hook/action name against where it's actually
fired, function-name collision checks, and diffing changed files to
confirm the intended change is the *only* change. Follow the same
discipline for new work, and mark anything genuinely untested as **NOT
VERIFIED** rather than implying it was.

## 7. Where to add things

| Adding... | Goes in |
|---|---|
| A new content type | `inc/custom-post-types.php` + `inc/acf-fields.php` + `inc/custom-taxonomies.php` if it needs one, then templates + `DATABASE_STRUCTURE.md` |
| A new setting | A new/existing `inc/{feature}-settings.php`, loaded before any file that reads it |
| A new admin dashboard tab | `inc/analytics-dashboard.php`'s existing tab-registration pattern |
| A new template helper | `inc/template-tags.php` |
| A new environment-aware behavior | Check `inc/environment.php`'s helpers first |

## 8. Documentation package

The full doc set, one file per concern: `README.md`,
`EDU_PLATFORM_MANIFEST.md`, `PROJECT_CONTEXT.md`, `FILE_INDEX.md`,
`DATABASE_STRUCTURE.md`, `COMPONENT_LIBRARY.md`, `CHANGELOG.md`,
`TODO.md`, `SECURITY.md`, `EMAIL_SYSTEM.md`, `SEO.md`, `PERFORMANCE.md`,
`ANALYTICS.md`, `DEMO_IMPORTER.md`, `DEPLOYMENT.md`, `BACKUP.md`,
`TROUBLESHOOTING.md`, `RELEASE_NOTES.md`, `VERSION_HISTORY.md`,
`ADMIN_MANUAL.md`, `DEVELOPER_GUIDE.md`, `USER_GUIDE.md` (this list is
also in `README.md`).
