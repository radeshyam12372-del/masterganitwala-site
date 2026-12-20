# PERFORMANCE

Module 13D — Production Performance Engine (v3.3.0). Companion to
`SECURITY.md`, `EMAIL_SYSTEM.md`, and `SEO.md`: one topic-specific doc
per infrastructure concern, referenced from `PROJECT_CONTEXT.md` and
`CHANGELOG.md` rather than duplicated there.

## 1. Scope

Performance and production-optimization only. No CPT, taxonomy, ACF
field, authentication, dashboard, importer, or SEO logic was renamed
or restructured. No caching/optimization/image plugin was installed —
everything below lives in the theme, per this module's non-negotiable
rules.

## 2. Audit summary (Step 1)

What was actually inspected before any change (file sizes and
`grep`-based query audit, not a Lighthouse run — see §7):

| Area | Finding |
|---|---|
| CSS | 6 files, dependency-chained (`design-tokens` → `base` → `layout` → `components` → `media-system` → `skeleton` → theme `style.css`). Five are small (3.7–7.9 KB); `components.css` is 61 KB as a single design-system file. No duplicate stylesheet enqueues, no unused framework (no Bootstrap/Tailwind build), no `!important` audit issues found beyond what was already flagged in Module 12F. |
| JS | One file, `assets/js/main.js` (17 KB), vanilla, already deferred, already split into named `init*()` functions with early-return guards when their markup isn't on the page. No duplicate listeners found; no third-party JS library loaded by the theme itself. |
| Fonts | Zero web-font requests. `--font-family-base`/`--font-family-heading` are a system-font stack; `--font-family-devanagari` falls back to OS-installed "Noto Sans Devanagari" with no `@font-face`/Google Fonts `<link>` anywhere. Step 9 (font optimization) has nothing to do here — flagged as **already optimal**, not skipped. |
| Images | `set_post_thumbnail_size()` + 4 registered sizes (`eduplatform-hero` 1600×900, `-card` 480×270, `-thumb`/`-avatar`) already in place — WordPress core generates `srcset`/`sizes` automatically for any image inserted at a registered size, and core's own lazy-loading (`loading=lazy`) was already active with an existing above-the-fold exemption for the hero. |
| Database queries | **8 separate uncached `WP_Query` calls fire on every single homepage load** (hero slider, grade grid, featured subjects, featured teachers — up to 2 queries, latest videos, latest PDF notes, latest news reusing the same renderer, notices strip, testimonials) plus 4 `wp_count_posts()` calls for the stats bar. This was the single largest real finding — see §3. |
| Video embeds | Single Video Lesson pages render a live `youtube-nocookie.com`/`player.vimeo.com` `<iframe>` immediately, always above the fold, so `loading="lazy"` on it was never actually deferring anything. |
| Asset versioning | Already correct — `eduplatform_asset_version()` in `inc/enqueue-scripts.php` uses `filemtime()`, so Step 17 needed no change (documented, not re-implemented). |
| Head clutter | Emoji scripts, shortlink, adjacent-post rel links, and the oEmbed script on non-video/post templates were already removed in the Module 1 performance foundation (`inc/performance.php`). Nothing new to remove there. |

## 3. Transient query cache (Steps 7, 8, 16)

New file: `inc/query-cache.php`, loaded right after `inc/performance.php`
and before `inc/homepage-sections.php` (the only current consumer).

**What's cached:** the matching **post-ID list** (and nothing else) for
a query — not post objects, not rendered HTML. The expensive part of
these queries is the `WHERE`/`JOIN`/`ORDER BY` work (menu_order sorts,
`meta_query` on ACF fields, etc.); once the ID list is known,
rehydrating those specific posts by primary key
(`eduplatform_query_from_cached_ids()`) is a cheap, always-fresh
lookup — so a title edit, a new featured image, or an excerpt change
shows up immediately with **no invalidation needed for that**, because
the post itself was never cached.

**Cache keys** are salted with a per-post-type "generation" counter
(a small autoloaded option, `eduplatform_cache_gen_{post_type}`).
Publishing, trashing, restoring, or deleting a post bumps only that
post type's counter (hooked generically off `save_post` /
`trashed_post` / `untrashed_post` / `before_delete_post`, filtered
through `get_post_type()`), which orphans every transient derived from
the old generation. Nothing is actively deleted — orphaned transients
just expire on their own TTL (15 minutes) — so **one save never
broad-flushes another post type's cache**, satisfying Step 16 as
written.

**Where it's used:** every public homepage section
(`template-parts/homepage/*.php`) and nowhere else. The student
dashboard, history, bookmarks, and profile pages were **not** touched
— they still query live on every request, per this module's Step 7/14
instruction to never cache logged-in/personalized data.

