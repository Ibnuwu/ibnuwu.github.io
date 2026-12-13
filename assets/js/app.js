/**
 * app.js — Aperture Opening Transition, Segmented Tabs & About Sheet
 * Ibnu Hamdun (airseen1 / ibnuwu)
 */

'use strict';

/**
 * 1. Aperture Shutter + Ambient Bloom Reveal
 * Includes a 1200ms failsafe for restricted in-app browsers (e.g., Instagram).
 */
function setupOpeningTransition() {
  const shutter = document.getElementById('aperture-shutter');
  const body = document.body;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let finished = false;

  const completeReveal = () => {
    if (finished) return;
    finished = true;

    body.classList.remove('is-loading');
    body.classList.add('is-revealed');

    if (shutter) {
      shutter.classList.add('is-opening');
      window.setTimeout(() => {
        shutter.classList.add('is-done');
      }, 680);
    }
  };

  if (reducedMotion) {
    body.classList.remove('is-loading');
    body.classList.add('is-revealed');
    if (shutter) {
      shutter.classList.add('is-done');
    }
    finished = true;
    return;
  }

  // Trigger aperture reveal right after initial paint
  window.requestAnimationFrame(() => {
    window.setTimeout(completeReveal, 140);
  });

  // Critical failsafe: forcefully clear shutter even if load events stall
  window.setTimeout(() => {
    body.classList.remove('is-loading');
    body.classList.add('is-revealed');
    if (shutter) {
      shutter.classList.add('is-opening', 'is-done');
    }
    finished = true;
  }, 1200);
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
  setupOpeningTransition();
  setupSegmentedTabs();
  setupAboutSheet();
});
