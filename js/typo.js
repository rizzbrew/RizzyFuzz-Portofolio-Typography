/**
 * typo.js : kinetic typography toolkit
 *
 * Teknik diadaptasi dari bang-motion (references/techniques.md):
 *   §1  tipografi hidup  : split per huruf, masuk dari bawah dengan scaleY,
 *                          arah masuk bergantian (up / left / flip / down)
 *   §2  motion blur berarah : feGaussianBlur dengan stdDeviation "x y" terpisah,
 *                          dipasang saat tween mulai & DILEPAS saat selesai
 *   §1  penekanan kata    : garis bawah yang digambar (--u) pada kata kunci
 *   §9  ketikan/angka hidup (dipakai lewat gsap tween, bukan setInterval)
 *   +   weight field      : bobot variable font (Fraunces) naik dekat kursor
 *
 * Semua modul lain cukup import dari sini.
 */

const NS = 'http://www.w3.org/2000/svg';
let uid = 0;

export const REDUCED =
  typeof matchMedia === 'function' &&
  matchMedia('(prefers-reduced-motion: reduce)').matches;

const G = () => window.gsap;
const ST = () => window.ScrollTrigger;

/* ───────────────────────────────────────────
   splitChars(el)
   Pecah teks (termasuk teks di dalam <em>, <span>, dst) menjadi
   .ty-w (kata, nowrap) > .ty-ch (huruf). Struktur elemen asli dipertahankan,
   jadi gaya <em> italic / gradient tetap jalan.
   Teks asli disalin ke .ty-sr (screen-reader only) dan huruf di-aria-hidden.
   ─────────────────────────────────────────── */
export function splitChars(el, unit) {
  if (!el) return [];
  // unit 'words' : satu kata = satu bagian gerak. Kerning & ligatur (ff, fi, J-u) tetap utuh,
  // jadi dipakai untuk teks panjang/serif. 'chars' hanya untuk judul pendek huruf besar.
  unit = unit || el.dataset.tyUnit || 'chars';
  if (el._tyChars) return el._tyChars;

  const plain = el.textContent.replace(/\s+/g, ' ').trim();
  const chars = [];

  const walk = (node) => {
    Array.from(node.childNodes).forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(' '));
            return;
          }
          const w = document.createElement('span');
          w.className = 'ty-w';
          w.setAttribute('aria-hidden', 'true');
          if (unit === 'words') {
            w.classList.add('ty-ch');
            w.textContent = part;
            chars.push(w);
          } else {
            Array.from(part).forEach((c) => {
              const s = document.createElement('span');
              s.className = 'ty-ch';
              s.textContent = c;
              w.appendChild(s);
              chars.push(s);
            });
          }
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.classList.contains('ty-unit')) {
        // elemen yang dianimasikan utuh (mis. pill) — tidak dipecah
        n.classList.add('ty-ch');
        chars.push(n);
      } else if (n.nodeType === 1 && !/^(BR|IMG|SVG|SCRIPT)$/i.test(n.tagName)) {
        walk(n);
      }
    });
  };
  walk(el);

  const sr = document.createElement('span');
  sr.className = 'ty-sr';
  sr.textContent = plain;
  el.prepend(sr);

  el._tyChars = chars;
  el.classList.add('ty-split');
  return chars;
}

/* ───────────────────────────────────────────
   Motion blur berarah (SVG feGaussianBlur)
   axis 'y' → kabur vertikal (gerak naik/turun)
   axis 'x' → kabur horizontal (gerak kiri/kanan)
   ─────────────────────────────────────────── */
function directionalBlur(el, { from, to = 0, dur, ease = 'power2.out', axis = 'y', at = 0, tl }) {
  const gsap = G();
  const id = 'ty-f' + uid++;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
  svg.innerHTML =
    `<filter id="${id}" x="-30%" y="-70%" width="160%" height="240%" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur stdDeviation="0 0"/></filter>`;
  document.body.appendChild(svg);
  const fe = svg.querySelector('feGaussianBlur');

  const o = { v: from };
  const paint = () => {
    const a = o.v.toFixed(2);
    const b = (o.v * 0.06).toFixed(2);
    fe.setAttribute('stdDeviation', axis === 'y' ? `${b} ${a}` : `${a} ${b}`);
  };
  paint();

  tl.to(
    o,
    {
      v: to,
      duration: dur,
      ease,
      onStart() {
        el.style.filter = `url(#${id})`;
      },
      onUpdate: paint,
      onComplete() {
        // filter SVG membuat elemen di-rasterize ulang tiap frame → lepas saat selesai
        el.style.filter = '';
        svg.remove();
      },
    },
    at
  );
}

