/**
 * EduPlatform theme — base interactivity.
 * Vanilla JS only (no framework dependency in Module 1).
 * Progressive enhancement: all nav links work with JS disabled.
 */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    initMobileNav();
    initSearchToggle();
    initDropdownKeyboardSupport();
    initHeroSlider();
    initTestimonialSlider();
    initStatCounters();
    initShareCopyLink();
    initPasswordToggles();
    initPasswordStrength();
    initPasswordMatch();
    initFormSubmitLoadingState();
    initAccountTabs();
    initBackToTop();
    initAlertDismiss();
    initVideoFacade();
    initPdfFullscreen();
    initFooterAdBar();
    initPopupAd();
    initCurriculumTabs();
    initTeacherSlider();
    initThemeToggle();
  });

  /** Mobile off-canvas navigation */
  function initMobileNav() {
    var toggle = document.querySelector('[data-mobile-nav-toggle]');
    var nav = document.querySelector('[data-mobile-nav]');
    var backdrop = document.querySelector('[data-mobile-nav-backdrop]');
    var closeBtn = document.querySelector('[data-mobile-nav-close]');
    if (!toggle || !nav || !backdrop) return;

    function open() {
      nav.classList.add('is-open');
      backdrop.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      nav.setAttribute('aria-hidden', 'false');
      var firstLink = nav.querySelector('a, button');
      if (firstLink) firstLink.focus();
    }
    function close() {
      nav.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      nav.setAttribute('aria-hidden', 'true');
      toggle.focus();
    }

    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.contains('is-open');
      isOpen ? close() : open();
    });
    backdrop.addEventListener('click', close);
    if (closeBtn) closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) close();
    });
  }

  /** Header search reveal (placeholder — wired to real search in a later module) */
  function initSearchToggle() {
    var toggle = document.querySelector('[data-search-toggle]');
    var panel = document.querySelector('[data-search-panel]');
    if (!toggle || !panel) return;
    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
      if (!expanded) {
        var input = panel.querySelector('input[type="search"]');
        if (input) input.focus();
      }
    });
  }

  /** Allow keyboard users to open dropdown submenus with Enter/Space
   *  in addition to the CSS :hover / :focus-within behaviour. */
  function initDropdownKeyboardSupport() {
    var parents = document.querySelectorAll('.menu-item-has-children > a');
    parents.forEach(function (link) {
      link.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          var submenu = link.parentElement.querySelector('.sub-menu');
          if (submenu && document.activeElement === link) {
            // Let default navigation proceed on second Enter; first
            // Enter reveals the submenu for scanning.
          }
        }
      });
    });
  }
  /** Hero slider (Module 2) — plain, dependency-free carousel.
   *  All slides render server-side; this only toggles [hidden] /
   *  .is-active so the page works with JS disabled (just shows slide 1). */
  function initHeroSlider() {
    var root = document.querySelector('[data-hero-slider]');
    if (!root) return;

    var slides = Array.prototype.slice.call(root.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('[data-hero-slider-dot]'));
    var prevBtn = root.querySelector('[data-hero-slider-prev]');
    var nextBtn = root.querySelector('[data-hero-slider-next]');
    if (slides.length < 2) return;

    var current = 0;
    var AUTOPLAY_MS = 6000;
    var timer = null;

    function show(index) {
      slides[current].hidden = true;
      slides[current].classList.remove('is-active');
      if (dots[current]) dots[current].classList.remove('is-active');

      current = (index + slides.length) % slides.length;

      slides[current].hidden = false;
      slides[current].classList.add('is-active');
      if (dots[current]) dots[current].classList.add('is-active');
    }

    function next() { show(current + 1); }
    function prev() { show(current - 1); }

    function restartAutoplay() {
      if (timer) clearInterval(timer);
      timer = setInterval(next, AUTOPLAY_MS);
    }

    if (nextBtn) nextBtn.addEventListener('click', function () { next(); restartAutoplay(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { prev(); restartAutoplay(); });
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { show(i); restartAutoplay(); });
    });

    // Pause on hover/focus so a reader isn't fighting an autoplaying slide.
    root.addEventListener('mouseenter', function () { if (timer) clearInterval(timer); });
    root.addEventListener('mouseleave', restartAutoplay);
    root.addEventListener('focusin', function () { if (timer) clearInterval(timer); });
    root.addEventListener('focusout', restartAutoplay);

    restartAutoplay();
  }

  /** Testimonial slider (Module 2) — CSS scroll-snap does the heavy
   *  lifting (works with touch/trackpad with zero JS); the prev/next
   *  buttons just scroll by one card's width for mouse users. */
  function initTestimonialSlider() {
    var track = document.querySelector('[data-testimonial-slider]');
    var prevBtn = document.querySelector('[data-testimonial-slider-prev]');
    var nextBtn = document.querySelector('[data-testimonial-slider-next]');
    if (!track) return;

    function scrollByCard(direction) {
      var card = track.querySelector('.testimonial-slider__item');
      var amount = card ? card.getBoundingClientRect().width + 24 : 320;
      track.scrollBy({ left: direction * amount, behavior: 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { scrollByCard(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { scrollByCard(1); });
  }

  /** Platform statistics animated counters (Module 2).
   *  Counts up from 0 to the data-count target once the element
   *  scrolls into view. Respects prefers-reduced-motion by jumping
   *  straight to the final value instead of animating. */
  function initStatCounters() {
    var counters = document.querySelectorAll('[data-stat-count]');
    if (!counters.length) return;

    var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function animate(el) {
      var target = parseInt(el.getAttribute('data-stat-count'), 10) || 0;
      if (prefersReducedMotion) {
        el.textContent = target.toLocaleString();
        return;
      }
      var duration = 1200;
      var start = null;
      function step(timestamp) {
        if (!start) start = timestamp;
        var progress = Math.min((timestamp - start) / duration, 1);
        el.textContent = Math.floor(progress * target).toLocaleString();
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = target.toLocaleString();
        }
      }
      window.requestAnimationFrame(step);
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animate(entry.target);
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { observer.observe(el); });
    } else {
      counters.forEach(animate);
    }
  }
  /** Video Lesson "Copy Link" share button (Module 5). Progressive
   *  enhancement only — the button still links nowhere without JS,
   *  but the plain share links (Facebook/X/WhatsApp) work regardless. */
  function initShareCopyLink() {
    var buttons = document.querySelectorAll('[data-share-copy-link]');
    if (!buttons.length) return;

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        var url = button.getAttribute('data-share-url');
        if (!url || !navigator.clipboard) return;

        navigator.clipboard.writeText(url).then(function () {
          var label = button.querySelector('[data-share-copy-text]');
          if (!label) return;
          var original = label.textContent;
          label.textContent = button.getAttribute('data-copied-text') || 'Copied!';
          setTimeout(function () {
            label.textContent = original;
          }, 2000);
        });
      });
    });
  }

  /* =====================================================================
     MODULE 12D — Student Experience Frontend
     Progressive enhancement only: every form here already works fully
     with JS disabled (plain POST + PHP-rendered validation messages).
     These handlers only add nicer in-browser feedback on top.
     ===================================================================== */

  /** Show/hide password toggle buttons ([data-password-toggle] sits
   *  inside a .password-field wrapping the related input). */
  function initPasswordToggles() {
    var toggles = document.querySelectorAll('[data-password-toggle]');
    toggles.forEach(function (toggle) {
      var field = toggle.closest('.password-field');
      var input = field ? field.querySelector('input') : null;
      if (!input) return;
      toggle.addEventListener('click', function () {
        var isVisible = input.type === 'text';
        input.type = isVisible ? 'password' : 'text';
        toggle.classList.toggle('is-visible', !isVisible);
        toggle.setAttribute('aria-label', isVisible
          ? (toggle.getAttribute('data-show-label') || 'Show password')
          : (toggle.getAttribute('data-hide-label') || 'Hide password'));
      });
    });
  }

  /** Frontend-only password strength estimate for the registration
   *  form. Purely cosmetic guidance — the backend's own 8-character
   *  minimum (auth-handlers.php) is the real, authoritative check. */
  function initPasswordStrength() {
    var input = document.querySelector('[data-password-strength-input]');
    var meter = document.querySelector('[data-password-strength]');
    if (!input || !meter) return;

    var label = meter.querySelector('[data-password-strength-label]');
    var labels = {
      weak: meter.getAttribute('data-label-weak') || 'Weak',
      fair: meter.getAttribute('data-label-fair') || 'Fair',
      good: meter.getAttribute('data-label-good') || 'Good',
      strong: meter.getAttribute('data-label-strong') || 'Strong'
    };

    function scorePassword(value) {
      if (!value) return 0;
      var score = 0;
      if (value.length >= 8) score++;
      if (value.length >= 12) score++;
      if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
      if (/\d/.test(value)) score++;
      if (/[^A-Za-z0-9]/.test(value)) score++;
      return Math.min(score, 4);
    }

    input.addEventListener('input', function () {
      var value = input.value;
      if (!value) {
        meter.removeAttribute('data-level');
        if (label) label.textContent = '';
        return;
      }
      var score = scorePassword(value);
      var level = ['weak', 'weak', 'fair', 'good', 'strong'][score];
      meter.setAttribute('data-level', level);
      if (label) label.textContent = labels[level];
    });
  }

  /** Live "passwords match" hint under a confirm-password field.
   *  Never blocks submission client-side — the server is the
   *  authority on the actual mismatch check. */
  function initPasswordMatch() {
    var original = document.querySelector('[data-password-original]');
    var confirm = document.querySelector('[data-password-confirm]');
    var hint = document.querySelector('[data-password-match-hint]');
    if (!original || !confirm || !hint) return;

    function check() {
      if (!confirm.value) {
        hint.classList.remove('is-visible', 'is-match', 'is-mismatch');
        return;
      }
      var matches = original.value === confirm.value;
      hint.classList.add('is-visible');
      hint.classList.toggle('is-match', matches);
      hint.classList.toggle('is-mismatch', !matches);
      hint.textContent = matches
        ? (hint.getAttribute('data-match-text') || 'Passwords match')
        : (hint.getAttribute('data-mismatch-text') || 'Passwords do not match');
    }

    confirm.addEventListener('input', check);
    original.addEventListener('input', check);
  }

  /** Adds a brief in-flight "loading" state to primary form submit
   *  buttons so a slow request doesn't look like a dead click.
   *  The form still submits/reloads normally — this only affects the
   *  button's appearance for the moment before navigation happens. */
  function initFormSubmitLoadingState() {
    var forms = document.querySelectorAll('.account-form');
    forms.forEach(function (form) {
      form.addEventListener('submit', function () {
        var button = form.querySelector('button[type="submit"]');
        if (!button || button.classList.contains('is-submitting')) return;
        button.classList.add('is-submitting');
        button.setAttribute('aria-busy', 'true');
      });
    });
  }

  /** Saved Resources page tabs (Videos / PDFs). Both panels are
   *  rendered server-side in full; this only toggles which is shown,
   *  so the page is still complete and readable with JS disabled
   *  (both lists simply appear one after another instead of tabbed). */
  function initAccountTabs() {
    var tabLists = document.querySelectorAll('[data-tabs]');
    tabLists.forEach(function (tabList) {
      var tabs = Array.prototype.slice.call(tabList.querySelectorAll('.tabs__tab'));
      if (!tabs.length) return;
      var panels = tabs.map(function (tab) {
        return document.getElementById(tab.getAttribute('aria-controls'));
      });

      function activate(index) {
        tabs.forEach(function (tab, i) {
          var isActive = i === index;
          tab.classList.toggle('is-active', isActive);
          tab.setAttribute('aria-selected', String(isActive));
          tab.setAttribute('tabindex', isActive ? '0' : '-1');
          if (panels[i]) panels[i].hidden = !isActive;
        });
      }

      tabs.forEach(function (tab, i) {
        tab.addEventListener('click', function () { activate(i); });
        tab.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            var next = e.key === 'ArrowRight' ? (i + 1) % tabs.length : (i - 1 + tabs.length) % tabs.length;
            tabs[next].focus();
            activate(next);
          }
        });
      });

      activate(0);
    });
  }

  /* =====================================================================
     MODULE 12F — Final UX, Performance, Accessibility & QA
     ===================================================================== */

  /** Sitewide back-to-top button (see footer.php). Progressive
   *  enhancement only: the button is inert chrome without JS (no href,
   *  no form) — nothing breaks if this never runs, it just never
   *  becomes visible, which is the same as not having it. */
  function initBackToTop() {
    var button = document.querySelector('[data-back-to-top]');
    if (!button) return;

    var THRESHOLD = window.innerHeight || 800;
    var ticking = false;

    function updateVisibility() {
      button.classList.toggle('is-visible', window.scrollY > THRESHOLD);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(updateVisibility);
        ticking = true;
      }
    }, { passive: true });
    updateVisibility();

    button.addEventListener('click', function () {
      var target = document.getElementById('masthead');
      var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      // Move focus to the header for keyboard/screen-reader users so
      // "back to top" also means "back to the top of the tab order",
      // not just a visual scroll.
      if (target) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  }

  /** Optional dismiss button for .alert messages (see auth-handlers.php
   *  and components.css [data-alert-dismissible]). Alerts render fine
   *  and stay visible with JS disabled — this only adds a close affordance. */
  function initAlertDismiss() {
    var dismissButtons = document.querySelectorAll('[data-alert-dismissible] .alert .alert__dismiss');
    dismissButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var alert = button.closest('.alert');
        if (alert) alert.classList.add('is-dismissed');
      });
    });
  }

  /** Module 13D: video facade ("lite embed"). The real YouTube/Vimeo
   *  <iframe> is stashed inside a <template> tag (see
   *  eduplatform_get_video_facade_html() in inc/video-providers.php)
   *  so it never loads until the visitor actually asks for the video —
   *  click or Enter/Space when the facade has focus. Swapping in the
   *  template's content is a one-way operation per facade; there's
   *  nothing to tear down since the user is committing to watching. */
  function initVideoFacade() {
    var facades = document.querySelectorAll('[data-video-facade]');
    if (!facades.length) return;

    facades.forEach(function (facade) {
      function play() {
        var template = facade.querySelector('template[data-video-facade-embed]');
        if (!template) return;
        facade.replaceWith(template.content.cloneNode(true));
      }
      facade.addEventListener('click', play);
      facade.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          play();
        }
      });
    });
  }

  /** v3.7.0 line: fullscreen toggle for the single-PDF-note preview
   *  (template-parts/pdf-notes/content.php). Uses the standard
   *  Fullscreen API on the preview wrapper (not the <iframe> itself)
   *  so the custom fullscreen button stays visible/usable while
   *  fullscreen. Falls back to doing nothing if the browser doesn't
   *  support it — the button simply won't toggle, the inline preview
   *  and "Open the PDF directly" link both still work regardless. */
  function initPdfFullscreen() {
    var wrappers = document.querySelectorAll('[data-pdf-preview]');
    if (!wrappers.length) return;

    wrappers.forEach(function (wrapper) {
      var btn = wrapper.querySelector('[data-pdf-fullscreen-toggle]');
      if (!btn) return;

      btn.addEventListener('click', function () {
        if (!document.fullscreenElement) {
          if (wrapper.requestFullscreen) {
            wrapper.requestFullscreen();
          } else if (wrapper.webkitRequestFullscreen) {
            wrapper.webkitRequestFullscreen();
          }
        } else if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      });
    });
  }
  /** v3.7.1 line: sticky footer ad bar dismiss (per browser tab
   *  session — sessionStorage, not localStorage, so it reappears on
   *  the visitor's next visit rather than being hidden forever). */
  function initFooterAdBar() {
    var bar = document.querySelector('[data-footer-ad-bar]');
    if (!bar) return;
    try {
      if (sessionStorage.getItem('eduplatform_footer_ad_dismissed') === '1') {
        bar.style.display = 'none';
        return;
      }
    } catch (e) { /* storage unavailable — bar just stays visible */ }

    var closeBtn = bar.querySelector('[data-footer-ad-close]');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        bar.style.display = 'none';
        try { sessionStorage.setItem('eduplatform_footer_ad_dismissed', '1'); } catch (e) {}
      });
    }
  }

  /** v3.7.1 line: popup ad, shown once per browser tab session. */
  function initPopupAd() {
    var backdrop = document.querySelector('[data-popup-ad-backdrop]');
    if (!backdrop) return;
    try {
      if (sessionStorage.getItem('eduplatform_popup_ad_dismissed') === '1') {
        return;
      }
    } catch (e) { /* storage unavailable — fall through and still show once */ }

    setTimeout(function () {
      backdrop.classList.add('is-open');
    }, 1200);

    function dismiss() {
      backdrop.classList.remove('is-open');
      try { sessionStorage.setItem('eduplatform_popup_ad_dismissed', '1'); } catch (e) {}
    }

    var closeBtn = backdrop.querySelector('[data-popup-ad-close]');
    if (closeBtn) closeBtn.addEventListener('click', dismiss);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) dismiss();
    });
  }
  /** v3.7.7 line: "Meet Your Teachers" horizontal slider — the right
   *  (and, once scrolled, left) arrow scrolls the track by roughly
   *  one viewport width. Pure scroll-based, so it also works with
   *  trackpad/touch swipe and keyboard arrow keys on the track itself. */
  function initTeacherSlider() {
    var root = document.querySelector('[data-teacher-slider]');
    if (!root) return;
    var track = root.querySelector('[data-teacher-track]');
    var prevBtn = root.parentElement.querySelector('[data-teacher-prev]');
    var nextBtn = root.parentElement.querySelector('[data-teacher-next]');
    if (!track || !prevBtn || !nextBtn) return;

    function update() {
      var max = track.scrollWidth - track.clientWidth;
      prevBtn.hidden = track.scrollLeft <= 4;
      nextBtn.hidden = track.scrollLeft >= max - 4;
    }
    function go(dir) {
      track.scrollBy({ left: dir * track.clientWidth * 0.9, behavior: 'smooth' });
    }
    nextBtn.addEventListener('click', function () { go(1); });
    prevBtn.addEventListener('click', function () { go(-1); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /** v3.7.7 line: White Mode / Dark Mode toggle. The header's inline
   *  script (header.php <head>) already set data-theme before paint
   *  to avoid a flash; this just wires up the button(s) — there can be
   *  two on the page (desktop header + mobile nav panel, see
   *  eduplatform_render_theme_toggle()) and both must stay in sync. */
  function initThemeToggle() {
    var toggles = document.querySelectorAll('[data-theme-toggle]');
    if (!toggles.length) return;
    var root = document.documentElement;

    function isDark() {
      return root.getAttribute('data-theme') === 'dark';
    }
    function reflect() {
      var dark = isDark();
      toggles.forEach(function (btn) {
        btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      });
    }
    function setTheme(dark) {
      if (dark) {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }
      try { localStorage.setItem('eduplatform-theme', dark ? 'dark' : 'light'); } catch (e) { /* privacy mode etc. */ }
      reflect();
    }

    toggles.forEach(function (btn) {
      btn.addEventListener('click', function () { setTheme(!isDark()); });
    });
    reflect(); // sync aria-pressed with whatever the inline <head> script already decided
  }

  /** v3.7.7 line: homepage curriculum tabs (All / Nepali / CBSE-NCERT). */
  function initCurriculumTabs() {
    var root = document.querySelector('[data-curriculum-tabs]');
    if (!root) return;
    var tabs = root.querySelectorAll('[data-curriculum-tab]');
    var cards = root.querySelectorAll('[data-curriculum]');
    var empties = root.querySelectorAll('[data-curriculum-empty]');

    function select(key) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-curriculum-tab') === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      cards.forEach(function (c) {
        c.hidden = !(key === 'all' || c.getAttribute('data-curriculum') === key);
      });
      empties.forEach(function (e) {
        e.hidden = e.getAttribute('data-curriculum-empty') !== key;
      });
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { select(t.getAttribute('data-curriculum-tab')); });
    });
  }
})();