**Known gap, by design:** the Featured Teachers section's
`meta_query` on the `teacher_featured` ACF checkbox is covered by the
generic `save_post` hook for ordinary edits (ACF saves through
`save_post` too), but a raw `UPDATE wp_postmeta` that bypasses
`save_post` entirely (direct SQL, some third-party importers) would
not trigger an immediate refresh — it self-heals within the 15-minute
TTL. This is called out rather than silently accepted.

**Stats bar:** `template-parts/homepage/platform-statistics.php`
wraps its four `wp_count_posts()` calls in one combined transient
keyed off the combined generation of the four post types involved,
for the same reason — `wp_count_posts()` is cached in WordPress's
*object* cache, which without a persistent object cache (Redis/
Memcached — not assumed by this theme) is request-scoped only and
still hit the DB on every load.

## 4. Image & hero optimization (Steps 4, 5, 6)

- `decoding="async"` is now set on every attachment image via the
  `wp_get_attachment_image_attributes` filter (`inc/performance.php`),
  including the eager, above-the-fold hero image — async decoding
  keeps a large image from blocking the main thread even when it
  isn't lazy-loaded.
- **Hero preload:** a `<link rel="preload" as="image" fetchpriority="high">`
  is now emitted in `<head>` (priority 1, before other resource hints)
  for the front page's first *enabled* hero slide image, using the
  same cached ID lookup the hero slider template already performs —
  same transient, so this adds no extra query. The slider itself
  already marked that image `loading="eager" fetchpriority="high"`;
  the gap was that the browser couldn't discover it until HTML
  parsing reached that point in the body. This is the concrete LCP
  fix from this module.
- Lazy loading for below-the-fold cards, teacher/subject/grade grids,
  and content lists was already core-default (`loading="lazy"` on any
  image not exempted by the Module 1 above-the-fold filter) and is
  unchanged — no new lazy-loading code was needed there, it already
  worked correctly.
- Responsive `srcset`/`sizes`/width/height attributes are unchanged —
  they were already correct, generated by WordPress core from the
  registered image sizes in §2.

## 5. Video facade / lite embed (Step 12)

New: `eduplatform_get_video_facade_html()` in `inc/video-providers.php`,
used by `template-parts/video/hero.php` in place of the plain embed for
YouTube/Vimeo sources with a usable thumbnail.

- Renders the **existing** derived thumbnail
  (`eduplatform_get_video_thumbnail_url()` — untouched, so Module 12B's
  featured-image → YouTube-CDN-thumbnail → fallback preference order is
  unchanged) with a play button overlay.
- The real `<iframe>` HTML is stashed inside an inert `<template>` tag
  — not in the live DOM, so the browser does not fetch it — and swapped
  in by `initVideoFacade()` (`assets/js/main.js`) on click or
  Enter/Space when the facade has keyboard focus.
- A `<noscript>` fallback renders the real embed unconditionally, so
  the video stays reachable with JS disabled and stays crawlable —
  the existing `VideoObject` Schema.org markup (`inc/video-schema.php`,
  Module 5) already points at the same source URL regardless.
- Self-hosted (`<video>`) sources are **not** faceded — a native
  `<video preload="metadata">` only fetches a small header up front,
  not the whole file, so there's no third-party-JS cost to defer in
  the first place.
- Accessibility (Step 18): the facade is a real `tabindex="0"
  role="button"` element with an `aria-label` naming the video,
  responds to both click and keyboard activation, and gets the
  theme's shared `:focus-visible` ring
  (`assets/css/media-system.css`). The reduced-motion media query
  keeps the hover/focus color change but drops the scale transform.

## 6. Resource hints (Step 10)

- `<link rel="preconnect">` for `youtube-nocookie.com` and
  `player.vimeo.com` is added **only** on singular Video Lesson pages
  (`is_singular( 'video_lesson' )`) — not sitewide, per Step 10's
  "avoid unnecessary hints." Most pages never load a video embed, so a
  sitewide preconnect would just cost a wasted DNS/TLS handshake.
- The pre-existing, currently-disabled Google Fonts
  `wp_resource_hints` filter in `inc/enqueue-scripts.php` is
  unchanged — still correctly gated off, since §2 confirmed no Google
  Fonts are loaded.

## 7. Core Web Vitals — what changed vs. what's NOT VERIFIED

**Changed, with a specific mechanism:**
- LCP: hero image preload (§4) removes the "browser discovers the
  image late" gap for the front page's largest above-the-fold
  element.
- INP / main-thread cost on Video Lesson pages: the facade (§5)
  removes an always-loaded third-party iframe's JS execution from the
  initial page load entirely, deferring it to user interaction.
- TTFB-adjacent (server response composition time): the transient
  cache (§3) removes 8 uncached queries + 4 count queries from every
  homepage response after the first cache-warming request.
- CLS: no change was made here because none was needed —
  `set_post_thumbnail_size()`/`add_image_size()` already give every
  themed image explicit dimensions, and the facade's poster `<img>`
  fills the same `.video-player` box the real `<iframe>` already
  filled (`position:absolute; inset:0` in both cases), so swapping one
  for the other does not shift layout.