/* ───────────────────────────────────────────
   Pintu masuk huruf. Empat varian, dipilih bergantian per judul
   (aturan #3 bang-motion: dua judul berurutan tidak boleh sama arah).
   ─────────────────────────────────────────── */
const ENTRIES = {
  up: {
    from: { opacity: 0, yPercent: 70, scaleY: 1.5 },
    to: { opacity: 1, yPercent: 0, scaleY: 1, ease: 'power4.out' },
    axis: 'y',
    origin: '50% 100%',
  },
  down: {
    from: { opacity: 0, yPercent: -70, scaleY: 1.5 },
    to: { opacity: 1, yPercent: 0, scaleY: 1, ease: 'power4.out' },
    axis: 'y',
    origin: '50% 0%',
  },
  left: {
    from: { opacity: 0, xPercent: -55 },
    to: { opacity: 1, xPercent: 0, ease: 'power4.out' },
    axis: 'x',
    origin: '50% 50%',
  },
  flip: {
    from: { opacity: 0, rotateX: -95, yPercent: 30, transformPerspective: 700 },
    to: { opacity: 1, rotateX: 0, yPercent: 0, ease: 'expo.out' },
    axis: 'y',
    origin: '50% 100%',
  },
};
export const MODES = Object.keys(ENTRIES);

function fontPx(el) {
  return parseFloat(getComputedStyle(el).fontSize) || 48;
}

function markDone(el, chars) {
  el.classList.add('ty-done');
  const gsap = G();
  if (gsap) gsap.set(chars, { clearProps: 'transform,opacity,willChange,transformOrigin' });
}

/* revealChars(el, opts) → timeline
   el        : elemen (atau array elemen/baris) yang sudah/akan di-split
   mode      : 'up' | 'down' | 'left' | 'flip'
   blurEl    : elemen tempat filter dipasang (default = el pertama / induk)
*/
export function revealChars(target, opts = {}) {
  const gsap = G();
  const els = Array.isArray(target) ? target : [target];
  const chars = els.flatMap((e) => splitChars(e));
  const finish = () => {
    els.forEach((e) => markDone(e, e._tyChars));
    if (typeof opts.onDone === 'function') opts.onDone();
  };

  if (!gsap || REDUCED) {
    finish();
    return null;
  }

  const {
    mode = 'up',
    dur = 0.9,
    stagger = 0.028,
    delay = 0,
    blurEl = els[0],
    blur = true,
    lineGap = 0.12,
    paused = false,
  } = opts;
  const E = ENTRIES[mode] || ENTRIES.up;

  const tl = gsap.timeline({ delay, paused, onComplete: finish });

  els.forEach((e, i) => {
    const cs = e._tyChars;
    gsap.set(cs, { transformOrigin: E.origin, willChange: 'transform,opacity' });
    const at = i * lineGap;
    tl.fromTo(
      cs,
      E.from,
      { ...E.to, duration: dur, stagger, immediateRender: false },
      at
    );
  });

  if (blur && blurEl) {
    const amt = Math.min(34, fontPx(els[0]) * 0.2);
    // blurEl bisa array: tiap elemen dapat filter sendiri (mis. hero: huruf saja, logo tidak ikut kabur)
    (Array.isArray(blurEl) ? blurEl : [blurEl]).forEach((b) =>
      directionalBlur(b, { from: amt, to: 0, dur: dur * 0.85, ease: 'power2.out', axis: E.axis, at: 0, tl })
    );
  }

  return tl;
}

/* ───────────────────────────────────────────
   revealOnScroll(el, opts): jalankan revealChars sekali saat masuk viewport
   ─────────────────────────────────────────── */
