/**
 * app.js — Kinetic Split-Iris Opening, Segmented Tabs & About Sheet
 * Ibnu Hamdun (@airseen1)
 */

'use strict';

/**
 * 1. Kinetic Split-Iris + Elastic Card Cascade
 * Stage 1 (0ms–550ms): Monogram scan-beam & clip-path split-blade wipe
 * Stage 2 (350ms–900ms): Sequential spring card cascade
 * Failsafe: 1100ms hard unmount for Instagram / restricted in-app browsers
 */
function setupKineticOpening() {
  const iris = document.getElementById('kinetic-iris');
  const body = document.body;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let revealed = false;

  const revealCards = () => {
    if (revealed) return;
    revealed = true;
    body.classList.remove('is-loading');
    body.classList.add('is-revealed');
  };

  if (reducedMotion) {
    revealCards();
    if (iris) {
      iris.classList.add('is-unmounted');
    }
    return;
  }

  // Stage 1: Trigger split-blade wipe shortly after initial paint
  window.requestAnimationFrame(() => {
    window.setTimeout(() => {
      if (iris) {
        iris.classList.add('is-wiping');
      }
    }, 120);
  });

  // Stage 2: Begin elastic card cascade as the iris parts
  window.setTimeout(revealCards, 350);

  // Unmount iris after wipe finishes
  window.setTimeout(() => {
    if (iris) {
      iris.classList.add('is-unmounted');
    }
  }, 700);

  // Critical 1100ms failsafe for stalled animations in in-app browsers
  window.setTimeout(() => {
    revealCards();
    if (iris) {
      iris.classList.add('is-wiping', 'is-unmounted');
    }
  }, 1100);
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
  setupKineticOpening();
  setupSegmentedTabs();
  setupAboutSheet();
});
