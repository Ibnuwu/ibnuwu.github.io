/**
 * app.js — Kinetic Split-Iris Opening, Segmented Tabs & About Sheet
 * Ibnu Hamdun (@airseen1)
 */

'use strict';

/**
 * 1. Cinematic Text Scramble + Dissolve Unlock Curtain
 * Starts after a 220ms settle delay, throttled to a 65ms cadence
 * advancing ~0.5 characters per tick (~2.7s total) with clean glyphs.
 */
function setupLyricScramble() {
  const targetEl = document.getElementById('scramble-lyric');
  if (!targetEl) return;

  const targetText = '"I got Loyalty, got royalty inside my DNA."';
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·—';
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    targetEl.textContent = targetText;
    return;
  }

  const frameInterval = 65;
  const stepPerTick = 0.5;
  let resolvedCursor = 0;
  let lastTickTime = 0;

  const renderFrame = () => {
    const revealedCount = Math.floor(resolvedCursor);
    let output = '';

    for (let i = 0; i < targetText.length; i += 1) {
      const ch = targetText[i];
      if (ch === ' ') {
        output += ' ';
      } else if (i < revealedCount) {
        output += ch;
      } else {
        output += chars[Math.floor(Math.random() * chars.length)];
      }
    }

    targetEl.textContent = output;
  };

  const tick = (now) => {
    if (!lastTickTime) {
      lastTickTime = now;
      renderFrame();
    }

    if (now - lastTickTime >= frameInterval) {
      lastTickTime = now;
      resolvedCursor += stepPerTick;
      renderFrame();
    }

    if (resolvedCursor < targetText.length) {
      window.requestAnimationFrame(tick);
    } else {
      targetEl.textContent = targetText;
    }
  };

  window.setTimeout(() => {
    window.requestAnimationFrame(tick);
  }, 220);
}

