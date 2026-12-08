/**
 * loading-sub.js : Minimal editorial curtain loader for Home / Work / Gallery.
 * Matches the site's Fraunces + JetBrains Mono aesthetic with a fast upward wipe.
 */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PAGES = {
  home:    { tag: 'PORTFOLIO', title: 'Rizzy<em>Fuzz.</em>' },
  work:    { tag: 'ARCHIVE',   title: 'Selected <em>Work.</em>' },
  gallery: { tag: 'ARCHIVE',   title: 'Fursona <em>Gallery.</em>' },
};

export function buildLoaderHTML(page = 'home') {
  const el = document.getElementById('fw-loader');
  if (!el || el.dataset.built) return;
  el.dataset.built = '1';

  const cfg = PAGES[page] || PAGES.home;

  el.innerHTML = `
    <div class="fw-ld-top">
      <span>RIZZYFUZZ</span>
      <span class="fw-ld-top-tag">${cfg.tag}</span>
    </div>
    <div class="fw-ld-center">
      <p class="fw-ld-title" aria-hidden="true">
        <span class="fw-ld-title-inner" id="fw-ld-word">${cfg.title}</span>
      </p>
    </div>
    <div class="fw-ld-bottom-wrap">
      <div class="fw-ld-line" aria-hidden="true">
        <span class="fw-ld-line-fill" id="fw-ld-fill"></span>
      </div>
      <div class="fw-ld-bottom">
        <span>BITUNG, ID</span>
        <span class="fw-ld-pct" id="fw-ld-num">00</span>
      </div>
    </div>`;
}

export function initLoader() {
  return new Promise(async (resolve) => {
    const el = document.getElementById('fw-loader');
    if (!el) { resolve(); return; }

    const reduced =
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches;

    const word = document.getElementById('fw-ld-word');
    const fill = document.getElementById('fw-ld-fill');
    const numEl = document.getElementById('fw-ld-num');
    const gsap = window.gsap;

    if (reduced) {
      if (word) word.style.transform = 'none';
      if (fill) fill.style.transform = 'scaleX(1)';
      if (numEl) numEl.textContent = '100';
      await sleep(120);
      el.remove();
      resolve();
      return;
    }

    // Reveal editorial title cleanly
    if (gsap && word) {
      gsap.to(word, { y: 0, duration: 0.65, ease: 'expo.out' });
    } else if (word) {
      word.style.transform = 'translateY(0)';
    }

    const MIN_MS = 750;
    const start = performance.now();
    let finished = false;
    let rafId = null;

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / MIN_MS);
      const pct = finished ? 100 : Math.min(92, Math.floor((1 - Math.pow(1 - t, 2.4)) * 92));

      if (numEl) numEl.textContent = String(pct).padStart(2, '0');
      if (fill) fill.style.transform = `scaleX(${pct / 100})`;

      if (!finished) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    const imgs = Promise.all(
      [...document.querySelectorAll('img[src]:not([loading="lazy"])')].map((img) =>
        img.complete
          ? 1
          : new Promise((r) => {
              img.addEventListener('load', r, { once: true });
              img.addEventListener('error', r, { once: true });
            })
      )
    );

    await Promise.all([
      Promise.race([Promise.all([fonts, imgs]), sleep(1600)]),
      sleep(MIN_MS),
    ]);

    finished = true;
    cancelAnimationFrame(rafId);
    if (numEl) numEl.textContent = '100';
    if (fill) fill.style.transform = 'scaleX(1)';

    await sleep(140);

    // Upward curtain wipe matching .fw-nav-overlay
    if (gsap) {
      await gsap.to(el, {
        yPercent: -100,
        duration: 0.62,
        ease: 'power4.inOut',
      });
    } else {
      el.style.transition = 'opacity 0.25s ease';
      el.style.opacity = '0';
      await sleep(250);
    }

    el.remove();
    resolve();
  });
}
