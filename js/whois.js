/**
 * whois.js : "Behind the name"
 *  - foto dibuka dengan clip-path (tirai naik) + gambar zoom-out
 *  - foto parallax pelan saat scroll
 *  - baris fakta masuk berurutan, ghost "WAHYU" bergeser
 * Judul ditangani typo.js ([data-ty]).
 */
import { REDUCED } from './typo.js';
import { initMarquee } from './chapter.js';

export function initWhois() {
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  const sec = document.getElementById('whois');
  if (!sec || !gsap || !ST) return;
  const mq = sec.querySelector('#whois-marquee');
  if (mq) initMarquee(mq, sec, 1);
  if (REDUCED) return;
  gsap.registerPlugin(ST);

  const frame = sec.querySelector('.fw-whois-frame');
  const img = sec.querySelector('.fw-whois-frame img');
  const photo = sec.querySelector('.fw-whois-photo');
  const badge = sec.querySelector('.fw-whois-badge');
  const facts = sec.querySelectorAll('.fw-whois-fact');
  const lead = sec.querySelector('.fw-whois-lead');
  const link = sec.querySelector('.fw-whois-link');
  const ghost = sec.querySelector('#whois-ghost');
  const cap = sec.querySelector('figcaption');

  gsap.set(frame, { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.set(img, { scale: 1.35 });
  gsap.set([badge, cap], { opacity: 0 });
  gsap.set([lead, ...facts, link], { opacity: 0, y: 26 });

  ST.create({
    trigger: photo,
    start: 'top 82%',
    once: true,
    onEnter() {
      const tl = gsap.timeline();
      tl.to(frame, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' }, 0)
        .to(img, { scale: 1, duration: 1.8, ease: 'power3.out' }, 0)
        .to(badge, { opacity: 1, duration: 0.8 }, 0.9)
        .to(cap, { opacity: 1, duration: 0.8 }, 1.0);
    },
  });

  ST.create({
    trigger: lead,
    start: 'top 88%',
    once: true,
    onEnter() {
      gsap.to([lead, ...facts, link], {
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09,
      });
    },
  });

  // parallax: foto naik sedikit lebih lambat dari scroll
  gsap.fromTo(photo, { y: 36 }, {
    y: -36, ease: 'none', immediateRender: false,
    scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
  });

  if (ghost) {
    gsap.fromTo(ghost, { xPercent: 6 }, {
      xPercent: -26, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
    });
  }
}
