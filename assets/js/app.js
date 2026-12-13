/**
 * app.js — Kinetic Split-Iris Opening, Segmented Tabs & About Sheet
 * Ibnu Hamdun (@airseen1)
 */

'use strict';

/**
 * 1. Lyric Splash + Curtain Lift Reveal
 * Progress line: 0ms–850ms
 * Exit wipe: 850ms–1350ms (translateY(-100%))
 * Failsafe: 1500ms hard unmount & scroll unlock for in-app browsers
 */
function setupLyricSplash() {
  const splash = document.getElementById('lyric-splash');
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
    if (splash) {
      splash.classList.add('is-unmounted');
      splash.style.display = 'none';
    }
    return;
  }

  // Begin vertical curtain lift at 850ms
  window.setTimeout(() => {
    if (splash) {
      splash.classList.add('is-exiting');
    }
    revealCards();
  }, 850);

  // Unmount splash after 500ms exit transition finishes (1350ms)
  window.setTimeout(() => {
    if (splash) {
      splash.classList.add('is-unmounted');
    }
  }, 1360);

  // Critical 1500ms failsafe for Instagram / restricted in-app browsers
  window.setTimeout(() => {
    revealCards();
    body.style.overflow = '';
    if (splash) {
      splash.classList.add('is-exiting', 'is-unmounted');
      splash.style.display = 'none';
    }
  }, 1500);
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
  setupLyricSplash();
  setupSegmentedTabs();
  setupAboutSheet();
});
