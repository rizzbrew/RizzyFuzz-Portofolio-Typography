/**
 * projects-page.js : entry point for standalone /projects page
 * Lightweight orchestrator — only inits what's needed for this page.
 */

import { buildLoaderHTML, initLoader } from './loading-sub.js';
import { initProjects } from './projects.js';
import { initTypo, autoRefresh } from './typo.js';
import { initCursor }   from './cursor.js';

buildLoaderHTML('work');

const start = async () => {
  initLenis();
  initNav();

  const projectsPromise = initProjects();

  await initLoader();
  await projectsPromise;

  initCursor();
  initAutoYear();
  initTypo();
  autoRefresh();

  if (window.ScrollTrigger) {
    requestAnimationFrame(() => window.ScrollTrigger.refresh());
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}

// ── LENIS SMOOTH SCROLL ──
function initLenis() {
  if (typeof Lenis === 'undefined' || typeof gsap === 'undefined') return;

  const lenis = new Lenis({
    duration: 1.5,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.6,
  });

  if (window.ScrollTrigger) {
    lenis.on('scroll', () => window.ScrollTrigger.update());
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }

  window.__lenis = lenis;
}

// ── NAV ──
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

  // Close on link click
  overlay.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => close());
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) close();
  });
}

// ── AUTO YEAR ──
function initAutoYear() {
  const currentYear = new Date().getFullYear();
  document.querySelectorAll('.fw-dynamic-year').forEach(el => {
    el.textContent = currentYear;
  });
}
