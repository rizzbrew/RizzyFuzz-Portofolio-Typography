/**
 * extras.js : Stats & Now Snapshot
 *
 * - Stats: scrubbed scroll up/down reveal of .fw-stat-content (keeping grid borders static) + count-up.
 * - Now:   scrubbed scroll up/down reveal of snapshot list items + left panel slide.
 */

export function initExtras() {
  initStats();
  initNow();
}

function initStats() {
  const gsap = window.gsap;
  const ST   = window.ScrollTrigger;
  const sec  = document.getElementById('stats');
  if (!sec) return;

  const heading  = sec.querySelector('.fw-stats-heading');
  const contents = sec.querySelectorAll('.fw-stat-content');
  const nums     = sec.querySelectorAll('.fw-stat-value-num');

  if (!gsap || !ST) {
    if (heading) heading.style.opacity = 1;
    contents.forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; });
    nums.forEach((el) => { el.textContent = el.dataset.target || '0'; });
    return;
  }

  gsap.registerPlugin(ST);

  gsap.set(contents, { opacity: 0, y: 40 });
  gsap.to(contents, {
    opacity: 1,
    y: 0,
    stagger: 0.12,
    scrollTrigger: {
      trigger: '.fw-stats-grid',
      start: 'top 85%',
      end: 'top 45%',
      scrub: 1,
    },
  });

  // Animated count-up for numbers
  nums.forEach((num) => {
    const target = parseFloat(num.dataset.target || '0');
    const obj = { val: 0 };
    gsap.to(obj, {
      val: target,
      duration: 1.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: num,
        start: 'top 88%',
        toggleActions: 'play none none none',
      },
      onUpdate: () => {
        num.textContent = Math.round(obj.val);
      },
    });
  });
}

function initNow() {
  const gsap = window.gsap;
  const ST   = window.ScrollTrigger;
  const sec  = document.getElementById('now');
  if (!sec) return;

  const left  = sec.querySelector('.fw-now-left');
  const items = sec.querySelectorAll('.fw-now-item');

  if (!gsap || !ST) {
    if (left) left.style.opacity = 1;
    items.forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; });
    return;
  }

  gsap.registerPlugin(ST);

  if (left) {
    gsap.set(left, { x: -28 });
    gsap.to(left, {
      x: 0,
      scrollTrigger: {
        trigger: sec,
        start: 'top 88%',
        end: 'top 45%',
        scrub: 1,
      },
    });
  }

  gsap.set(items, { opacity: 0, y: 32 });
  gsap.to(items, {
    opacity: 1,
    y: 0,
    stagger: 0.12,
    scrollTrigger: {
      trigger: '.fw-now-list',
      start: 'top 88%',
      end: 'bottom 60%',
      scrub: 1,
    },
  });
}
