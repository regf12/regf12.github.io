/* =========================================================
   MEMES MATCH — comportamiento compartido
   ========================================================= */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------- Año ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header ---------- */
  const header = $('.site-header');
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------- Menú móvil ---------- */
  const menuToggle = $('[data-menu-toggle]');
  const mobileMenu = $('#mobile-menu');

  function closeMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú');
    mobileMenu.classList.remove('is-open');
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!open));
      menuToggle.setAttribute('aria-label', open ? 'Abrir menú' : 'Cerrar menú');
      mobileMenu.classList.toggle('is-open', !open);
    });
    $$('a', mobileMenu).forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('click', (event) => {
      if (!mobileMenu.classList.contains('is-open')) return;
      if (mobileMenu.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 940) closeMenu();
    });
  }

  /* ---------- Sonido ---------- */
  const Sound = (function () {
    const KEY = 'mm-sound';
    let enabled = true;
    try {
      enabled = localStorage.getItem(KEY) !== 'off';
    } catch (err) {
      enabled = true;
    }

    const cache = new Map();
    const listeners = new Set();

    function audioFor(src) {
      if (!src) return null;
      let audio = cache.get(src);
      if (!audio) {
        audio = new Audio(src);
        audio.preload = 'auto';
        cache.set(src, audio);
      }
      return audio;
    }

    function play(src, options) {
      if (!enabled || !src) return;
      const opts = options || {};
      const audio = audioFor(src);
      if (!audio) return;
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = typeof opts.volume === 'number' ? opts.volume : 0.55;
        audio.playbackRate = opts.rate || 1;
        const promise = audio.play();
        if (promise && promise.catch) promise.catch(() => {});
      } catch (err) {
        /* reproducción bloqueada por el navegador */
      }
    }

    function syncUI() {
      $$('[data-sound-toggle]').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(enabled));
        btn.setAttribute(
          'aria-label',
          enabled
            ? 'SONIDO ON. Sonido activado; pulsa para silenciar'
            : 'SONIDO OFF. Sonido silenciado; pulsa para activar'
        );
        const label = $('[data-sound-label]', btn);
        if (label) label.textContent = enabled ? 'SONIDO ON' : 'SONIDO OFF';
      });
    }

    function setEnabled(value) {
      enabled = Boolean(value);
      try {
        localStorage.setItem(KEY, enabled ? 'on' : 'off');
      } catch (err) {
        /* almacenamiento no disponible */
      }
      syncUI();
      listeners.forEach((fn) => fn(enabled));
    }

    function toggle() {
      setEnabled(!enabled);
      return enabled;
    }

    return {
      play,
      toggle,
      syncUI,
      onChange(fn) {
        listeners.add(fn);
      },
      get enabled() {
        return enabled;
      },
    };
  })();

  window.MMSound = Sound;

  const soundToast = $('#sound-toast');
  let toastTimer = 0;
  function showSoundToast(message) {
    if (!soundToast) return;
    soundToast.textContent = message;
    soundToast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => soundToast.classList.remove('is-visible'), 2200);
  }

  $$('[data-sound-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const on = Sound.toggle();
      showSoundToast(on ? '¡Sonido activado!' : 'Sonido silenciado');
      if (on) Sound.play('sfx/amarillo.mp3', { volume: 0.4 });
    });
  });
  Sound.syncUI();

  /* ---------- Reveal al hacer scroll ---------- */
  const revealItems = $$('[data-reveal]');
  revealItems.forEach((el) => {
    const delay = el.getAttribute('data-delay');
    if (delay) el.style.setProperty('--delay', delay + 'ms');
  });

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-in'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Navegación activa (solo anclas internas) ---------- */
  const navLinks = $$('.nav__link[href^="#"]');
  const navSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href').slice(1);
      return { link, section: document.getElementById(id) };
    })
    .filter((item) => item.section);

  if (navSections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navSections.forEach((item) => {
            item.link.removeAttribute('aria-current');
            if (item.section === entry.target) item.link.setAttribute('aria-current', 'true');
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    navSections.forEach((item) => navObserver.observe(item.section));
  }

  /* ---------- FAQ acordeón ---------- */
  const faqItems = $$('.faq-list details');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Progreso de lectura + volver arriba ---------- */
  const progressFill = $('.progress-bar__fill');
  const toTop = $('.to-top');
  const hasLegalArticle = $('.legal-article');

  function onScrollProgress() {
    if (progressFill) {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
      progressFill.style.width = (ratio * 100).toFixed(2) + '%';
    }
    if (toTop) toTop.classList.toggle('is-visible', window.scrollY > 700);
  }

  if (progressFill || toTop) {
    onScrollProgress();
    window.addEventListener('scroll', onScrollProgress, { passive: true });
  }

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Tabla de contenidos de legales ---------- */
  const tocNav = $('.legal-toc nav');
  const legalArticle = $('.legal-article');

  if (hasLegalArticle && tocNav) {
    const sections = $$('section[id]', legalArticle).filter((section) => $('h2', section));
    sections.forEach((section) => {
      const heading = $('h2', section);
      const label = heading.textContent.replace(/^\s*\d+[\.\s]*/, '').trim();
      const link = document.createElement('a');
      link.href = '#' + section.id;
      link.textContent = label;
      tocNav.appendChild(link);
    });

    const tocLinks = $$('a', tocNav);
    if ('IntersectionObserver' in window) {
      const tocObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            tocLinks.forEach((link) => {
              const active = link.getAttribute('href') === '#' + entry.target.id;
              link.classList.toggle('is-active', active);
            });
          });
        },
        { rootMargin: '-18% 0px -68% 0px', threshold: 0 }
      );
      sections.forEach((section) => tocObserver.observe(section));
    }
  }
})();
