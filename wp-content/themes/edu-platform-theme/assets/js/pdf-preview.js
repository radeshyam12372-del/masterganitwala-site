(function () {
  'use strict';

  var PDFJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  var PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  var pdfjsPromise = null;

  var modal = null;
  var titleEl = null;
  var bodyEl = null;
  var metaEl = null;
  var downloadEl = null;
  var lastFocused = null;
  var activeUrl = '';
  var activeZoom = 1.0;

  function loadPdfJs() {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      return Promise.resolve(window.pdfjsLib);
    }
    if (pdfjsPromise) return pdfjsPromise;

    pdfjsPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = PDFJS_URL;
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.onload = function () {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
          resolve(window.pdfjsLib);
        } else {
          reject(new Error('pdfjsLib not available'));
        }
      };
      s.onerror = function () { reject(new Error('Failed to load PDF.js')); };
      document.head.appendChild(s);
    });
    return pdfjsPromise;
  }

  function fileNameFromUrl(url) {
    try {
      var clean = url.split('#')[0].split('?')[0];
      var parts = clean.split('/');
      return decodeURIComponent(parts[parts.length - 1] || 'document.pdf');
    } catch (err) {
      return 'document.pdf';
    }
  }

  function renderPdfInto(container, url, zoom, onMeta) {
    container.innerHTML =
      '<div class="mgw-pdf-status">' +
        '<div class="mgw-pdf-spinner" aria-hidden="true"></div>' +
        '<span>Loading document preview&hellip;</span>' +
      '</div>';

    var scaleMultiplier = zoom || 1.0;
    var renderToken = String(Date.now()) + Math.random();
    container.setAttribute('data-render-token', renderToken);

    loadPdfJs()
      .then(function (pdfjs) {
        return pdfjs.getDocument({ url: url }).promise;
      })
      .then(function (pdf) {
        if (container.getAttribute('data-render-token') !== renderToken) return;
        if (typeof onMeta === 'function') {
          onMeta(pdf.numPages + (pdf.numPages === 1 ? ' page' : ' pages'));
        }

        container.innerHTML = '';
        var pagesWrap = document.createElement('div');
        pagesWrap.className = 'mgw-pdf-pages';
        container.appendChild(pagesWrap);

        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var availWidth = Math.max(container.clientWidth - 28, 280);
        var maxDisplayWidth = Math.min(availWidth, 900) * scaleMultiplier;

        var chain = Promise.resolve();
        for (var p = 1; p <= pdf.numPages; p++) {
          (function (pageNum) {
            chain = chain.then(function () {
              if (container.getAttribute('data-render-token') !== renderToken) return;
              return pdf.getPage(pageNum).then(function (page) {
                if (container.getAttribute('data-render-token') !== renderToken) return;
                var baseViewport = page.getViewport({ scale: 1 });
                var fitScale = maxDisplayWidth / baseViewport.width;
                var renderViewport = page.getViewport({ scale: fitScale * dpr });

                var card = document.createElement('div');
                card.className = 'mgw-pdf-page';
                card.style.maxWidth = Math.round(maxDisplayWidth) + 'px';

                var canvas = document.createElement('canvas');
                canvas.width = Math.floor(renderViewport.width);
                canvas.height = Math.floor(renderViewport.height);
                canvas.style.width = '100%';
                canvas.style.height = 'auto';

                var num = document.createElement('div');
                num.className = 'mgw-pdf-page__num';
                num.textContent = 'Page ' + pageNum + ' of ' + pdf.numPages;

                card.appendChild(canvas);
                card.appendChild(num);
                pagesWrap.appendChild(card);

                var ctx = canvas.getContext('2d');
                return page.render({ canvasContext: ctx, viewport: renderViewport }).promise;
              });
            });
          })(p);
        }
        return chain;
      })
      .catch(function () {
        if (container.getAttribute('data-render-token') !== renderToken) return;
        // Fallback: native iframe + download button
        container.innerHTML =
          '<iframe class="mgw-pdf-modal__frame" src="' + url.replace(/"/g, '&quot;') + '" title="PDF preview" style="min-height:60vh;"></iframe>' +
          '<div class="mgw-pdf-status">' +
            '<p>If the preview does not display on your device, download the PDF below.</p>' +
            '<a class="mgw-pdf-modal__btn mgw-pdf-modal__btn--primary" href="' + url.replace(/"/g, '&quot;') + '" download="' + fileNameFromUrl(url).replace(/"/g, '&quot;') + '">Download PDF</a>' +
          '</div>';
      });
  }

  function ensureModal() {
    if (modal) return modal;

    modal = document.createElement('div');
    modal.className = 'mgw-pdf-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Document preview');
    modal.setAttribute('aria-hidden', 'true');

    modal.innerHTML =
      '<div class="mgw-pdf-modal__dialog">' +
        '<div class="mgw-pdf-modal__header">' +
          '<h3 class="mgw-pdf-modal__title">Document Preview</h3>' +
          '<div class="mgw-pdf-modal__actions">' +
            '<span class="mgw-pdf-modal__meta" data-mgw-pdf-meta></span>' +
            '<button type="button" class="mgw-pdf-modal__btn" data-mgw-pdf-zoom-out aria-label="Zoom out">&minus;</button>' +
            '<button type="button" class="mgw-pdf-modal__btn" data-mgw-pdf-zoom-in aria-label="Zoom in">+</button>' +
            '<span class="mgw-pdf-modal__btn mgw-pdf-modal__btn--locked mgw-pdf-modal__btn--label" data-mgw-pdf-download title="PDF download is temporarily locked">&#128274; Download Locked</span>' +
            '<button type="button" class="mgw-pdf-modal__btn mgw-pdf-modal__close" data-mgw-pdf-close aria-label="Close preview">&times;</button>' +
          '</div>' +
        '</div>' +
        '<div class="mgw-pdf-modal__body" data-mgw-pdf-body></div>' +
      '</div>';

    document.body.appendChild(modal);

    titleEl = modal.querySelector('.mgw-pdf-modal__title');
    bodyEl = modal.querySelector('[data-mgw-pdf-body]');
    metaEl = modal.querySelector('[data-mgw-pdf-meta]');
    downloadEl = modal.querySelector('[data-mgw-pdf-download]');

    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('[data-mgw-pdf-close]')) {
        closeModal();
        return;
      }
      if (e.target.closest('[data-mgw-pdf-zoom-in]') && activeUrl) {
        activeZoom = Math.min(activeZoom + 0.25, 2.5);
        renderPdfInto(bodyEl, activeUrl, activeZoom, function (m) { metaEl.textContent = m; });
        return;
      }
      if (e.target.closest('[data-mgw-pdf-zoom-out]') && activeUrl) {
        activeZoom = Math.max(activeZoom - 0.25, 0.75);
        renderPdfInto(bodyEl, activeUrl, activeZoom, function (m) { metaEl.textContent = m; });
      }
    });

    modal.addEventListener('contextmenu', function (e) {
      e.preventDefault();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S' || e.key === 'p' || e.key === 'P') && modal.classList.contains('is-open')) {
        e.preventDefault();
      }
    });

    return modal;
  }

  function openModal(url, title) {
    ensureModal();
    lastFocused = document.activeElement;
    activeUrl = url || '';
    activeZoom = 1.0;

    var label = (title && title.trim()) ? title.trim() : fileNameFromUrl(url);
    titleEl.textContent = label;
    metaEl.textContent = '';

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('mgw-pdf-modal-open');

    if (url) {
      downloadEl.style.display = 'inline-flex';
      renderPdfInto(bodyEl, url, activeZoom, function (m) { metaEl.textContent = m; });
    } else {
      downloadEl.style.display = 'none';
      bodyEl.innerHTML =
        '<div class="mgw-pdf-modal__empty"><p><strong>No PDF file has been uploaded for this note yet.</strong></p></div>';
    }

    var closeBtn = modal.querySelector('[data-mgw-pdf-close]');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('mgw-pdf-modal-open');
    activeUrl = '';
    if (bodyEl) {
      bodyEl.setAttribute('data-render-token', 'closed');
      bodyEl.innerHTML = '';
    }
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function isPdfHref(href) {
    if (!href) return false;
    var clean = href.split('#')[0].split('?')[0].toLowerCase();
    return clean.slice(-4) === '.pdf';
  }

  // Intercept Preview / PDF clicks globally so users always stay on the same page
  document.addEventListener('click', function (e) {
    var lockedBtn = e.target.closest('[data-download-locked]');
    if (lockedBtn) {
      e.preventDefault();
      alert('PDF download is temporarily locked. Please use "Preview" to read online.');
      return;
    }

    var link = e.target.closest('a, button');
    if (!link) return;

    if (link.hasAttribute('data-pdf-preview')) {
      e.preventDefault();
      var previewUrl = link.getAttribute('data-pdf-preview') || link.getAttribute('href') || '';
      var previewTitle = link.getAttribute('data-pdf-title') || link.getAttribute('title') || link.textContent || '';
      openModal(previewUrl, previewTitle);
      return;
    }

    if (link.hasAttribute('download') || link.closest('.mgw-pdf-modal')) {
      return;
    }

    if (link.tagName === 'A') {
      var href = link.getAttribute('href') || '';
      if (isPdfHref(href)) {
        e.preventDefault();
        openModal(href, link.getAttribute('title') || link.textContent || '');
      }
    }
  });

  // Upgrade inline PDF <iframe> previews on note pages to cross-device PDF.js canvas viewer
  function upgradeInlinePreviews() {
    var frames = document.querySelectorAll('.pdf-preview-section iframe[src]');
    for (var i = 0; i < frames.length; i++) {
      var frame = frames[i];
      var src = frame.getAttribute('src') || '';
      if (!isPdfHref(src)) continue;
      var wrap = frame.parentElement;
      if (!wrap || wrap.getAttribute('data-mgw-upgraded') === '1') continue;
      wrap.setAttribute('data-mgw-upgraded', '1');
      var viewer = document.createElement('div');
      viewer.className = 'mgw-pdf-inline-viewer';
      frame.parentNode.replaceChild(viewer, frame);
      renderPdfInto(viewer, src, 1.0);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', upgradeInlinePreviews);
  } else {
    upgradeInlinePreviews();
  }

  window.MGWPdfPreview = { open: openModal, close: closeModal };
})();
