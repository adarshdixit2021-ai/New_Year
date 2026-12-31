/* ==========================================================================
   ADARSH & SHIVANGI — ANNIVERSARY WEBSITE SCRIPT
   Pure Vanilla JavaScript (Zero External Libraries)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Scroll Progress Bar & Sticky Header
     ------------------------------------------------------------------------ */
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');

  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = `${progress}%`;
    siteHeader.classList.toggle('scrolled', scrollTop > 40);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  const navMenuBtn = document.getElementById('navMenuBtn');
  const navLinks = document.getElementById('navLinks');

  navMenuBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  /* ------------------------------------------------------------------------
     3. Button Ripple Micro-Interaction
     ------------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const target = e.target.closest('.ripple');
    if (!target || prefersReducedMotion) return;

    const rect = target.getBoundingClientRect();
    const circle = document.createElement('span');
    const diameter = Math.max(rect.width, rect.height);
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${e.clientX - rect.left - diameter / 2}px`;
    circle.style.top = `${e.clientY - rect.top - diameter / 2}px`;
    circle.className = 'ripple-wave';

    const existing = target.querySelector('.ripple-wave');
    if (existing) existing.remove();
    target.appendChild(circle);
  });

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Animation (Intersection Observer)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. Interactive Timeline Cards
     ------------------------------------------------------------------------ */
  const timelineCards = document.querySelectorAll('.timeline-card');
  timelineCards.forEach((card) => {
    card.addEventListener('click', () => {
      const wasActive = card.classList.contains('active');
      timelineCards.forEach((c) => {
        c.classList.remove('active');
        c.setAttribute('aria-expanded', 'false');
      });
      if (!wasActive) {
        card.classList.add('active');
        card.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Gallery Image Fallback Handling
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.gallery-img').forEach((img) => {
    const markMissing = () => {
      img.closest('.gallery-media')?.classList.add('missing');
    };
    if (img.complete && img.naturalWidth === 0) markMissing();
    img.addEventListener('error', markMissing);
  });

  /* ------------------------------------------------------------------------
     7. Gallery Year Filtering
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      galleryCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.year === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ------------------------------------------------------------------------
     8. Full-Screen Lightbox with Next / Previous / Keyboard Controls
     ------------------------------------------------------------------------ */
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxYear = document.getElementById('lightboxYear');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxText = document.getElementById('lightboxText');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let currentPhotoIndex = 0;

  const openModal = (modal) => {
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('open'));
    document.body.style.overflow = 'hidden';
  };

  const closeModal = (modal) => {
    modal.classList.remove('open');
    setTimeout(() => {
      modal.hidden = true;
      document.body.style.overflow = '';
    }, 260);
  };

  const updateLightbox = (index) => {
    const card = galleryCards[index];
    if (!card) return;
    currentPhotoIndex = index;
    const img = card.querySelector('.gallery-img');
    lightboxImg.src = img.getAttribute('src');
    lightboxImg.alt = img.alt;
    lightboxYear.textContent = card.querySelector('.year-badge').textContent;
    lightboxTitle.textContent = card.querySelector('.gallery-title').textContent;
    lightboxText.textContent = card.querySelector('.gallery-caption').textContent;
  };

  document.querySelectorAll('.view-memory-btn, .gallery-img').forEach((el) => {
    el.addEventListener('click', () => {
      const card = el.closest('.gallery-card');
      const idx = Number(card.dataset.index);
      updateLightbox(idx);
      openModal(lightboxModal);
    });
  });

  lightboxPrev.addEventListener('click', () => {
    const nextIdx = (currentPhotoIndex - 1 + galleryCards.length) % galleryCards.length;
    updateLightbox(nextIdx);
  });

  lightboxNext.addEventListener('click', () => {
    const nextIdx = (currentPhotoIndex + 1) % galleryCards.length;
    updateLightbox(nextIdx);
  });

  lightboxClose.addEventListener('click', () => closeModal(lightboxModal));
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeModal(lightboxModal);
  });

  /* ------------------------------------------------------------------------
     9. Letters Modal
     ------------------------------------------------------------------------ */
  const letterModal = document.getElementById('letterModal');
  const letterModalTitle = document.getElementById('letterModalTitle');
  const letterModalBody = document.getElementById('letterModalBody');
  const letterModalClose = document.getElementById('letterModalClose');

  document.querySelectorAll('.envelope-card').forEach((env) => {
    env.addEventListener('click', () => {
      letterModalTitle.textContent = env.dataset.letterTitle;
      letterModalBody.textContent = env.dataset.letterBody;
      openModal(letterModal);
    });
  });

  letterModalClose.addEventListener('click', () => closeModal(letterModal));
  letterModal.addEventListener('click', (e) => {
    if (e.target === letterModal) closeModal(letterModal);
  });

  /* ------------------------------------------------------------------------
     10. Surprise Section Modal + Hearts/Sparkles/Confetti Burst
     ------------------------------------------------------------------------ */
  const surpriseBtn = document.getElementById('surpriseBtn');
  const surpriseModal = document.getElementById('surpriseModal');
  const surpriseModalClose = document.getElementById('surpriseModalClose');
  const surpriseDoneBtn = document.getElementById('surpriseDoneBtn');
  const burstCanvas = document.getElementById('burstCanvas');
  const bCtx = burstCanvas.getContext('2d');

  const resizeCanvas = (canvas) => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resizeCanvas(burstCanvas);

  const launchCelebration = () => {
    if (prefersReducedMotion) return;
    const colors = ['#f4b8c8', '#d9b46d', '#f3dba4', '#fff8f3', '#b83b66'];
    const particles = Array.from({ length: 90 }, () => ({
      x: burstCanvas.width / 2,
      y: burstCanvas.height / 2,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.7) * 14 - 2,
      size: 5 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      heart: Math.random() > 0.45,
    }));

    const animateBurst = () => {
      bCtx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
      let alive = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.alpha -= 0.012;
        if (p.alpha <= 0) return;
        alive = true;
        bCtx.save();
        bCtx.globalAlpha = p.alpha;
        bCtx.fillStyle = p.color;
        if (p.heart) {
          bCtx.font = `${p.size * 2}px serif`;
          bCtx.fillText('♥', p.x, p.y);
        } else {
          bCtx.fillRect(p.x, p.y, p.size, p.size);
        }
        bCtx.restore();
      });
      if (alive) requestAnimationFrame(animateBurst);
      else bCtx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
    };
    animateBurst();
  };

  surpriseBtn.addEventListener('click', () => {
    launchCelebration();
    openModal(surpriseModal);
  });

  surpriseModalClose.addEventListener('click', () => closeModal(surpriseModal));
  surpriseDoneBtn.addEventListener('click', () => closeModal(surpriseModal));
  surpriseModal.addEventListener('click', (e) => {
    if (e.target === surpriseModal) closeModal(surpriseModal);
  });

  /* ------------------------------------------------------------------------
     11. Keyboard Accessibility for Modals & Lightbox
     ------------------------------------------------------------------------ */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!lightboxModal.hidden) closeModal(lightboxModal);
      if (!letterModal.hidden) closeModal(letterModal);
      if (!surpriseModal.hidden) closeModal(surpriseModal);
    } else if (!lightboxModal.hidden) {
      if (e.key === 'ArrowLeft') lightboxPrev.click();
      if (e.key === 'ArrowRight') lightboxNext.click();
    }
  });

  /* ------------------------------------------------------------------------
     12. Optional Background Music Control (No Autoplay)
     ------------------------------------------------------------------------ */
  const bgMusic = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');

  musicToggle.addEventListener('click', () => {
    if (bgMusic.paused) {
      bgMusic.play().then(() => {
        musicToggle.classList.add('playing');
        musicToggle.setAttribute('aria-pressed', 'true');
        musicLabel.textContent = 'Pause Music';
      }).catch(() => {
        musicLabel.textContent = 'Add audio file';
      });
    } else {
      bgMusic.pause();
      musicToggle.classList.remove('playing');
      musicToggle.setAttribute('aria-pressed', 'false');
      musicLabel.textContent = 'Play Music';
    }
  });

  /* ------------------------------------------------------------------------
     13. Ambient Floating Hearts & Subtle Golden Particles
     ------------------------------------------------------------------------ */
  const ambientCanvas = document.getElementById('ambientCanvas');
  const aCtx = ambientCanvas.getContext('2d');
  resizeCanvas(ambientCanvas);

  window.addEventListener('resize', () => {
    resizeCanvas(ambientCanvas);
    resizeCanvas(burstCanvas);
  });

  if (!prefersReducedMotion) {
    const floaters = Array.from({ length: 28 }, () => ({
      x: Math.random() * ambientCanvas.width,
      y: Math.random() * ambientCanvas.height,
      speed: 0.25 + Math.random() * 0.55,
      size: 6 + Math.random() * 10,
      alpha: 0.1 + Math.random() * 0.22,
      isHeart: Math.random() > 0.5,
    }));

    const drawAmbient = () => {
      aCtx.clearRect(0, 0, ambientCanvas.width, ambientCanvas.height);
      floaters.forEach((f) => {
        f.y -= f.speed;
        if (f.y < -20) {
          f.y = ambientCanvas.height + 20;
          f.x = Math.random() * ambientCanvas.width;
        }
        aCtx.save();
        aCtx.globalAlpha = f.alpha;
        if (f.isHeart) {
          aCtx.fillStyle = '#f4b8c8';
          aCtx.font = `${f.size}px serif`;
          aCtx.fillText('♥', f.x, f.y);
        } else {
          aCtx.fillStyle = '#d9b46d';
          aCtx.beginPath();
          aCtx.arc(f.x, f.y, f.size / 4, 0, Math.PI * 2);
          aCtx.fill();
        }
        aCtx.restore();
      });
      requestAnimationFrame(drawAmbient);
    };
    drawAmbient();
  }
});