/**
 * loading-sub.js : loader for Home / Work / Gallery.
 * The pixel  (logo.png) is rebuilt from loose pixels as the page loads:
 * pixels drift in the dark, snap into place from the chin up, cyan lightning
 * pixels flicker, then the camera pushes through the wolf and an iris closes.
 * Same API as loading.js (buildLoaderHTML / initLoader).
 */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeBack = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

const PHRASES = ['Gathering pixels', 'Stitching the wolf', 'Adding a spark', 'Almost awake'];
const GRID = 64;

export function buildLoaderHTML() {
  const el = document.getElementById('fw-loader');
  if (!el || el.dataset.built) return;
  el.dataset.built = '1';
  el.innerHTML = `
    <div class="fw-sl-bg" aria-hidden="true">
      <div class="fw-sl-horizon"></div>
      <div class="fw-sl-blob a"></div><div class="fw-sl-blob b"></div><div class="fw-sl-blob c"></div>
      <div class="fw-sl-grain"></div>
    </div>
    <div class="fw-sl-stage" id="fw-sl-stage">
      <div class="fw-sl-wolf">
        <div class="fw-sl-ring" id="fw-sl-ring"></div>
        <canvas id="fw-sl-canvas" aria-hidden="true"></canvas>
        <p class="fw-sl-caption" id="fw-sl-caption">${PHRASES[0]}</p>
      </div>
    </div>
    <div class="fw-sl-foot"><span id="fw-sl-num">0</span><small>%</small></div>
    <div class="fw-sl-line-bar"><i id="fw-sl-fill"></i></div>`;
}

function loadParticles(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = GRID;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.imageSmoothingEnabled = false;
      x.drawImage(img, 0, 0, GRID, GRID);
      const d = x.getImageData(0, 0, GRID, GRID).data;
      const out = [];
      for (let gy = 0; gy < GRID; gy++) {
        for (let gx = 0; gx < GRID; gx++) {
          const i = (gy * GRID + gx) * 4;
          if (d[i + 3] < 140) continue;
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const cyan = b > 150 && b - r > 70;
          const rnd = Math.random();
          out.push({
            gx, gy, color: `rgb(${r},${g},${b})`, cyan,
            delay: clamp(0.62 * (1 - gy / GRID) + 0.38 * rnd),
            // scattered start: ring-ish cloud around the wolf
            sx: (Math.random() * 2 - 1) * GRID * 0.95 + GRID / 2,
            sy: (Math.random() * 2 - 1) * GRID * 0.8 + GRID / 2,
            ph: Math.random() * 6.28, fl: Math.random(),
          });
        }
      }
      resolve(out);
    };
    img.onerror = () => resolve([]);
    img.src = src;
  });
}

