import { splitChars, REDUCED } from './typo.js';

/**
 * chapter.js: burnt-sienna interstitial
 * 1. Reveal "Let's talk." words via ScrollTrigger scrub.
 * 2. Infinite marquee loop (GSAP, scroll-aware speed boost).
 */

export function initChapter() {
  const section = document.getElementById('chapter-break');
  if (!section || typeof gsap === 'undefined') return;

  const ST = window.ScrollTrigger;
  const words = section.querySelectorAll('.fw-chapter-word-inner');
  const tracks = Array.from(section.querySelectorAll('.fw-chapter-marquee-track'));

  // "Let's talk." : tiap huruf naik dari balik topeng kata, sedikit berputar,
  // dikendalikan scroll (scrub) — huruf, bukan kata, yang jadi satuan gerak.
  if (words.length) {
    const chars = Array.from(words).flatMap((w) => splitChars(w));
    if (REDUCED) {
      section.querySelectorAll('.fw-chapter-word-inner').forEach((w) => w.classList.add('ty-done'));
    } else {
      gsap.set(chars, { opacity: 1, yPercent: 118, rotate: 9, transformOrigin: '0% 100%' });
      const vars = {
        yPercent: 0,
        rotate: 0,
        ease: 'power4.out',
        stagger: 0.045,
      };
      if (ST) {
        gsap.to(chars, {
          ...vars,
          scrollTrigger: { trigger: section, start: 'top 78%', end: 'top 22%', scrub: 0.6 },
        });
      } else {
        gsap.to(chars, { ...vars, duration: 1 });
      }
    }
  }

  tracks.forEach((t, i) => {
    initMarquee(t, section, i % 2 === 0 ? 1 : -1);
    if (ST) {
      gsap.set(t, { opacity: 0, y: 30 });
      gsap.to(t, {
        opacity: 1,
        y: 0,
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          end: 'top 45%',
          scrub: 1,
        },
      });
    }
  });
}

/**
 * Marquee kinetik — loop sungguhan.
 *  - dir  : 1 = ke kiri, -1 = ke kanan (baris kedua berlawanan arah)
 *  - Posisi dihitung sendiri tiap frame lalu di-wrap (modulo) terhadap lebar SATU putaran,
 *    jadi tidak ada lompatan di titik sambung walau lebar berubah.
 *  - Lebar satu putaran diukur dari offsetLeft (layout), BUKAN getBoundingClientRect:
 *    yang terakhir ikut membesar oleh skewX dan salah bila font belum termuat.
 *    Diukur ulang saat font siap, saat resize, dan saat track berubah ukuran.
 *  - Kecepatan DAN kemiringan (skewX) ikut kecepatan scroll Lenis; arah berbalik saat scroll ke atas.
 */
export function initMarquee(track, section, dir = 1) {
  const gsap = window.gsap;
  const original = Array.from(track.children).map((el) => el.cloneNode(true));
  const n = original.length;
  let half = 0;
  let pos = 0;

  const measure = () => {
    // buang klon lama, susun ulang dari satu set asli
    while (track.children.length > n) track.removeChild(track.lastChild);
    const first = track.children[0];
    const gap = parseFloat(getComputedStyle(track).columnGap || '0') || 0;
    const last = track.children[n - 1];
    // lebar satu set = ujung kanan elemen terakhir - ujung kiri elemen pertama + gap
    half = last.offsetLeft + last.offsetWidth - first.offsetLeft + gap;
    if (half < 10) return;
    // cukup klon supaya track selalu menutupi viewport + satu putaran
    let guard = 0;
    while (track.scrollWidth < half + window.innerWidth + 80 && guard++ < 12) {
      original.forEach((node) => track.appendChild(node.cloneNode(true)));
    }
  };

  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  window.addEventListener('load', measure);
  let rz = null;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(measure, 120); });

  const BASE = 60; // px per detik
  let boost = 0, skew = 0, inView = true;
  const ST = window.ScrollTrigger;
  if (ST) {
    ST.create({
      trigger: section, start: 'top bottom', end: 'bottom top',
      onToggle: (self) => { inView = self.isActive; },
    });
  }

  const tick = (time, dt) => {
    if (!inView || !half) return;
    const seconds = Math.min(dt, 100) / 1000;
    let speed = BASE * 1.25;
    let sign = 1;
    if (!REDUCED) {
      const v = window.__lenis ? window.__lenis.velocity : 0;
      sign = v < -0.2 ? -1 : 1;
      boost += (Math.min(Math.abs(v), 40) - boost) * 0.1;
      skew += (Math.max(-9, Math.min(9, -v * 0.28)) - skew) * 0.12;
      speed = BASE * (1.25 + boost * 0.35);
    } else {
      speed = 0;
    }
    // dir 1 → track bergeser ke kiri (pos bertambah); dir -1 → ke kanan
    pos += dir * sign * speed * seconds;
    const wrapped = ((pos % half) + half) % half;
    gsap.set(track, { x: -wrapped, skewX: skew });
  };
  gsap.ticker.add(tick);
}
