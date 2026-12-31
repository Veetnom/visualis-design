'use strict';

// ---------------------------------------------------------------------
// 1B. LOCALSTORAGE PROGRESS PERSISTENCE (NO REGISTRATION NEEDED)
// ---------------------------------------------------------------------
const STORAGE_KEY = 'visualis_ege_2027_progress_v6';
let savedProgress = {
  tmQuizDone: false,
  lessonStep: 1,
  step1Choice: null,
  step2VisitedEnd: false,
  step3Choice: null,
  step3Solved: false,
  step4Solved: false,
  step5Solved: false,
  receiptEmail: '',
  accessMode: 'free',
  theme: 'light',
  completedLessons: [],
  completedDeltas: [],
  deltaUnlockedEarly: [],
  passedPpeModules: []
};

try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    savedProgress = Object.assign(savedProgress, JSON.parse(raw));
  }
} catch (e) {}

if (!Array.isArray(savedProgress.completedLessons)) savedProgress.completedLessons = [];
if (!Array.isArray(savedProgress.completedDeltas)) savedProgress.completedDeltas = [];
if (!Array.isArray(savedProgress.deltaUnlockedEarly)) savedProgress.deltaUnlockedEarly = [];
if (!Array.isArray(savedProgress.passedPpeModules)) savedProgress.passedPpeModules = [];

function persistProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedProgress));
  } catch (e) {}
}

function getCompletedLessonsSet() {
  const list = Array.isArray(savedProgress.completedLessons) ? savedProgress.completedLessons : [];
  const set = new Set(list);
  if (savedProgress.step5Solved) set.add('m1_1');
  return set;
}

function getCompletedDeltasSet() {
  const list = Array.isArray(savedProgress.completedDeltas) ? savedProgress.completedDeltas : [];
  return new Set(list);
}

function isDeltaCompleted(deltaId) {
  return getCompletedDeltasSet().has(deltaId);
}

function markDeltaCompleted(deltaId) {
  if (!deltaId) return;
  const set = getCompletedDeltasSet();
  set.add(deltaId);
  savedProgress.completedDeltas = Array.from(set);
  persistProgress();
}

function isModuleBaseDone(mod) {
  if (!mod || !Array.isArray(mod.lessons) || mod.lessons.length === 0) return false;
  const doneSet = getCompletedLessonsSet();
  return mod.lessons.every(l => doneSet.has(l.id));
}

function isDeltaBranchUnlockedByProgress(mod) {
  if (!mod) return false;
  if (isModuleBaseDone(mod)) return true;
  return Array.isArray(savedProgress.deltaUnlockedEarly) && savedProgress.deltaUnlockedEarly.includes(mod.num);
}

function unlockModuleDeltasEarly(modNum) {
  if (!modNum) return;
  const list = Array.isArray(savedProgress.deltaUnlockedEarly) ? savedProgress.deltaUnlockedEarly : [];
  if (!list.includes(modNum)) {
    savedProgress.deltaUnlockedEarly = [...list, modNum];
    persistProgress();
  }
}

function getPassedPpeModulesSet() {
  const list = Array.isArray(savedProgress.passedPpeModules) ? savedProgress.passedPpeModules : [];
  return new Set(list);
}

function isModulePpePassed(modNum) {
  return getPassedPpeModulesSet().has(modNum);
}

function markModulePpePassed(modNum) {
  if (!modNum) return;
  const set = getPassedPpeModulesSet();
  set.add(modNum);
  savedProgress.passedPpeModules = Array.from(set);
  persistProgress();
}

function isDarkTheme() {
  return savedProgress.theme === 'dark';
}

function getThemeToggleIconSvg() {
  if (isDarkTheme()) {
    return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="6.34" y1="17.66" x2="4.93" y2="19.07"/><line x1="19.07" y1="4.93" x2="17.66" y2="6.34"/></svg>';
  }
  return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
}

function applyThemeState() {
  const dark = isDarkTheme();
  document.documentElement.classList.toggle('theme-dark', dark);
  const label = dark ? 'Включить светлую тему' : 'Включить тёмную тему';
  const iconHtml = getThemeToggleIconSvg();
  document.querySelectorAll('[data-action="toggle-theme"]').forEach(btn => {
    btn.innerHTML = iconHtml;
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
  });
}

function toggleAppTheme() {
  savedProgress.theme = isDarkTheme() ? 'light' : 'dark';
  persistProgress();
  applyThemeState();
}

applyThemeState();

function isModuleUnlocked(modNum) {
  if (savedProgress.accessMode === 'pro') return true;
  if (savedProgress.accessMode === 'single') return modNum === '01' || modNum === '04';
  return modNum === '01';
}

function hasTopicAccess(topicKey) {
  if (savedProgress.accessMode === 'pro') return true;
  if (savedProgress.accessMode === 'single') return topicKey === 't12' || topicKey === 't26';
  return topicKey === 't12';
}

function canSolvePracticeTask(task) {
  if (!task) return false;
  if (hasTopicAccess(task.topic)) return true;
  return task.level === 'base' || task.tier === 'base';
}

function isCheatsheetUnlocked(cs) {
  if (!cs) return false;
  if (savedProgress.accessMode === 'pro') return true;
  if (savedProgress.accessMode === 'single') return cs.id === 'cs1' || cs.id === 'cs4';
  return cs.id === 'cs1' || !cs.locked;
}

