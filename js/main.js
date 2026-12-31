'use strict';

function initApp() {
  // Initial render of all sections
  if (savedProgress.tmQuizDone) {
    tmTourStage = 3;
    const qBtn2 = document.querySelector('[data-action="tm-quiz"][data-val="2"]');
    const resEl = document.getElementById('tm-quiz-result');
    const bridgeBtn = document.getElementById('tm-bridge-btn');
    if (qBtn2) qBtn2.classList.add('correct');
    if (resEl) resEl.innerHTML = '<strong style="color: var(--ok);">Верно!</strong> На ленте получилось <code>13138</code> — здесь ровно две единицы.';
    if (bridgeBtn) bridgeBtn.classList.remove('hidden');
  }
  const emailFieldInit = document.getElementById('buy-receipt-email');
  if (emailFieldInit && savedProgress.receiptEmail) {
    emailFieldInit.value = savedProgress.receiptEmail;
  }
  renderHeaderState();
  renderCabinet();
  renderTuringMachine();
  renderBaseVsTrap();
  renderXray();
  renderDarkShowcase();
  renderTimeoutLab();
  renderFaq();
  renderLessonPlayer();
  renderPracticeBank();
  renderCheatsheets();
  activateTab('cabinet');
  applyThemeState();
  updateScrollProgress();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
