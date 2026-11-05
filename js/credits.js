/**
 * credits.js : Website Contributors — per-card scroll layout
 *
 * Each contributor renders as its own full card in a vertical stack.
 * GSAP ScrollTrigger reveals each card as user scrolls past.
 * Same experience on desktop and mobile — no pinning.
 */

export async function initCredits() {
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  if (!gsap || !ST) return;

  const section = document.getElementById('web-credits');
  if (!section) return;

  let creditsItems;
  try {
    const res = await fetch('js/credits.json');
    creditsItems = await res.json();
  } catch (e) {
    console.error('[credits.js] Error loading credits.json:', e);
    return;
  }
  if (!creditsItems.length) return;

  render(section, creditsItems);
}

function render(section, items) {
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);

  // Build per-card HTML
  const cardsHTML = items.map((item, i) => {
    const numStr = String(i + 1).padStart(2, '0');

    return `
      <article class="fw-cred-card" data-index="${i}">
        <div class="fw-cred-card-visual">
          <span class="fw-cred-card-num">${numStr}</span>
          <div class="fw-cred-card-thumb">
            <img class="fw-cred-card-img"
                 src="${item.img}"
                 alt="Profile of ${escapeHtml(item.name)}"
                 loading="${i === 0 ? 'eager' : 'lazy'}">
          </div>
        </div>

        <div class="fw-cred-card-content">
          <span class="fw-cred-card-role">${escapeHtml(item.role)}</span>
          <h3 class="fw-cred-card-title">${escapeHtml(item.name)}</h3>
          <p class="fw-cred-card-desc">${escapeHtml(item.desc)}</p>
          <div class="fw-cred-card-socials">
            ${renderSocials(item.socials)}
          </div>
        </div>
      </article>
    `;
  }).join('');

  section.innerHTML = `
    <div class="fw-cred-header">
      <span class="fw-cred-meta-num">07</span>
      <span class="fw-cred-meta-label">Credits</span>
    </div>

    <div class="fw-cred-cards">
      ${cardsHTML}
    </div>
  `;

  // Animate cards like Work / Gallery
  section.querySelectorAll('.fw-cred-card').forEach((card, i) => {
    gsap.set(card, { opacity: 0, y: 40 });
    gsap.to(card, {
      opacity: 1, y: 0, duration: 0.7, delay: i * 0.1, ease: 'power3.out',
      scrollTrigger: { trigger: card, start: 'top 90%', toggleActions: 'play none none none' },
    });
  });

  // Animate header
  const header = section.querySelector('.fw-cred-header');
  if (header) {
    gsap.from(header, {
      opacity: 0, y: 30, duration: 0.7, ease: 'power3.out',
      scrollTrigger: {
        trigger: header,
        start: 'top 88%',
        toggleActions: 'play none none none',
      },
    });
  }

  ST.refresh();
}

function renderSocials(socials) {
  return Object.entries(socials || {}).map(([name, url]) => {
    let iconHtml = '';
    const lower = name.toLowerCase();
    if (lower === 'github') iconHtml = '<i class="fab fa-github"></i>';
    else if (lower === 'twitter') iconHtml = '<i class="fab fa-twitter"></i>';
    else if (lower === 'bluesky') iconHtml = '<i class="fa-solid fa-cloud"></i>';
    else if (lower === 'instagram') iconHtml = '<i class="fab fa-instagram"></i>';
    else iconHtml = '<i class="fas fa-link"></i>';
    return `<a class="fw-cred-social-link" href="${escapeHtml(url)}" target="_blank" rel="noopener" aria-label="${escapeHtml(name)}">${iconHtml}<span>${escapeHtml(name)}</span></a>`;
  }).join('');
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
