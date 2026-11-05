/**
 * gallery.js : Fursona Art Gallery — folder/grid layout + lightbox preview
 *
 * Renders artworks as a grid of thumbnail folder-cards.
 * Click any card → opens full-resolution lightbox viewer with details.
 */

export async function initGallery() {
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  if (!gsap || !ST) return;

  const section = document.getElementById('fursona-gallery');
  if (!section) return;

  let galleryItems;
  try {
    const res = await fetch('js/gallery.json');
    galleryItems = await res.json();
  } catch (e) {
    console.error('[gallery.js] Error loading gallery.json:', e);
    return;
  }
  if (!galleryItems.length) return;

  render(section, galleryItems);
  initGridAnimations(section);
  initGalleryLightbox(galleryItems);
}

function render(section, items) {
  const cardsHTML = items.map((item, i) => {
    const numStr = String(i + 1).padStart(2, '0');

    return `
      <article class="fw-gal-folder" data-index="${i}" role="button" tabindex="0" aria-label="View artwork: ${escapeHtml(item.title)}">
        <div class="fw-gal-folder-thumb">
          <span class="fw-gal-folder-num">${numStr}</span>
          <img class="fw-gal-folder-img"
               src="${item.img}"
               alt="Art by ${escapeHtml(item.artist)}"
               loading="${i < 4 ? 'eager' : 'lazy'}">
          <div class="fw-gal-folder-overlay">
            <span class="fw-gal-folder-overlay-text">
              <i class="fas fa-expand"></i> View Artwork
            </span>
          </div>
        </div>
        <div class="fw-gal-folder-info">
          <span class="fw-gal-folder-artist">by ${escapeHtml(item.artist)}</span>
          <h3 class="fw-gal-folder-title">${escapeHtml(item.title)}</h3>
          <p class="fw-gal-folder-desc">${escapeHtml(item.desc)}</p>
        </div>
      </article>
    `;
  }).join('');

  section.innerHTML = `<div class="fw-gal-grid">${cardsHTML}</div>`;
}

function initGridAnimations(section) {
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;

  const cards = section.querySelectorAll('.fw-gal-folder');

  cards.forEach((card, i) => {
    gsap.set(card, { opacity: 0, y: 40 });

    gsap.to(card, {
      opacity: 1,
      y: 0,
      duration: 0.7,
      delay: i * 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 90%',
        toggleActions: 'play none none none',
      },
    });
  });

  ST.refresh();
}

function initGalleryLightbox(items) {
  const lightbox = document.getElementById('fw-gallery-lightbox');
  if (!lightbox) return;

  const imgEl = lightbox.querySelector('.fw-lightbox-img');
  const captionEl = lightbox.querySelector('.fw-lightbox-caption');
  const subEl = lightbox.querySelector('.fw-lightbox-sub');
  const closeBtn = lightbox.querySelector('.fw-lightbox-close');

  const openItem = (item) => {
    if (!item) return;
    if (imgEl) {
      imgEl.src = item.img;
      imgEl.alt = `Artwork by ${item.artist} - ${item.title}`;
    }
    if (captionEl) {
      captionEl.textContent = `Art by ${item.artist} (${item.role})`;
    }
    if (subEl) {
      subEl.textContent = item.desc;
    }
    lightbox.classList.add('is-active');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-active');
    document.body.style.overflow = '';
  };

  // Attach click to folder cards
  document.querySelectorAll('.fw-gal-folder').forEach((card) => {
    const idx = parseInt(card.dataset.index, 10);
    const handler = () => openItem(items[idx]);
    card.addEventListener('click', handler);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handler();
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-active')) {
      closeLightbox();
    }
  });
}

function renderSocials(socials) {
  return Object.entries(socials || {}).map(([name, url]) => {
    let iconHtml = '';
    const lower = name.toLowerCase();
    if (lower === 'twitter') iconHtml = '<i class="fab fa-twitter"></i>';
    else if (lower === 'bluesky') iconHtml = '<i class="fa-solid fa-cloud"></i>';
    else if (lower === 'instagram') iconHtml = '<i class="fab fa-instagram"></i>';
    else if (lower === 'facebook') iconHtml = '<i class="fab fa-facebook-f"></i>';
    else iconHtml = '<i class="fas fa-link"></i>';
    return `<a class="fw-gal-social-btn" href="${escapeHtml(url)}" target="_blank" rel="noopener">${iconHtml}<span>${escapeHtml(name)}</span></a>`;
  }).join('');
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
