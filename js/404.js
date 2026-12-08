/**
 * 404.js : Matches index.html hero & navigation behavior
 * - Initializes Lenis, Nav overlay, Cursor, and dynamic year
 * - Reveals 404 display with typo.js kinetic splitChars + weightField
 * - Displays requested path and wires Back button
 */

import { splitChars, revealChars, weightField } from './typo.js';
import { initCursor } from './cursor.js';

const start = () => {
  initLenis();
  initNav();
  initRequestedPath();
  initHero404();
  initCursor();
  initAutoYear();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}

function initHero404() {
  const hero = document.getElementById('not-found');
  const display = document.querySelector('.fw-hero-display');
  const lines = Array.from(document.querySelectorAll('.fw-hero-line'));

  lines.forEach((l) => splitChars(l));

  requestAnimationFrame(() => {
    if (hero) hero.classList.add('is-ready');

    if (display && lines.length) {
      revealChars(lines, {
        mode: 'up',
        dur: 1.05,
        stagger: 0.055,
        lineGap: 0.2,
        delay: 0.08,
        blurEl: lines,
        onDone: () => weightField(display, lines, { radius: 300, boost: 360 }),
      });
    }
  });
}

function initRequestedPath() {
  const pathEl = document.getElementById('fw-404-path');
  if (!pathEl) return;

  const rawPath = window.location.pathname || '/';
  const displayPath = rawPath === '/404.html' ? 'NOT FOUND' : rawPath.toUpperCase();
  pathEl.textContent = displayPath;
  pathEl.title = rawPath;
}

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
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  window.__lenis = lenis;
}

function initNav() {
  const trigger = document.getElementById('nav-menu-btn');
  const overlay = document.getElementById('nav-overlay');
  if (!trigger || !overlay) return;

  const close = () => {
    overlay.classList.remove('is-open');
    trigger.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    overlay.setAttribute('aria-hidden', 'true');
  };
  const open = () => {
    overlay.classList.add('is-open');
    trigger.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    overlay.setAttribute('aria-hidden', 'false');
  };

  trigger.addEventListener('click', () => {
    overlay.classList.contains('is-open') ? close() : open();
  });

  overlay.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => close());
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) close();
  });
}

function initAutoYear() {
  const currentYear = new Date().getFullYear();
  document.querySelectorAll('.fw-dynamic-year').forEach((el) => {
    el.textContent = currentYear;
  });
}
