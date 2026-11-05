import { splitChars } from './typo.js';

/**
 * about.js : pinned manifesto + word-by-word reveal
 *
 * Stages (scrub timeline):
 *   0.00 to 0.10: HOLD (pin grab, fast-scroller catch-up)
 *   0.10 to 0.75: words reveal in stagger
 *   0.78 to 0.88: signature
 *   0.88 to 1.00: cue
 */

export function initAbout() {
  const gsap = window.gsap;
  const ST   = window.ScrollTrigger;

  const sec = document.getElementById('about');
  if (!sec) return;

  const manifesto = sec.querySelector('.fw-about-manifesto');
  const sign      = sec.querySelector('.fw-about-sign');
  const cue       = sec.querySelector('.fw-about-cue');
  const pin       = sec.querySelector('.fw-about-pin');
  const ghost     = sec.querySelector('#about-ghost');
  if (!manifesto || !pin) return;

  // Split manifesto menjadi huruf (struktur <em class="ty-mark"> dipertahankan).
  // Tiap huruf redup -> penuh mengikuti scroll, seperti kalimat yang "dibaca" pelan-pelan.
  const wordEls = splitChars(manifesto, 'words');
  const marks   = Array.from(manifesto.querySelectorAll('.ty-mark'));

  if (!gsap || !ST || !wordEls.length) {
    manifesto.classList.add('ty-done');
    marks.forEach(m => m.style.setProperty('--u', 1));
    [sign, cue].forEach(el => { if (el) { el.style.opacity = 1; el.style.transform = 'none'; } });
    return;
  }

  gsap.registerPlugin(ST);

  gsap.set(wordEls, { opacity: 0.12, yPercent: 30 });
  gsap.set(marks, { '--u': 0 });
  if (sign) gsap.set(sign, { opacity: 0, y: 14 });
  if (cue)  gsap.set(cue,  { opacity: 0, y: 14 });

  const isMobile = window.innerWidth <= 900;
  const budget = isMobile ? 1.8 : 2.4;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: sec,
      start: 'top top',
      end: () => `+=${window.innerHeight * budget}`,
      pin: pin,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
    defaults: { ease: 'power2.out' },
  });

  const REVEAL_DUR = 0.14;
  const REVEAL_SPAN = 0.58;
  const stagger = wordEls.length > 1
    ? REVEAL_SPAN / (wordEls.length - 1)
    : 0;

  tl.to(wordEls, {
    opacity: 1, yPercent: 0,
    duration: REVEAL_DUR,
    ease: 'power3.out',
    stagger,
  }, 0.10);

  // Penekanan: garis bawah digambar pada kata kunci setelah kalimat terbaca
  tl.to(marks, { '--u': 1, duration: 0.07, ease: 'power2.out', stagger: 0.04 }, 0.72);

  if (sign) tl.to(sign, { opacity: 1, y: 0, duration: 0.10 }, 0.80);
  if (cue)  tl.to(cue,  { opacity: 1, y: 0, duration: 0.10 }, 0.88);

  // Ghost text parallax: fade in low, slide across, fade out.
  // Capped at 0.05 max so it stays background texture (not solid text).
  if (ghost) {
    gsap.set(ghost, { xPercent: 12, opacity: 0 });
    tl.to(ghost, { opacity: 0.05,  duration: 0.12, ease: 'power1.out' }, 0.04);
    tl.to(ghost, { xPercent: -32,  duration: 0.92, ease: 'none' },        0.04);
    tl.to(ghost, { opacity: 0,     duration: 0.18, ease: 'power1.in' },   0.82);
  }
}