function isModuleEarned(mod) {
  if (!mod) return false;
  if (savedProgress.accessMode === 'free') return false;
  if (!isModuleUnlocked(mod.num)) return false;
  return isModulePpePassed(mod.num);
}

function getEarnedPrimaryPoints() {
  let earned = 0;
  for (const mod of cabinetModules) {
    if (isModuleEarned(mod)) {
      earned += mod.pts;
    }
  }
  return earned;
}

function getModuleStudySummary(mod) {
  const doneLessons = getCompletedLessonsSet();
  const doneDeltas = getCompletedDeltasSet();
  const lessons = Array.isArray(mod.lessons) ? mod.lessons : [];
  const deltas = Array.isArray(mod.deltaBranches) ? mod.deltaBranches : [];
  const lessonsDone = lessons.filter(l => doneLessons.has(l.id)).length;
  const deltasDone = deltas.filter(d => doneDeltas.has(d.id)).length;
  const ppePassed = isModulePpePassed(mod.num);
  return {
    lessonsDone,
    lessonsTotal: lessons.length,
    baseDone: lessons.length > 0 && lessonsDone === lessons.length,
    deltasDone,
    deltasTotal: deltas.length,
    ppePassed,
    earnedPts: isModuleEarned(mod) ? mod.pts : 0
  };
}

function renderHeaderState() {
  const ctaBtn = document.getElementById('header-cta-btn');
  const proBadge = document.getElementById('header-pro-badge');
  const scorePill = document.getElementById('header-score-pill');
  const scoreVal = document.getElementById('header-score-val');
  const loginBtn = document.getElementById('header-login-btn');
  const tryBtn = document.getElementById('header-try-btn');
  const mobileBar = document.getElementById('mobile-sticky-bar');
  const lessonBackBar = document.getElementById('lesson-back-bar');
  const lessonTag = document.getElementById('lesson-access-tag');
  const mode = savedProgress.accessMode;
  const isPro = mode === 'pro';
  const isSingle = mode === 'single';
  const isPaid = isPro || isSingle;
  const onStudyScreen = currentActiveTab !== 'landing';

  document.querySelectorAll('[data-action="set-access-mode"]').forEach(btn => {
    const active = btn.dataset.mode === mode;
    btn.classList.toggle('active', active);
    btn.classList.toggle('pro-on', active && isPro);
    btn.classList.toggle('single-on', active && isSingle);
  });

  // Landing shows clean marketing header; Study screens show app header (on mobile)
  document.querySelectorAll('.nav-landing-only').forEach(el => el.classList.toggle('hidden', onStudyScreen));
  document.querySelectorAll('.nav-app-only').forEach(el => el.classList.toggle('hidden', !onStudyScreen));

  if (loginBtn) {
    loginBtn.textContent = isPaid ? 'В кабинет →' : 'Войти';
    loginBtn.classList.toggle('btn-accent', isPro);
    loginBtn.classList.toggle('btn-outline', !isPro);
  }
  if (tryBtn) {
    tryBtn.classList.toggle('hidden', isPro);
  }

  // Compact score counter in header: «Баллы: X / 9»
  const showScore = onStudyScreen;
  if (scorePill) scorePill.classList.toggle('hidden', !showScore);
  if (scoreVal) scoreVal.textContent = String(getEarnedPrimaryPoints());

  if (ctaBtn) {
    ctaBtn.classList.toggle('hidden', isPro);
    ctaBtn.textContent = 'Апгрейд до Pro';
  }
  if (proBadge) proBadge.classList.toggle('hidden', !isPro);
  if (mobileBar) mobileBar.classList.toggle('hidden', isPaid);
  if (lessonBackBar) lessonBackBar.classList.remove('hidden');
  if (lessonTag) {
    lessonTag.textContent = isPaid
      ? 'Модуль 01 · Задание №12'
      : 'Бесплатный модуль 01 · Задание №12';
  }
}

function renderPointsWeightHtml(pts, opts) {
  const o = opts || {};
  const count = Math.min(3, Math.max(1, Number(pts) || 1));
  const extraCls = o.extraClass ? ` ${o.extraClass}` : '';
  if (o.passed) {
    return `<span class="ws-pts-pill is-passed${extraCls}">✓ Сдан</span>`;
  }
  const lockedCls = o.locked ? ' is-locked' : '';
  const levelCls = `is-lvl-${count}`;
  const label = o.label || (count === 1 ? '+1 балл' : (count <= 4 ? `+${count} балла` : `+${count} баллов`));
  const segs = Array.from({ length: count }, () => '<i class="ws-pts-seg"></i>').join('');
  return `<span class="ws-pts-pill ${levelCls}${lockedCls}${extraCls}"><span class="ws-pts-segs" aria-hidden="true">${segs}</span><span class="ws-pts-txt">${label}</span></span>`;
}

function openTelegramShare(text) {
  const shareUrl = window.location.protocol.startsWith('http')
    ? window.location.href
    : 'https://visualis-ege.ru';
  const tgLink = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`;
  window.open(tgLink, '_blank', 'noopener,noreferrer');
}

