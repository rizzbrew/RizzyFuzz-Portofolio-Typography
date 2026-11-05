/**
 * projects.js : folder/grid layout with click-to-preview modal
 *
 * Each project renders as a folder-style card in a responsive grid.
 * Click a card → opens a detail modal with full info + CTA link.
 */

export async function initProjects() {
  if (!window.gsap || !window.ScrollTrigger) {
    setTimeout(initProjects, 100);
    return;
  }

  const section = document.getElementById('projects');
  if (!section) return;

  let projects;
  try {
    const res = await fetch('js/projects.json');
    projects = await res.json();
  } catch (e) {
    console.error('[projects.js] Error loading projects.json:', e);
    return;
  }
  if (!projects.length) return;

  render(section, projects);
  preload(projects.map((p) => p.thumb).filter(Boolean));
  initGridAnimations(section);
  initProjectModal(projects);
}

function preload(urls) {
  return Promise.race([
    Promise.all(urls.map((src) => new Promise((res) => {
      const img = new Image();
      img.onload = img.onerror = res;
      img.src = src;
    }))),
    new Promise((r) => setTimeout(r, 1500)),
  ]);
}

function render(section, projects) {
  const cardsHTML = projects.map((p, i) => {
    const numStr = String(i + 1).padStart(2, '0');

    return `
      <article class="fw-proj-folder" data-index="${i}" role="button" tabindex="0" aria-label="View project: ${escapeHtml(p.title)}">
        <div class="fw-proj-folder-thumb${p.offline ? ' is-offline' : ''}">
          <span class="fw-proj-folder-num">${numStr}</span>
          ${p.offline ? '<span class="fw-proj-offline-badge">Offline</span>' : ''}
          <img class="fw-proj-folder-img${p.thumbFit === 'contain' ? ' is-fit-contain' : ''}"
               src="${p.thumb}"
               alt="${escapeHtml(p.title)}"
               loading="${i < 4 ? 'eager' : 'lazy'}">
          <div class="fw-proj-folder-overlay">
            <span class="fw-proj-folder-overlay-text">
              <i class="fas fa-eye"></i> View Details
            </span>
          </div>
        </div>
        <div class="fw-proj-folder-info">
          <div class="fw-proj-folder-tags">
            ${p.tags.map((t) => `<span class="fw-proj-folder-tag">${escapeHtml(t)}</span>`).join('')}
          </div>
          <h3 class="fw-proj-folder-title">${escapeHtml(p.title)}</h3>
          <p class="fw-proj-folder-desc">${escapeHtml(p.desc)}</p>
        </div>
      </article>
    `;
  }).join('');

  section.innerHTML = `<div class="fw-proj-grid">${cardsHTML}</div>`;

  // "View more on GitHub" link below section (prevent duplicates)
  if (!document.querySelector('.fw-proj-more')) {
    section.insertAdjacentHTML('afterend', `
      <div class="fw-proj-more">
        <a href="https://github.com/rizzbrew" target="_blank" rel="noopener" class="fw-proj-more-link">
          <span>View more on GitHub</span>
          <span class="fw-proj-more-arrow">&rarr;</span>
        </a>
      </div>
    `);
  }
}

function initGridAnimations(section) {
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;

  const cards = section.querySelectorAll('.fw-proj-folder');

  cards.forEach((card, i) => {
    gsap.set(card, { opacity: 0, y: 40 });

    gsap.to(card, {
      opacity: 1,
      y: 0,
      duration: 0.7,
      delay: i * 0.1,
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

function initProjectModal(projects) {
  // Build the modal if it doesn't exist
  let modal = document.getElementById('fw-project-modal');
  if (!modal) {
    document.body.insertAdjacentHTML('beforeend', `
      <div class="fw-proj-modal" id="fw-project-modal" aria-hidden="true" role="dialog" aria-label="Project Detail">
        <div class="fw-proj-modal-content">
          <button class="fw-proj-modal-close" aria-label="Close">&times;</button>
          <div class="fw-proj-modal-img-wrap">
            <img src="" alt="" class="fw-proj-modal-img">
          </div>
          <div class="fw-proj-modal-body">
            <span class="fw-proj-modal-num"></span>
            <h2 class="fw-proj-modal-title"></h2>
            <p class="fw-proj-modal-desc"></p>
            <div class="fw-proj-modal-tags"></div>
            <a class="fw-proj-modal-cta" href="#" target="_blank" rel="noopener">
              <span class="fw-proj-modal-cta-label"></span>
              <span class="fw-proj-modal-cta-arrow">&rarr;</span>
            </a>
          </div>
        </div>
      </div>
    `);
    modal = document.getElementById('fw-project-modal');
  }

  const imgEl    = modal.querySelector('.fw-proj-modal-img');
  const imgWrap  = modal.querySelector('.fw-proj-modal-img-wrap');
  const numEl    = modal.querySelector('.fw-proj-modal-num');
  const titleEl  = modal.querySelector('.fw-proj-modal-title');
  const descEl   = modal.querySelector('.fw-proj-modal-desc');
  const tagsEl   = modal.querySelector('.fw-proj-modal-tags');
  const ctaEl    = modal.querySelector('.fw-proj-modal-cta');
  const ctaLabel = modal.querySelector('.fw-proj-modal-cta-label');
  const closeBtn = modal.querySelector('.fw-proj-modal-close');

  const openProject = (p, idx) => {
    if (!p) return;

    if (imgEl) {
      imgEl.src = p.bg || p.thumb;
      imgEl.alt = p.title;
      imgEl.className = 'fw-proj-modal-img' + (p.thumbFit === 'contain' ? ' is-fit-contain' : '');
    }
    if (numEl) numEl.textContent = String(idx + 1).padStart(2, '0');
    if (titleEl) titleEl.textContent = p.title;
    if (descEl) descEl.textContent = p.desc;
    if (tagsEl) {
      tagsEl.innerHTML = p.tags.map((t) => `<span class="fw-proj-modal-tag">${escapeHtml(t)}</span>`).join('');
    }
    if (ctaEl) {
      ctaEl.href = p.url || '#';
      if (p.offline) {
        ctaEl.classList.add('fw-proj-modal-cta--disabled');
      } else {
        ctaEl.classList.remove('fw-proj-modal-cta--disabled');
      }
    }
    if (ctaLabel) ctaLabel.textContent = p.cta?.label || 'Visit';

    modal.classList.add('is-active');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.classList.remove('is-active');
    document.body.style.overflow = '';
  };

  // Attach click to folder cards
  document.querySelectorAll('.fw-proj-folder').forEach((card) => {
    const idx = parseInt(card.dataset.index, 10);
    const handler = (e) => {
      e.preventDefault();
      openProject(projects[idx], idx);
    };
    card.addEventListener('click', handler);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProject(projects[idx], idx);
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-active')) {
      closeModal();
    }
  });
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