export function revealOnScroll(target, opts = {}) {
  const els = Array.isArray(target) ? target : [target];
  const st = ST();
  els.forEach((e) => splitChars(e));
  if (!st || REDUCED || !G()) {
    els.forEach((e) => markDone(e, e._tyChars));
    return;
  }
  const trigger = opts.trigger || els[0];
  let tl = null;
  st.create({
    trigger,
    start: opts.start || 'top 86%',
    once: true,
    onEnter() {
      tl = revealChars(els, opts);
    },
  });
}

/* ───────────────────────────────────────────
   initTypo(): auto-bind semua [data-ty]
     data-ty="up|down|left|flip|alt"
     [data-ty-line] di dalam = baris terpisah (masuk berurutan)
   "alt" = tiap judul berikutnya ganti arah otomatis.
   ─────────────────────────────────────────── */
export function initTypo() {
  const rot = ['up', 'left', 'flip', 'down'];
  let n = 0;
  document.querySelectorAll('[data-ty]').forEach((el) => {
    let mode = el.dataset.ty;
    if (mode === 'alt' || !ENTRIES[mode]) mode = rot[n++ % rot.length];
    const lines = el.querySelectorAll('[data-ty-line]');
    const targets = lines.length ? Array.from(lines) : [el];
    revealOnScroll(targets, {
      mode,
      trigger: el,
      blurEl: el,
      start: el.dataset.tyStart || 'top 86%',
      dur: parseFloat(el.dataset.tyDur) || 0.9,
      stagger: parseFloat(el.dataset.tyStagger) || (el.dataset.tyUnit === 'words' ? 0.07 : 0.028),
    });
  });
}

/* ───────────────────────────────────────────
   weightField(el): bobot variable font naik dekat kursor.
   Hanya di perangkat dengan pointer halus. Bobot di-lerp supaya tidak patah.
   ─────────────────────────────────────────── */
export function weightField(host, lines = [host], { radius = 260, boost = 380, max = 900, ease = 0.14 } = {}) {
  if (REDUCED || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const chars = lines.flatMap((l) => splitChars(l));
  if (!chars.length) return;

  const base = chars.map((c) => parseFloat(getComputedStyle(c).fontWeight) || 500);
  const cur = base.slice();
  let mx = -9999, my = -9999, active = false, raf = null;

  const frame = () => {
    let moving = false;
    chars.forEach((c, i) => {
      let target = base[i];
      if (active) {
        const r = c.getBoundingClientRect();
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
        const k = Math.max(0, 1 - d / radius);
        target = Math.min(max, base[i] + boost * k * k);
      }
      const next = cur[i] + (target - cur[i]) * ease;
      if (Math.abs(next - target) > 0.5) moving = true;
      cur[i] = next;
      c.style.fontWeight = Math.round(next);
    });
    raf = moving || active ? requestAnimationFrame(frame) : null;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  host.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; active = true; kick(); });
  host.addEventListener('pointerleave', () => { active = false; kick(); });
}

/* ───────────────────────────────────────────
   drawMark(el, tl, at): gambar garis bawah (--u 0→1) pada kata kunci
   Dipakai pada elemen .ty-mark. Garis dibuat dengan background-gradient
   sehingga tetap benar bila kata terbungkus dua baris.
   ─────────────────────────────────────────── */
export function drawMark(marks, tl, at, dur = 0.6) {
  const gsap = G();
  if (!gsap) return;
  tl.fromTo(
    marks,
    { '--u': 0 },
    { '--u': 1, duration: dur, ease: 'power3.out', stagger: 0.18, immediateRender: false },
    at
  );
}


/* ───────────────────────────────────────────
   autoRefresh(): hitung ulang posisi ScrollTrigger setelah font, gambar, dan perubahan tinggi
   halaman. Tanpa ini (terutama di production / HP) posisi pin & trigger memakai ukuran lama
   → section terkunci di tempat yang salah atau teks muncul telat.
   ─────────────────────────────────────────── */
export function autoRefresh() {
  const ST = window.ScrollTrigger;
  if (!ST) return;
  let t = null;
  const refresh = () => { clearTimeout(t); t = setTimeout(() => ST.refresh(), 120); };
  ST.config({ ignoreMobileResize: true }); // bar alamat HP naik-turun tidak memicu refresh
  requestAnimationFrame(() => ST.refresh());
  window.addEventListener('load', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(document.body);
}