**NOT VERIFIED — no Lighthouse run, no real numbers reported:**
this session has no browser and no live WordPress/MySQL/hosting
environment (same constraint as every prior module — see
`CHANGELOG.md`'s Module 12F and 13C entries), so there is no before/
after Lighthouse, PageSpeed Insights, or WebPageTest score to report.
Every claim above is a description of a specific, inspectable
mechanism (a query that no longer runs, a request that starts
earlier, an iframe that no longer loads by default), not a measured
score. Treat the numeric improvement as **unknown until measured on a
real staging site** — this doc will be updated with real numbers once
that's possible, not before.

## 8. Explicitly deferred (not done this module, and why)

- **Critical-CSS extraction / above-the-fold CSS inlining.** Doing
  this safely needs either a build-time tool or per-template
  measurement of what's actually above the fold on real content —
  neither is available in this environment, and a hand-rolled split
  risks a flash-of-unstyled-content regression the spec explicitly
  says to avoid ("preserve design"). `components.css` staying one
  61 KB file is a known, understood tradeoff, not an oversight.
- **Conditionally dequeuing `media-system.css`/`skeleton.css`
  per-template.** Both are referenced from enough different template
  parts (image fallbacks, loading placeholders) that auditing every
  call site to prove a template never needs them was judged too high
  a regression-risk-to-benefit ratio for this pass, given neither file
  is large (7.9 KB / 4 KB).
- **WebP conversion pipeline.** WordPress 6.4+ (this theme's stated
  minimum) already auto-generates WebP sub-sizes for JPEG uploads via
  `image_editor_output_format` core behavior on hosts with the GD/
  Imagick WebP support compiled in — enforcing this further would mean
  either a new settings UI (scope creep for a performance-only module)
  or assuming a specific image library is present on the eventual
  host, which contradicts this theme's own "don't assume a specific
  host" documentation convention (see `inc/performance.php`'s existing
  CDN notes).

## 9. Regression checklist (Step 19)

No live WordPress/MySQL/browser environment was available in this
session (same constraint noted in every prior module's Changelog
entry). A PHP CLI was **not** available this time either — unlike
Module 13C, `apt-get install php-cli` failed on a `404` from the
Ubuntu package mirror in this sandbox, so `php -l` could not be run
this session. Verification performed instead:

- Every new/edited file's braces, parentheses, and `<?php`/`?>` tag
  counts were checked programmatically for balance (all clean).
- Every edited homepage template part was read in full, before and
  after, to confirm the replacement query produces the same shape of
  result the original did (same `post_type`, `posts_per_page`,
  `orderby`/`order`, and post-processing logic untouched).
- `eduplatform_get_video_facade_html()`'s fallback path
  (`return ''`) was traced to confirm `template-parts/video/hero.php`
  correctly falls through to the original plain-embed / thumbnail-only
  behavior for self-hosted videos and any video with no derivable
  poster — i.e., the facade is additive, not a replacement of the
  fallback chain.

**Still needs a real staging-site pass** (flagged, not silently
skipped): homepage renders identically with content populated,
hero/grade/subject/teacher/video/PDF/news/notices/testimonials all
still show the correct posts after the cache is warm, a newly
published or trashed post appears/disappears from its section within
one page load (generation bump) or within 15 minutes worst case (TTL
self-heal), the video facade actually swaps to a playing embed on
click and on Enter/Space, SEO metadata/email/authentication are
unaffected (no file touching those systems was modified), and a real
Lighthouse/PageSpeed run for the numbers §7 explicitly withheld.

## 10. Known limitations

- Transient cache TTL (15 minutes) is a fixed default in
  `eduplatform_get_cached_post_ids()`, not yet exposed as a Settings
  page option — a future module could add one to
  `inc/homepage-sections.php`'s existing pattern if per-site tuning is
  ever requested.
- The stats-bar transient caches translated label strings
  (`__( 'Video Lessons', 'eduplatform' )` etc.) alongside the counts.
  On a single-language site (current scope) this is harmless; if a
  multilingual setup is ever added (see `TODO.md`'s open question
  about a Nepali/English toggle), the labels would need to move out of
  the cached payload so they re-translate per request.
- See §8 for the three items deliberately deferred rather than rushed.

## 11. Files touched

**New:** `inc/query-cache.php`, `PERFORMANCE.md`.

**Modified:** `functions.php` (version bump, new include), `style.css`
(version bump), `inc/performance.php` (hero preload, resource hints,
async decoding), `inc/video-providers.php` (facade function),
`template-parts/video/hero.php`, all 7
`template-parts/homepage/*.php` files that ran a raw `WP_Query`,
`assets/js/main.js` (`initVideoFacade`), `assets/css/media-system.css`
(`.video-facade` rules).

**Untouched:** every CPT/taxonomy/ACF field definition, every
authentication/dashboard/importer file, every SEO/email/security file,
`inc/enqueue-scripts.php`'s asset-versioning logic (already correct).
