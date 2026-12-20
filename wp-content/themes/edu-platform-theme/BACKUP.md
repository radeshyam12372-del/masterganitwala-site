# BACKUP & DISASTER RECOVERY

GRAND FINAL module (v3.5.0). EduPlatform ships no backup plugin or
built-in backup tool by design (per `EDU_PLATFORM_MANIFEST.md`'s
"no unnecessary plugins" principle) — this document specifies the
strategy so a site owner or host-level tool implements it consistently.

**NOT VERIFIED**: no production server was available to run or time an
actual backup/restore cycle. This is a specification, not a tested
runbook — run a full restore drill on a staging copy before relying on
it in a real incident (see §5).

## 1. What to back up

| Component | Contains | Priority |
|---|---|---|
| Database | All content (Grades, Subjects, Videos, PDF Notes, News, Notices, Teachers, users, Analytics/Email log tables) and every Settings → EduPlatform option | Critical |
| `wp-content/uploads/` | PDF Notes, images, any user-uploaded media | Critical |
| Theme (`wp-content/themes/edu-platform-theme/`) | The theme itself — recoverable from your own version control/deploy artifact, but back up the live copy too in case of untracked live edits | High |
| `wp-config.php` | DB credentials, salts, environment constants (§2 of `DEPLOYMENT.md`) | High — store separately/encrypted, never in a plaintext offsite backup alongside public content |
| Active plugins list (ACF + any host-added plugin) | Reinstallable, but note versions | Low |

## 2. Backup cadence & retention

| Frequency | Scope | Retention |
|---|---|---|
| Daily | Database only (small, fast, cheap) | 7 daily copies |
| Weekly | Database + `uploads/` | 4 weekly copies |
| Monthly | Full (database + `uploads/` + theme + `wp-config.php`, encrypted) | 6 monthly copies |

This is a standard grandfather-father-son rotation, chosen because the
database changes constantly (new registrations, content edits) while
`uploads/` grows steadily but changes less often per-file. Adjust
frequency upward if daily content/registration volume is high.

Store at least one copy **offsite** (different provider than the
hosting account) — a host-level snapshot alone doesn't protect against
that host account being compromised or suspended.

## 3. How to back up (by hosting type)

- **cPanel**: use the built-in "Backup" or "Backup Wizard" tool
  (full-account backup, downloadable) — schedule via cPanel's own
  backup scheduling if the host offers it (not all shared hosts do; if
  not, use a WordPress backup plugin as a fallback, mindful of the
  "avoid unnecessary plugins" principle — pick one used ONLY for backup,
  not a bundled security/cache/backup suite).
- **VPS (Apache/Nginx, DigitalOcean/Vultr/Lightsail)**: `mysqldump` for
  the database (cron job, e.g. nightly), `rsync`/`tar` for
  `uploads/` and the theme directory, shipped offsite via `rclone` or
  the host's own snapshot feature (DigitalOcean/Vultr both offer
  volume/droplet snapshots at the infrastructure level — use these as
  the weekly/monthly tier, not as a substitute for database-level daily
  backups since a full droplet snapshot is coarser-grained and slower
  to restore from than a DB dump alone).
- **Managed WordPress hosts**: most include automated backups — confirm
  retention matches §2 and that a manual on-demand backup is available
  before any risky change (theme update, plugin install).

## 4. Restore checklist

1. Provision a clean WordPress install (same PHP/WordPress version
   floor as `README.md`'s Requirements — PHP 8.0+, WordPress 6.4+).
2. Restore the database first.
3. Restore `wp-content/uploads/`.
4. Restore/re-upload the theme; reactivate it (theme reactivation alone
   does not lose content, since all content lives in the database).
5. Reactivate ACF (Free).
6. Restore `wp-config.php` (or reconstruct DB credentials + environment
   constants per `DEPLOYMENT.md` §2 if restoring to a new host).
7. Visit Settings → Permalinks once to flush rewrite rules.
8. Run the Release Validation Checklist (`DEPLOYMENT.md` §17) before
   pointing DNS/traffic back at the restored site.
9. Confirm Settings → EduPlatform Email/Analytics/Security options
   restored correctly (they're plain `wp_options` rows, included in
   any full database backup).

## 5. Restore drill

Run the full restore checklist above against a **staging** domain at
least once before go-live, and periodically thereafter (e.g. quarterly)
— a backup that has never been restored is unverified by definition.
This module could not perform that drill (no server available); it is
the first item to execute once real hosting exists.

## 6. Disaster recovery scenarios

| Scenario | Recovery procedure |
|---|---|
| **Site hacked** | Take the site offline (maintenance mode or DNS-level pause) immediately. Do not simply restore over the compromised install — first identify the entry point if possible (check `wp-content/debug.log` per `DEPLOYMENT.md` §13, host access logs, and the Security Events tab in `inc/analytics-dashboard.php`). Restore from the most recent backup taken *before* the compromise. Rotate `wp-config.php` secret keys/salts, all admin passwords, and any SMTP/API credentials after restoring, since a compromise may have exposed them regardless of which backup is restored. |
| **Database corrupted** | Restore the most recent daily database backup (§2). If no recent backup exists, WordPress's own `wp_options`/CPT tables can sometimes be partially recovered via `mysqlcheck --repair`, but treat any output as unverified until a full Release Validation pass (`DEPLOYMENT.md` §17) succeeds. |
| **Theme corrupted** (bad deploy, partial upload) | Re-upload the theme from your version-controlled source/release ZIP (`eduplatform-theme-v3.5.0-production-release.zip` or your own deploy artifact) — the theme holds no unique state, so this is safe to overwrite wholesale, unlike the database. |
| **Hosting migration** | Follow the Restore checklist (§4) against the new host, keeping the old host live and DNS pointed at it until the Release Validation Checklist (`DEPLOYMENT.md` §17) passes on the new host. Update DNS last, and lower the DNS TTL 24-48 hours in advance so the cutover propagates quickly. |
| **Cloudflare disabled/misconfigured** | Because DNS (§6 of `DEPLOYMENT.md`) is the single point of dependency, "grey-cloud" (un-proxy) the DNS record to route directly to the origin server as an immediate fallback while diagnosing the Cloudflare-side issue — the origin must already have valid SSL (Let's Encrypt or Cloudflare Origin CA, `DEPLOYMENT.md` §5) for this fallback to serve HTTPS correctly. |
| **SMTP failure** | `inc/email-log.php` (Module 13B) records failed sends — check that log first. Registration/verification emails are the highest-impact failure (blocks new signups per `SECURITY.md` §9); switch to a backup SMTP provider's credentials under Settings → EduPlatform Email while diagnosing the primary provider. |

## 7. Configuration backup

Because every EduPlatform setting (Email, SEO, Analytics, Security) is
stored as standard `wp_options` rows, no separate configuration export
is required beyond the database backup in §1 — restoring the database
restores every setting screen exactly as it was.
