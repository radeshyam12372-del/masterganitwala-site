# MasterGanitWala — Static Website (Cloudflare Pages)

Static export of the **MasterGanitWala** WordPress educational platform (`edu-platform-theme`), configured for free automatic deployment on **Cloudflare Pages** via GitHub.

## Production URL

- Custom Domain: `https://radheshyamyadav555.com.np`
- Hosting: Cloudflare Pages (Free)
- Branch: `main`
- Build command: *(none — pre-built static HTML/CSS/JS)*
- Build output directory: `/`

## Contents

- `index.html` and 250+ pre-rendered pages across Grades, Subjects, Video Lessons, PDF Notes, Teachers, Notices, News, Assignments, and archives.
- `wp-content/themes/edu-platform-theme/` — theme stylesheets, scripts, fonts, and images (PHP excluded).
- `wp-content/uploads/` — all media assets (PDFs, images, icons).
- `wp-includes/` — required WordPress frontend CSS, JS, fonts, and images.
- `manifest.json` — PWA web app manifest.
- `robots.txt` and `sitemap.xml` — search engine metadata and sitemap.
- `404.html` — custom not-found page.
- `_headers` — security and caching headers for Cloudflare Pages.

## Dynamic Features Notice

Because Cloudflare Pages serves static files without PHP or MySQL, server-side WordPress features (user login/registration, student dashboard/profile/watch history, server-side search forms, email logs, and `wp-admin`) are not active on static hosting. Public content, navigation, video lessons, PDF notes, responsive desktop/mobile layout, SEO metadata, and PWA manifest all work statically.
