/**
 * 404.js : Kinetic Page Not Found Motion
 * Built upon bang-motion techniques:
 * - Dynamic letter staggers with directional motion
 * - Ambient camera & mouse parallax tilt
 * - Micro kinetic pulses for constant life
 */

import { initCursor } from './cursor.js';

document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initBangMotion();
  initParallax();
  initAutoYear();
});

function initBangMotion() {
  const gsap = window.gsap;
  if (!gsap) return;

  const numChars = document.querySelectorAll('.fw-404-num span');
  const lead     = document.querySelector('.fw-404-lead');
  const desc     = document.querySelector('.fw-404-desc');
  const chips    = document.querySelectorAll('.fw-404-chip');
  const buttons  = document.querySelectorAll('.fw-404-btn');
  const glow1    = document.querySelector('.fw-404-glow-1');
  const glow2    = document.querySelector('.fw-404-glow-2');

  // Initial setup
  gsap.set(numChars, { opacity: 0, y: 100, scale: 0.8, rotateX: -40 });
  gsap.set([lead, desc], { opacity: 0, y: 28 });
  gsap.set(chips, { opacity: 0, scale: 0.9, y: 14 });
  gsap.set(buttons, { opacity: 0, y: 22, scale: 0.96 });
  if (glow1) gsap.set(glow1, { scale: 0.6, opacity: 0 });

  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  // 1. Background glow expands
  if (glow1) {
    tl.to(glow1, { scale: 1, opacity: 1, duration: 1.4, ease: 'expo.out' }, 0);
  }

  // 2. Kinetic "404" digits slam in with explosive stagger
  tl.to(numChars, {
    opacity: 1,
    y: 0,
    scale: 1,
    rotateX: 0,
    duration: 1.2,
    stagger: 0.12,
    ease: 'expo.out'
  }, 0.15);

  // 3. Editorial headline & description glide in
  tl.to(lead, {
    opacity: 1,
    y: 0,
    duration: 0.9,
    ease: 'power3.out'
  }, '-=0.6')
  .to(desc, {
    opacity: 1,
    y: 0,
    duration: 0.8,
    ease: 'power3.out'
  }, '-=0.5');

  // 4. Meta chips and Action buttons spring in
  tl.to(chips, {
    opacity: 1,
    scale: 1,
    y: 0,
    duration: 0.6,
    stagger: 0.08,
    ease: 'back.out(1.6)'
  }, '-=0.4')
  .to(buttons, {
    opacity: 1,
    scale: 1,
    y: 0,
    duration: 0.7,
    stagger: 0.1,
    ease: 'back.out(1.4)'
  }, '-=0.3');

  // 5. Continuous subtle floating ambient pulse
  if (glow1 && glow2) {
    gsap.to([glow1, glow2], {
      scale: 1.15,
      duration: 4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    });
  }
}

function initParallax() {
  const stage = document.querySelector('.fw-404-stage');
  const ghost = document.querySelector('.fw-404-ghost-text');
  if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let mouseX = 0;
  let mouseY = 0;
  let currentX = 0;
  let currentY = 0;

  window.addEventListener('mousemove', (e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    mouseX = (e.clientX - cx) / cx;
    mouseY = (e.clientY - cy) / cy;
  }, { passive: true });

  const loop = () => {
    currentX += (mouseX - currentX) * 0.08;
    currentY += (mouseY - currentY) * 0.08;

    stage.style.transform = `translate3d(${currentX * 14}px, ${currentY * 14}px, 0)`;
    if (ghost) {
      ghost.style.transform = `translate(-50%, -50%) translate3d(${currentX * -28}px, ${currentY * -28}px, 0)`;
    }

    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

function initAutoYear() {
  const currentYear = new Date().getFullYear();
  document.querySelectorAll('.fw-dynamic-year').forEach(el => {
    el.textContent = currentYear;
  });
}

