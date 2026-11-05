/**
 * timeline.js : scroll-driven timeline line animation & interactive certificate lightbox modal
 */

export function initTimeline() {
  const gsap = window.gsap;
  const ST   = window.ScrollTrigger;

  const timelineSection = document.getElementById('timeline');
  if (!timelineSection) return;

  // Initialize certificate lightbox modal logic
  initLightbox();

  if (!gsap || !ST) {
    // Fallback: active dots
    const items = timelineSection.querySelectorAll('.fw-timeline-item');
    items.forEach(item => item.classList.add('active'));
    return;
  }

  gsap.registerPlugin(ST);

  // 1. Animate active progress highlight line height on scroll
  gsap.fromTo('.fw-timeline-line-active',
    { height: '0%' },
    {
      height: '100%',
      ease: 'none',
      scrollTrigger: {
        trigger: '.fw-timeline-right',
        start: 'top 35%',
        end: 'bottom 65%',
        scrub: true
      }
    }
  );

  // 2. Toggle active state class on timeline items as scroll passes
  const items = timelineSection.querySelectorAll('.fw-timeline-item');
  items.forEach(item => {
    ST.create({
      trigger: item,
      start: 'top 65%',
      end: 'bottom 35%',
      onEnter: () => item.classList.add('active'),
      onLeave: () => item.classList.remove('active'),
      onEnterBack: () => item.classList.add('active'),
      onLeaveBack: () => item.classList.remove('active')
    });

    // 3. Staggered fade-and-slide aesthetic reveal for timeline cards on scroll
    gsap.fromTo(item,
      { opacity: 0, y: 32 },
      {
        opacity: 1,
        y: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      }
    );
  });
}

function initLightbox() {
  const certCard = document.querySelector('.fw-timeline-cert-card');
  const lightbox = document.getElementById('fw-lightbox');
  if (!certCard || !lightbox) return;

  const closeBtn = lightbox.querySelector('.fw-lightbox-close');

  const openLightbox = () => {
    lightbox.classList.add('is-active');
    // Lock body scrolling smoothly without scroll shift
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-active');
    document.body.style.overflow = '';
  };

  certCard.addEventListener('click', openLightbox);
  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

  // Click outside to close
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // ESC key to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-active')) {
      closeLightbox();
    }
  });
}