function setupSwipeCurtain() {
  const curtain = document.getElementById('intro-curtain');
  const lyric = document.getElementById('curtain-lyric');
  const swipeTrigger = document.getElementById('swipe-trigger');
  const curtainGlow = curtain ? curtain.querySelector('.curtain-glow') : null;
  const body = document.body;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!curtain) {
    body.classList.remove('is-loading');
    body.classList.add('is-revealed', 'is-settled');
    return;
  }

  let isUnlocked = false;
  let isDragging = false;
  let startY = 0;
  let startTime = 0;
  let currentDeltaY = 0;
  let activePointerId = null;

  const unlockPortfolio = () => {
    if (isUnlocked) return;
    isUnlocked = true;
    isDragging = false;

    curtain.style.pointerEvents = 'none';
    body.style.overflow = '';

    if (reducedMotion) {
      curtain.style.display = 'none';
      body.classList.remove('is-loading');
      body.classList.add('is-revealed', 'is-settled');
      return;
    }

    curtain.style.transition =
      'transform 0.9s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), filter 0.8s ease-out';
    curtain.style.transform = 'translate3d(0, -35px, 0) scale(1.03)';
    curtain.style.opacity = '0';
    curtain.style.filter = 'blur(15px)';

    // Start staggered homepage reveal smoothly
    window.requestAnimationFrame(() => {
      body.classList.remove('is-loading');
      body.classList.add('is-revealed');
    });

    // Unmount curtain after 900ms
    window.setTimeout(() => {
      curtain.style.display = 'none';
      curtain.style.willChange = 'auto';
    }, 900);

    // Clear will-change on cards after animations settle
    window.setTimeout(() => {
      body.classList.add('is-settled');
    }, 1220);
  };

  const resetCurtain = () => {
    curtain.style.transition = 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)';
    curtain.style.transform = 'translate3d(0, 0, 0)';

    if (lyric) {
      lyric.style.transition = 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease';
      lyric.style.transform = 'translate3d(0, 0, 0) scale(1)';
      lyric.style.opacity = '1';
    }

    if (curtainGlow) {
      curtainGlow.style.transition = 'transform 0.4s ease';
      curtainGlow.style.transform = '';
    }
  };

  const onDragStart = (clientY) => {
    if (isUnlocked || reducedMotion) return;
    isDragging = true;
    startY = clientY;
    startTime = performance.now();
    currentDeltaY = 0;
  };

  const onDragMove = (clientY) => {
    if (!isDragging || isUnlocked) return;
    const rawDelta = clientY - startY;
    currentDeltaY = rawDelta < 0 ? rawDelta : 0;

    curtain.style.transition = 'none';
    curtain.style.transform = `translate3d(0, ${currentDeltaY * 0.45}px, 0)`;

    const progress = Math.min(1, Math.abs(currentDeltaY) / 65);

    if (lyric) {
      lyric.style.transition = 'none';
      lyric.style.transform = `translate3d(0, ${currentDeltaY * 0.2}px, 0) scale(${1 + progress * 0.02})`;
      lyric.style.opacity = String(Math.max(0.25, 1 - progress * 0.5));
    }

    if (curtainGlow) {
      curtainGlow.style.transition = 'none';
      curtainGlow.style.transform = `translate3d(0, ${currentDeltaY * 0.14}px, 0) scale(${1 + progress * 0.06})`;
    }
  };

  const onDragEnd = () => {
    if (!isDragging || isUnlocked) return;
    isDragging = false;

    const elapsed = Math.max(1, performance.now() - startTime);
    const velocity = currentDeltaY / elapsed;

    if (currentDeltaY < -65 || (currentDeltaY < -20 && velocity < -0.4)) {
      unlockPortfolio();
    } else {
      resetCurtain();
    }
  };

  if (window.PointerEvent) {
    curtain.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      activePointerId = e.pointerId;
      onDragStart(e.clientY);
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging || e.pointerId !== activePointerId) return;
      onDragMove(e.clientY);
    });

    const handlePointerUp = (e) => {
      if (!isDragging || e.pointerId !== activePointerId) return;
      activePointerId = null;
      onDragEnd();
    };

    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  } else {
    curtain.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        onDragStart(e.touches[0].clientY);
      }
    }, { passive: true });

    curtain.addEventListener('touchmove', (e) => {
      if (!isDragging || e.touches.length === 0) return;
      e.preventDefault();
      onDragMove(e.touches[0].clientY);
    }, { passive: false });

    curtain.addEventListener('touchend', onDragEnd, { passive: true });
    curtain.addEventListener('touchcancel', onDragEnd, { passive: true });
  }

  // Desktop & Accessibility Fallbacks
  if (swipeTrigger) {
    swipeTrigger.addEventListener('click', () => {
      if (Math.abs(currentDeltaY) < 8) {
        unlockPortfolio();
      }
    });
  }

  curtain.addEventListener('wheel', (e) => {
    if (!isUnlocked && e.deltaY > 25) {
      unlockPortfolio();
    }
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (!isUnlocked && (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      unlockPortfolio();
    }
  });
}

/**
 * 2. Segmented Pill Navigation (Projects / Creative / Blog)
 */
