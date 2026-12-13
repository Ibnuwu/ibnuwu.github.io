/**
 * app.js — Kinetic Split-Iris Opening, Segmented Tabs & About Sheet
 * Ibnu Hamdun (@airseen1)
 */

'use strict';

/**
 * 1. Interactive Swipe-Up Opening Curtain
 * 1:1 pointer/touch drag physics, parallax lyric motion,
 * 95px threshold + velocity flick, rubber-band snap, and desktop fallbacks.
 */
function setupSwipeCurtain() {
  const curtain = document.getElementById('intro-curtain');
  const lyric = document.getElementById('curtain-lyric');
  const swipeTrigger = document.getElementById('swipe-trigger');
  const body = document.body;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!curtain) {
    body.classList.remove('is-loading');
    body.classList.add('is-revealed');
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

    body.classList.remove('is-loading');
    body.classList.add('is-revealed');
    body.style.overflow = '';

    if (reducedMotion) {
      curtain.style.display = 'none';
      return;
    }

    curtain.style.pointerEvents = 'none';
    curtain.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
    curtain.style.transform = 'translateY(-105%)';

    window.setTimeout(() => {
      curtain.style.display = 'none';
    }, 560);
  };

  const resetCurtain = () => {
    curtain.style.transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
    curtain.style.transform = 'translateY(0)';

    if (lyric) {
      lyric.style.transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease';
      lyric.style.transform = 'translateY(0) scale(1)';
      lyric.style.opacity = '1';
    }

    if (swipeTrigger) {
      swipeTrigger.style.transition = 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
      swipeTrigger.style.transform = 'scale(1)';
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
    curtain.style.transform = `translateY(${currentDeltaY}px)`;

    if (lyric) {
      lyric.style.transition = 'none';
      lyric.style.transform = `translateY(${currentDeltaY * 0.25}px) scale(${1 + currentDeltaY * 0.0003})`;
      lyric.style.opacity = String(Math.max(0, 1 + currentDeltaY / 260));
    }

    if (swipeTrigger) {
      const progress = Math.min(1, Math.abs(currentDeltaY) / 95);
      swipeTrigger.style.transition = 'none';
      swipeTrigger.style.transform = `scale(${1 + progress * 0.08})`;
    }
  };

  const onDragEnd = () => {
    if (!isDragging || isUnlocked) return;
    isDragging = false;

    const elapsed = Math.max(1, performance.now() - startTime);
    const velocity = currentDeltaY / elapsed;

    if (currentDeltaY < -95 || (currentDeltaY < -25 && velocity < -0.45)) {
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
  setupSwipeCurtain();
  setupSegmentedTabs();
  setupAboutSheet();
});
