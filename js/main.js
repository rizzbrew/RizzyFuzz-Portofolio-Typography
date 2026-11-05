/**
 * main.js: orchestrator
 * Init Lenis + Loader + section modules + nav.
 */

import { buildLoaderHTML, initLoader } from './loading-sub.js';
import { initHero, revealHero }       from './hero.js';
import { initAbout }                   from './about.js';
import { initSkills }                  from './skills.js';
import { initExtras }                  from './extras.js';
import { initChapter }                 from './chapter.js';
import { initContact }                 from './contact.js';
import { initFooter }                  from './footer.js';
import { initTimeline }                from './timeline.js';
import { initCredits }                 from './credits.js';
import { initCursor }                  from './cursor.js';
import { initTypo }                    from './typo.js';
import { initWhois }                   from './whois.js';

buildLoaderHTML('home');

document.addEventListener('DOMContentLoaded', async () => {

  initLenis();
  initHero();

  await initLoader();
  revealHero();

  initAbout();
  initWhois();
  initSkills();
  initTimeline();
  initExtras();
  await initCredits();
  initChapter();
  initContact();
  initFooter();
  initTypo();

  initNav();
  initScrollReveal();
  initKeyboard();
  initCursor();
  logConsole();
  initAutoYear();

  // Force ScrollTrigger to recalculate all trigger positions AFTER
  // every pinned section (about, projects, contact) sudah register spacer.
  // Tanpa ini, trigger yang dibuat lebih dulu pakai posisi stale dan
  // animasi section bawah bisa fire saat section atas masih pinned.
  // Posisi ScrollTrigger dihitung ulang setelah font, gambar, dan perubahan tinggi halaman.
  // Di production (jaringan lebih lambat) font/gambar tiba belakangan; tanpa ini trigger
  // memakai posisi lama sehingga teks baru muncul "telat" setelah di-scroll.
  if (window.ScrollTrigger) {
    const ST = window.ScrollTrigger;
    let t = null;
    const refresh = () => { clearTimeout(t); t = setTimeout(() => ST.refresh(), 120); };
    requestAnimationFrame(() => ST.refresh());
    window.addEventListener('load', refresh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(document.body);
  }

  // Handle URL hash on initial load (e.g. from gallery.html or projects.html)
  if (window.location.hash) {
    const hashTarget = document.querySelector(window.location.hash);
    if (hashTarget) {
      setTimeout(() => {
        smoothScrollTo(hashTarget, 0);
      }, 350);
    }
  }
});

// ── LENIS SMOOTH SCROLL ──────────────────────
let lenisInstance = null;

function initLenis() {
  if (typeof Lenis === 'undefined' || typeof gsap === 'undefined') return;

  lenisInstance = new Lenis({
    duration: 1.5,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.6,
  });

  // ScrollTrigger integration: tick Lenis via gsap.ticker,
  // dan trigger ScrollTrigger.update pada setiap scroll event
  if (window.ScrollTrigger) {
    lenisInstance.on('scroll', () => window.ScrollTrigger.update());
    gsap.ticker.add((time) => lenisInstance.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    function raf(time) {
      lenisInstance.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // Expose ke modul lain (anchor scroll, back-to-top)
  window.__lenis = lenisInstance;
}

function smoothScrollTo(target, offset = -60) {
  if (window.__lenis) {
    window.__lenis.scrollTo(target, { offset, duration: 1.2 });
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (el) window.scrollTo({ top: el.offsetTop + offset, behavior: 'smooth' });
  }
}

// ── NAV : logo + menu button + fullscreen overlay ──
function initNav() {
  const trigger = document.getElementById('nav-menu-btn');
  const overlay = document.getElementById('nav-overlay');
  if (!trigger || !overlay) return;

  const close = () => {
    overlay.classList.remove('is-open');
    trigger.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
  };
  const open = () => {
    overlay.classList.add('is-open');
    trigger.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
  };

  trigger.addEventListener('click', () => {
    overlay.classList.contains('is-open') ? close() : open();
  });

  // Smooth scroll dari link overlay & semua anchor links + auto close
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      close();
      smoothScrollTo(target, 0);
    });
  });

  // Esc to close
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) close();
  });
}

// ── SCROLL REVEAL ────────────────────────────
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 60);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ── KEYBOARD SHORTCUTS ───────────────────────
function initKeyboard() {
  const map = {
    '1': 'home',
    '2': 'about',
    '3': 'whois',
    '4': 'skills',
    '5': 'projects',
    '6': 'fursona-gallery',
    '7': 'web-credits',
    '8': 'contact'
  };

  document.addEventListener('keydown', e => {
    if (map[e.key] && !e.ctrlKey && !e.altKey && !e.metaKey
        && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      const target = document.getElementById(map[e.key]);
      if (target) smoothScrollTo(target, 0);
    }
  });
}

// ── CONSOLE EGG ──────────────────────────────
function logConsole() {
  console.log('%cRizzyFuzz', 'color:#302995;font-size:24px;font-weight:bold;letter-spacing:0.1em;');
  console.log('%cGitHub: github.com/rizzbrew', 'color:#666;font-size:12px;');
}

// ── AUTO CURRENT YEAR ────────────────────────
function initAutoYear() {
  const currentYear = new Date().getFullYear();
  
  // 1. All elements with .fw-dynamic-year class
  document.querySelectorAll('.fw-dynamic-year').forEach(el => {
    el.textContent = currentYear;
  });

  // 2. SVG Lanyard text path (repeating string)
  const lanyardTextPath = document.getElementById('lanyard-text-path');
  if (lanyardTextPath) {
    lanyardTextPath.textContent = `RIZZYFUZZ · PORTFOLIO ${currentYear} · RIZZYFUZZ · PORTFOLIO ${currentYear} · RIZZYFUZZ · PORTFOLIO ${currentYear} · RIZZYFUZZ · PORTFOLIO ${currentYear} · RIZZYFUZZ · PORTFOLIO ${currentYear} · RIZZYFUZZ · PORTFOLIO ${currentYear} ·`;
  }
}
