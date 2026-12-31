'use strict';

// ---------------------------------------------------------------------
// 2. NAVIGATION ACROSS 4 TABS
// ---------------------------------------------------------------------
const tabPanels = document.querySelectorAll('.tab-panel');
const navButtons = document.querySelectorAll('[data-action="nav"]');

let currentActiveTab = 'landing';

function activateTab(tabName) {
  const tabChanged = tabName !== currentActiveTab;
  currentActiveTab = tabName;
  const isCab = tabName === 'cabinet';
  const isLesson = tabName === 'lesson';
  const isPractice = tabName === 'practice';
  const isCheatsheet = tabName === 'cheatsheet';
  const isKege = tabName === 'kege';
  const isAppWorkspace = tabName !== 'landing';
  document.documentElement.classList.toggle('app-workspace', isAppWorkspace);
  document.documentElement.classList.toggle('cabinet-page', isCab);
  document.body.classList.toggle('cabinet-page', isCab);
  document.documentElement.classList.toggle('lesson-page', isLesson);
  document.body.classList.toggle('lesson-page', isLesson);
  document.documentElement.classList.toggle('practice-page', isPractice);
  document.body.classList.toggle('practice-page', isPractice);
  document.documentElement.classList.toggle('cheatsheet-page', isCheatsheet);
  document.body.classList.toggle('cheatsheet-page', isCheatsheet);
  document.documentElement.classList.toggle('kege-page', isKege);
  document.body.classList.toggle('kege-page', isKege);
  tabPanels.forEach(panel => {
    panel.classList.toggle('hidden', panel.id !== 'tab-' + tabName);
  });
  navButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  if (!isPractice) {
    stopBlitzTimer();
    if (typeof stopPracticeTmAutoplay === 'function') stopPracticeTmAutoplay();
  }
  if (!isKege && typeof stopKegeTimer === 'function') {
    stopKegeTimer();
  }
  closePyMemoDrawer();
  renderHeaderState();
  if (isCab) {
    if (!selectedCabinetModNum) {
      selectedCabinetModNum = getDefaultSelectedModNum(savedProgress.accessMode);
    }
    if (tabChanged) {
      cabinetViewMode = 'map';
      activeDeltaId = null;
    }
    renderCabinet({ animateSection: tabChanged });
  } else if (isLesson) {
    if (tabChanged) {
      const lsWs = document.querySelector('#tab-lesson .ls-workspace');
      if (lsWs) {
        lsWs.classList.remove('section-enter');
        void lsWs.offsetWidth;
        lsWs.classList.add('section-enter');
      }
    }
  } else if (isPractice) {
    renderPracticeBank();
  } else if (isCheatsheet) {
    csState.activeId = null;
    renderCheatsheets({ animateSection: tabChanged });
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  requestAnimationFrame(updateScrollProgress);
}

const scrollProgressBar = document.getElementById('scroll-progress-bar');

function updateScrollProgress() {
  if (!scrollProgressBar) return;
  if (currentActiveTab === 'landing') {
    scrollProgressBar.classList.remove('hidden');
    scrollProgressBar.style.transition = 'width 0.08s ease-out';
    const docEl = document.documentElement;
    const scrollTop = window.scrollY || docEl.scrollTop || 0;
    const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
    scrollProgressBar.style.width = `${pct.toFixed(2)}%`;
  } else if (currentActiveTab === 'lesson') {
    scrollProgressBar.classList.remove('hidden');
    scrollProgressBar.style.transition = 'width 0.3s ease-out';
    const cat = typeof getActiveLessonCatalog === 'function' ? getActiveLessonCatalog() : null;
    const activeCfg = cat ? cat[typeof currentLessonKey === 'string' ? currentLessonKey : 'l1'] : null;
    const totalSteps = activeCfg ? activeCfg.totalSteps : (typeof LESSON_TOTAL_STEPS === 'number' ? LESSON_TOTAL_STEPS : 6);
    const stepPct = Math.min(100, Math.max(0, (currentLessonStep / totalSteps) * 100));
    scrollProgressBar.style.width = `${stepPct.toFixed(2)}%`;
  } else {
    scrollProgressBar.classList.add('hidden');
    scrollProgressBar.style.width = '0%';
  }
}

window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress, { passive: true });

