(function () {
  'use strict';

  var modal = null;
  var titleEl = null;
  var bodyEl = null;
  var downloadEl = null;
  var lastFocused = null;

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
            '<a class="mgw-pdf-modal__btn mgw-pdf-modal__btn--primary mgw-pdf-modal__btn--label" data-mgw-pdf-download href="#" download>Download PDF</a>' +
            '<button type="button" class="mgw-pdf-modal__btn mgw-pdf-modal__close" data-mgw-pdf-close aria-label="Close preview">&times;</button>' +
          '</div>' +
        '</div>' +
        '<div class="mgw-pdf-modal__body" data-mgw-pdf-body></div>' +
      '</div>';

    document.body.appendChild(modal);

    titleEl = modal.querySelector('.mgw-pdf-modal__title');
    bodyEl = modal.querySelector('[data-mgw-pdf-body]');
    downloadEl = modal.querySelector('[data-mgw-pdf-download]');

    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('[data-mgw-pdf-close]')) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });

    return modal;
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

  function openModal(url, title) {
    ensureModal();
    lastFocused = document.activeElement;

    var label = (title && title.trim()) ? title.trim() : fileNameFromUrl(url);
    titleEl.textContent = label;
    bodyEl.innerHTML = '';

    if (url) {
      downloadEl.href = url;
      downloadEl.setAttribute('download', fileNameFromUrl(url));
      downloadEl.style.display = 'inline-flex';

      var iframe = document.createElement('iframe');
      iframe.className = 'mgw-pdf-modal__frame';
      iframe.src = url;
      iframe.title = label;
      iframe.loading = 'eager';
      bodyEl.appendChild(iframe);
    } else {
      downloadEl.style.display = 'none';
      var empty = document.createElement('div');
      empty.className = 'mgw-pdf-modal__empty';
      empty.innerHTML = '<p><strong>No PDF file has been uploaded for this note yet.</strong></p>';
      bodyEl.appendChild(empty);
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('mgw-pdf-modal-open');

    var closeBtn = modal.querySelector('[data-mgw-pdf-close]');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('mgw-pdf-modal-open');
    if (bodyEl) bodyEl.innerHTML = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function isPdfHref(href) {
    if (!href) return false;
    var clean = href.split('#')[0].split('?')[0].toLowerCase();
    return clean.slice(-4) === '.pdf';
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a, button');
    if (!link) return;

    // Explicit same-page preview trigger
    if (link.hasAttribute('data-pdf-preview')) {
      e.preventDefault();
      var previewUrl = link.getAttribute('data-pdf-preview') || link.getAttribute('href') || '';
      var previewTitle = link.getAttribute('data-pdf-title') || link.getAttribute('title') || link.textContent || '';
      openModal(previewUrl, previewTitle);
      return;
    }

    // Never hijack explicit download buttons or links inside the modal
    if (link.hasAttribute('download') || link.closest('.mgw-pdf-modal')) {
      return;
    }

    // Automatically preview any non-download PDF link on the SAME page
    if (link.tagName === 'A') {
      var href = link.getAttribute('href') || '';
      if (isPdfHref(href)) {
        e.preventDefault();
        openModal(href, link.getAttribute('title') || link.textContent || '');
      }
    }
  });

  // Expose helper for programmatic use if needed
  window.MGWPdfPreview = { open: openModal, close: closeModal };
})();