function setupSegmentedTabs() {
  const tabButtons = document.querySelectorAll('.segmented-tab[data-tab]');
  const tabPanels = document.querySelectorAll('.tab-panel');
  const viewProjectsBtn = document.getElementById('hero-view-projects');
  const tabsSection = document.getElementById('workspace-tabs');

  if (!tabButtons.length || !tabPanels.length) return;

  const activateTab = (tabName) => {
    tabButtons.forEach((btn) => {
      const isMatch = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });

    tabPanels.forEach((panel) => {
      const isMatch = panel.id === `panel-${tabName}`;
      panel.classList.toggle('is-active', isMatch);
      if (isMatch) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
    });

    if (tabName === 'creative' && typeof window.__updateCreativeCarousel === 'function') {
      window.requestAnimationFrame(() => {
        window.__updateCreativeCarousel();
      });
    }
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      if (targetTab) {
        activateTab(targetTab);
      }
    });
  });

  if (viewProjectsBtn) {
    viewProjectsBtn.addEventListener('click', (e) => {
      activateTab('projects');
      if (tabsSection) {
        e.preventDefault();
        tabsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }
}

/**
 * 3. Skull Modal / Bottom Sheet (About & Tools)
 */
function setupAboutSheet() {
  const triggerBtn = document.getElementById('about-trigger-btn');
  const modal = document.getElementById('about-modal');
  const closeBtn = document.getElementById('about-close-btn');

  if (!modal) return;

  const openSheet = () => {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    if (triggerBtn) {
      triggerBtn.setAttribute('aria-expanded', 'true');
    }
    document.body.style.overflow = 'hidden';
  };

  const closeSheet = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (triggerBtn) {
      triggerBtn.setAttribute('aria-expanded', 'false');
    }
    document.body.style.overflow = '';
  };

  if (triggerBtn) {
    triggerBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openSheet();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeSheet();
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeSheet();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeSheet();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupLyricScramble();
  setupSwipeCurtain();
  setupSegmentedTabs();
  setupCreativeCarousel();
  setupAboutSheet();
});

/**
 * 4. 3D Concave Panoramic Creative Carousel (rAF GPU-only)
 * Computes each slide's distance from track center and applies
 * rotateY (-28deg to +28deg), depth scale/translateZ, and edge dimming.
 */
function setupCreativeCarousel() {
  const track = document.getElementById('creative-carousel');
  if (!track) return;

  const slides = Array.from(track.querySelectorAll('.creative-slide'));
  const dots = Array.from(document.querySelectorAll('#carousel-dots .carousel-dot'));
  const prevBtn = document.getElementById('carousel-prev-btn');
  const nextBtn = document.getElementById('carousel-next-btn');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!slides.length) return;

  let rafId = null;

  const updateTransforms = () => {
    rafId = null;
    const trackRect = track.getBoundingClientRect();
    if (!trackRect.width) return;

    const trackCenter = trackRect.left + trackRect.width / 2;
    let closestIndex = 0;
    let closestDist = Infinity;

    slides.forEach((slide, index) => {
      const rect = slide.getBoundingClientRect();
      const slideCenter = rect.left + rect.width / 2;
      const offset = (slideCenter - trackCenter) / (trackRect.width * 0.55);
      const clamped = Math.max(-1.25, Math.min(1.25, offset));
      const absClamped = Math.min(1, Math.abs(clamped));

      if (Math.abs(slideCenter - trackCenter) < closestDist) {
        closestDist = Math.abs(slideCenter - trackCenter);
        closestIndex = index;
      }

      if (reducedMotion) {
        slide.style.transform = 'none';
        slide.style.opacity = '1';
        return;
      }

      // Concave cylinder deck: outer cards angle inward (-28deg..+28deg)
      const rotateY = -clamped * 28;
      const scale = 1 - absClamped * 0.08;
      const translateZ = -absClamped * 26;
      const opacity = Math.max(0.45, 1 - absClamped * 0.55);

      slide.style.transform = `perspective(950px) translate3d(0, 0, ${translateZ.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      slide.style.opacity = opacity.toFixed(3);
    });

    dots.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === closestIndex);
    });
  };

  const scheduleUpdate = () => {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(updateTransforms);
  };

  const scrollToSlide = (index) => {
    const target = slides[Math.max(0, Math.min(slides.length - 1, index))];
    if (!target) return;
    const left = target.offsetLeft - (track.clientWidth - target.offsetWidth) / 2;
    track.scrollTo({
      left,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  track.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.getAttribute('data-slide'));
      if (!Number.isNaN(idx)) {
        scrollToSlide(idx);
      }
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const activeIdx = dots.findIndex((d) => d.classList.contains('is-active'));
      scrollToSlide(Math.max(0, activeIdx - 1));
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const activeIdx = dots.findIndex((d) => d.classList.contains('is-active'));
      scrollToSlide(Math.min(slides.length - 1, activeIdx + 1));
    });
  }

  window.__updateCreativeCarousel = updateTransforms;
  updateTransforms();
}
