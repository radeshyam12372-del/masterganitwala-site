/**
 * Module 13E — Client-side event tracker.
 *
 * Only loaded when Settings -> EduPlatform Analytics has both the
 * master switch and internal analytics enabled (see the enqueue guard
 * in inc/analytics-ga4.php) — this file assumes `eduplatformAnalytics`
 * is always present. Sends beacons to the theme's own REST route
 * (inc/analytics-tracking.php) and, when a GA4 Measurement ID is
 * configured, mirrors the same interactions to gtag() so both systems
 * agree on the same event set (Step 3's "support: page views, outbound
 * links, video clicks, PDF downloads, search usage" list).
 *
 * Deliberately vanilla JS, no build step — matches assets/js/main.js's
 * existing IIFE pattern in this theme.
 */
(function () {
  'use strict';

  if (typeof eduplatformAnalytics === 'undefined') {
    return;
  }

  function send(eventName, objectId, label) {
    if (navigator.sendBeacon) {
      var data = new Blob(
        [JSON.stringify({ event: eventName, object_id: objectId || 0, label: label || '' })],
        { type: 'application/json' }
      );
      navigator.sendBeacon(eduplatformAnalytics.restUrl + '?_wpnonce=' + encodeURIComponent(eduplatformAnalytics.nonce), data);
      return;
    }
    // Fallback for browsers without sendBeacon (Step 17: never blocks
    // navigation — fire-and-forget, no await).
    fetch(eduplatformAnalytics.restUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': eduplatformAnalytics.nonce },
      body: JSON.stringify({ event: eventName, object_id: objectId || 0, label: label || '' }),
      keepalive: true,
    }).catch(function () {});
  }

  function gaEvent(name, params) {
    if (eduplatformAnalytics.ga4Enabled && typeof gtag === 'function') {
      gtag('event', name, params || {});
    }
  }

  document.addEventListener(
    'DOMContentLoaded',
    function () {
      // Video played: mirrors the click/keydown that already swaps in
      // the real embed (see assets/js/main.js initVideoFacade) — a
      // capture-phase listener on the document means no change is
      // needed to that existing function.
      if (eduplatformAnalytics.popularContent) {
        document.addEventListener(
          'click',
          function (e) {
            var facade = e.target.closest('[data-video-facade]');
            if (facade) {
              var id = facade.getAttribute('data-video-post-id');
              send('video_played', id, '');
              gaEvent('video_click', { post_id: id });
            }
          },
          true
        );

        // PDF downloaded: the download link navigates away immediately,
        // so this must be a beacon (fire-and-forget), never something
        // that waits on a response.
        document.addEventListener('click', function (e) {
          var link = e.target.closest('.pdf-download-button');
          if (link) {
            var id = link.getAttribute('data-pdf-post-id');
            send('pdf_downloaded', id, '');
            gaEvent('pdf_download', { post_id: id });
          }
        });
      }

      // Outbound link clicks (Step 3).
      document.addEventListener('click', function (e) {
        var link = e.target.closest('a[href]');
        if (!link) return;
        try {
          var url = new URL(link.href, window.location.href);
          if (url.host && url.host !== window.location.host) {
            send('outbound_click', 0, url.href);
            gaEvent('outbound_click', { url: url.href });
          }
        } catch (err) {
          /* malformed href — ignore, nothing to track */
        }
      });

      // Broken image events (Step 11). Audit note (see ANALYTICS.md):
      // inc/media-fallbacks.php's fallback chain is resolved server-side
      // at render time (title/type-based icon or monogram), so it never
      // leaves a genuinely broken <img src> for the browser to fail on
      // in the normal case — there is no existing client-side
      // "fallback fired" moment to hook. This is therefore a generic
      // safety net, not an extension of that module: a capture-phase
      // listener on every content <img> catches the rarer case of a
      // real, already-rendered image URL failing to load at runtime
      // (deleted upload, broken external URL in a field).
      if (eduplatformAnalytics.errorLogging) {
        document.addEventListener(
          'error',
          function (e) {
            var img = e.target;
            if (img && img.tagName === 'IMG' && img.closest('#main')) {
              send('broken_image', 0, img.currentSrc || img.src);
            }
          },
          true
        );
      }
    },
    { once: true }
  );
})();