export function initLoader() {
  return new Promise(async resolve => {
    const el = document.getElementById('fw-loader');
    if (!el) { resolve(); return; }
    const gsap = window.gsap;
    const $ = id => document.getElementById(id);
    const numEl = $('fw-sl-num'), fill = $('fw-sl-fill'), stage = $('fw-sl-stage');
    const canvas = $('fw-sl-canvas'), cap = $('fw-sl-caption'), ring = $('fw-sl-ring');
    const ctx = canvas ? canvas.getContext('2d') : null;

    const parts = await loadParticles('assets/img/logo/logo.png');

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let S = 0, cell = 0;
    const fit = () => {
      if (!canvas) return;
      S = Math.round(Math.min(window.innerWidth * 0.72, window.innerHeight * 0.58, 520));
      canvas.style.width = canvas.style.height = S + 'px';
      canvas.width = canvas.height = Math.round(S * dpr);
      cell = canvas.width / GRID;
    };
    fit();
    window.addEventListener('resize', fit);

    const MIN = 2800;
    let done = false, doneAt = 0, phrase = 0;
    const start = performance.now();

    const draw = (now, p) => {
      if (!ctx) return;
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const flash = done ? clamp(1 - (now - doneAt) / 500) : 0;
      for (const q of parts) {
        const k = easeOut(clamp((p - q.delay * 0.78) / 0.22));
        const kb = clamp((p - q.delay * 0.78) / 0.22);
        // loose pixels float, assembled ones sit still
        const driftX = Math.sin(t * 1.3 + q.ph) * 1.4 * (1 - k);
        const driftY = Math.cos(t * 1.1 + q.ph) * 1.4 * (1 - k);
        const e = kb > 0 ? easeBack(kb) : 0;
        const x = q.sx + (q.gx - q.sx) * (kb >= 1 ? 1 : (kb > 0 ? e : 0)) + driftX;
        const y = q.sy + (q.gy - q.sy) * (kb >= 1 ? 1 : (kb > 0 ? e : 0)) + driftY;
        let a = 0.16 + 0.84 * k;
        if (q.cyan && done) a = 0.55 + 0.45 * Math.sin(t * 40 + q.fl * 9) * flash + 0.45 * (1 - flash);
        ctx.globalAlpha = clamp(a);
        ctx.fillStyle = q.color;
        const sz = cell * (1 + 0.5 * (1 - k)); // loose pixels a bit bigger/softer
        ctx.fillRect(x * cell, y * cell, sz + 0.6, sz + 0.6);
        if (q.cyan && k >= 1) {
          // pulsing glow on lightning pixels once placed
          ctx.globalAlpha = 0.22 + 0.2 * Math.sin(t * 6 + q.fl * 6) + flash * 0.5;
          ctx.fillRect((q.gx - 0.6) * cell, (q.gy - 0.6) * cell, cell * 2.2, cell * 2.2);
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = now => {
      const el_ = now - start;
      const tt = Math.min(1, el_ / MIN);
      const v = done ? 100 : Math.min(92, (1 - Math.pow(1 - tt, 2.2)) * 92);
      const p = v / 100;
      if (numEl) numEl.textContent = Math.floor(v);
      if (fill) fill.style.transform = `scaleX(${p})`;
      const ph = Math.min(PHRASES.length - 1, Math.floor(p * PHRASES.length));
      if (ph !== phrase && cap) {
        phrase = ph; cap.textContent = PHRASES[ph];
        cap.classList.remove('is-in'); void cap.offsetWidth; cap.classList.add('is-in');
      }
      // camera drift: slow, never still
      if (stage && !stage.dataset.exit) stage.style.transform = `scale(${(1 + el_ / 1000 * 0.02).toFixed(4)})`;
      draw(now, p);
      if (!stage || !stage.dataset.stop) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    const imgs = Promise.all([...document.querySelectorAll('img[src]:not([loading="lazy"])')].map(i =>
      i.complete ? 1 : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); })));
    await Promise.all([Promise.race([Promise.all([fonts, imgs]), sleep(4000)]), sleep(MIN)]);

    done = true; doneAt = performance.now();
    if (numEl) numEl.textContent = '100';
    if (fill) fill.style.transform = 'scaleX(1)';
    if (cap) { cap.textContent = 'Awake'; cap.classList.remove('is-in'); void cap.offsetWidth; cap.classList.add('is-in'); }
    if (ring) ring.classList.add('is-go');
    await sleep(750);

    // exit: camera pushes through the wolf, iris closes on the page
    if (stage) stage.dataset.exit = '1';
    if (gsap && stage) {
      const tl = gsap.timeline();
      tl.to(stage, { scale: 12, duration: 0.95, ease: 'power3.in' })
        .to(el, { clipPath: 'circle(0% at 50% 46%)', duration: 0.7, ease: 'power3.inOut' }, '<0.3');
      await tl.then();
    } else {
      await sleep(300);
    }
    if (stage) stage.dataset.stop = '1';
    window.removeEventListener('resize', fit);
    el.remove();
    resolve();
  });
}
