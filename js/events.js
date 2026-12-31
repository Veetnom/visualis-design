'use strict';

// ---------------------------------------------------------------------
// 12. UNIFIED EVENT DELEGATION
// ---------------------------------------------------------------------
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  if (action === 'nav') {
    if (el.dataset.tab === 'cabinet' && currentActiveTab === 'cabinet' && cabinetViewMode !== 'map') {
      cabinetViewMode = 'map';
      activeDeltaId = null;
      renderCabinet({ animateSection: true });
    } else {
      activateTab(el.dataset.tab);
    }
  } else if (action === 'toggle-theme') {
    toggleAppTheme();
  } else if (action === 'nav-home') {
    activateTab(savedProgress.accessMode === 'free' ? 'landing' : 'cabinet');
  } else if (action === 'scroll-to') {
    const target = document.getElementById(el.dataset.target);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  } else if (action === 'hero-open-module') {
    const modKey = el.dataset.module;
    const programSection = document.getElementById('program-anchor');
    if (programSection) {
      const rows = programSection.querySelectorAll('.lesson-row[data-syllabus-module]');
      rows.forEach(row => {
        const isTarget = row.dataset.syllabusModule === modKey;
        row.classList.toggle('open', isTarget);
        const head = row.querySelector('[data-action="toggle-syllabus"]');
        if (head) head.setAttribute('aria-expanded', isTarget ? 'true' : 'false');
      });
      programSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  } else if (action === 'set-access-mode') {
    const allowedModes = ['free', 'single', 'pro'];
    const nextMode = allowedModes.includes(el.dataset.mode) ? el.dataset.mode : 'free';
    savedProgress.accessMode = nextMode;
    selectedCabinetModNum = getDefaultSelectedModNum(nextMode);
    persistProgress();
    activeHelpPanel = null;
    renderHeaderState();
    renderCabinet();
    renderPracticeBank();
    renderCheatsheets();
    if (nextMode !== 'free' && currentActiveTab === 'landing') {
      activateTab('cabinet');
    }
    const toastMessages = {
      free: 'Режим Free: открыт только Модуль 01 (№12)',
      single: 'Режим 1 модуль (№26): открыты бесплатный №12 и купленный №26',
      pro: 'Режим Pro: открыты все 5 модулей ЕГЭ-2027'
    };
    showToast(toastMessages[nextMode]);
  } else if (action === 'cab-select-mod') {
    const modNum = el.dataset.mod;
    if (modNum && modNum !== selectedCabinetModNum) {
      selectedCabinetModNum = modNum;
      renderCabinet({ animateInspector: true });
    }
  } else if (action === 'cab-open-route') {
    const modNum = el.dataset.mod || selectedCabinetModNum || '01';
    const modChanged = modNum !== selectedCabinetModNum || cabinetViewMode !== 'route';
    selectedCabinetModNum = modNum;
    cabinetViewMode = 'route';
    activeDeltaId = null;
    if (modChanged) selectedRouteNode = null;
    renderCabinet({ animateSection: modChanged });
  } else if (action === 'cab-route-pick-node') {
    const nType = el.dataset.nodeType;
    if (nType === 'lesson') {
      selectedRouteNode = { type: 'lesson', idx: Number(el.dataset.lessonIdx || 0) };
    } else if (nType === 'delta') {
      selectedRouteNode = { type: 'delta', id: el.dataset.delta };
    } else if (nType === 'grob') {
      selectedRouteNode = { type: 'grob', id: el.dataset.grobId };
      if (selectedCabinetModNum) grobShelfExpandedByMod[selectedCabinetModNum] = true;
    } else if (nType === 'ppe') {
      selectedRouteNode = { type: 'ppe' };
    }
    renderCabinet({ animateInspector: true });
  } else if (action === 'cab-toggle-grobs') {
    const modNum = el.dataset.mod || selectedCabinetModNum || '01';
    const mod = getModuleByNum(modNum);
    const unlocked = mod ? isModuleUnlocked(mod.num) : false;
    const ppePassed = mod ? isModulePpePassed(mod.num) : false;
    const activeNode = mod ? getEffectiveRouteNode(mod) : null;
    const curOpen = grobShelfExpandedByMod[modNum] !== undefined
      ? Boolean(grobShelfExpandedByMod[modNum])
      : ((ppePassed && unlocked) || (activeNode && activeNode.type === 'grob'));
    grobShelfExpandedByMod[modNum] = !curOpen;
    if (grobShelfExpandedByMod[modNum] && mod && (!activeNode || activeNode.type !== 'grob')) {
      const firstGrob = practiceTasks.find(t => t.topic === mod.topic && t.level === 'grob');
      if (firstGrob) selectedRouteNode = { type: 'grob', id: firstGrob.id };
    }
    renderCabinet({ animateInspector: grobShelfExpandedByMod[modNum] });
  } else if (action === 'cab-back-map') {
    cabinetViewMode = 'map';
    activeDeltaId = null;
    selectedRouteNode = null;
    renderCabinet({ animateSection: false });
  } else if (action === 'cab-unlock-deltas-early') {
    const modNum = el.dataset.mod || selectedCabinetModNum;
    if (modNum) {
      unlockModuleDeltasEarly(modNum);
      renderCabinet();
      showToast('Типы задач модуля открыты');
    }
  } else if (action === 'cab-open-delta') {
    const deltaId = el.dataset.delta;
    const found = deltaId ? getDeltaById(deltaId) : null;
    if (found) {
      selectedCabinetModNum = found.mod.num;
      if (!isModuleUnlocked(found.mod.num)) {
        openModal('buy');
        const singleBtn = document.querySelector('[data-action="select-tariff"][data-plan="single"]');
        if (singleBtn) singleBtn.click();
        const sel = document.getElementById('single-module-select');
        if (sel && found.mod.selectVal) sel.value = found.mod.selectVal;
      } else {
        selectedCabinetModNum = found.mod.num;
        activeDeltaId = found.delta.id;
        cabinetViewMode = 'delta';
        deltaAdaptOpen = false;
        if (currentActiveTab !== 'cabinet') {
          activateTab('cabinet');
        } else {
          renderCabinet();
        }
      }
    }
  } else if (action === 'delta-set-layout') {
    deltaDiffLayout = el.dataset.layout === 'split' ? 'split' : 'unified';
    renderCabinet();
  } else if (action === 'delta-toggle-adapt') {
    deltaAdaptOpen = !deltaAdaptOpen;
    renderCabinet();
  } else if (action === 'delta-toggle-hint') {
    const did = el.dataset.delta || activeDeltaId;
    if (did) {
      deltaHintVisible[did] = !deltaHintVisible[did];
      renderCabinet();
    }
  } else if (action === 'delta-insert-example') {
    const did = el.dataset.delta || activeDeltaId;
    const found = did ? getDeltaById(did) : null;
    if (found && found.delta.fillIn) {
      deltaFillInValues[did] = found.delta.fillIn.placeholder;
      deltaFillInStatus[did] = null;
      renderCabinet();
      const inp = document.getElementById('delta-fillin-input');
      if (inp) inp.focus();
    }
  } else if (action === 'delta-check-fillin') {
    const did = el.dataset.delta || activeDeltaId;
    const found = did ? getDeltaById(did) : null;
    const inp = document.getElementById('delta-fillin-input');
    const rawVal = inp ? inp.value : (deltaFillInValues[did] || '');
    if (found) {
      deltaFillInValues[did] = rawVal;
      if (checkDeltaFillInAnswer(found.delta, rawVal)) {
        deltaFillInStatus[did] = 'ok';
        markDeltaCompleted(did);
        renderCabinet();
        showToast('Верно! Тип задачи отмечен как разобранный');
      } else {
        deltaFillInStatus[did] = 'err';
        renderCabinet();
      }
    }
  } else if (action === 'delta-mark-done') {
    const did = el.dataset.delta || activeDeltaId;
    if (did) {
      markDeltaCompleted(did);
      renderCabinet();
      showToast('Тип задачи отмечен как разобранный');
    }
  } else if (action === 'delta-open-task' || action === 'delta-to-practice') {
    const did = el.dataset.delta || activeDeltaId;
    const found = did ? getDeltaById(did) : null;
    if (found) {
      if (blitzState.active) closeBlitzMode();
      const targetTaskId = el.dataset.task || (found.delta.taskIds && found.delta.taskIds[0]) || found.mod.taskId;
      const foundTask = practiceTasks.find(t => t.id === targetTaskId);
      practiceTopicFilter = found.mod.topic;
      practiceLevelFilter = 'all';
      practiceDeltaFilter = found.delta.id;
      if (foundTask) {
        activeTopicKey = foundTask.topic;
        activeTaskId = foundTask.id;
      }
      activeHelpPanel = null;
      activateTab('practice');
      showToast(`Отфильтрованы 3 задачи типа «${found.delta.title}»`);
    }
  } else if (action === 'cab-start-mod-ppe') {
    const modNum = el.dataset.mod || selectedCabinetModNum || '01';
    if (typeof startKegeModuleExam === 'function') {
      startKegeModuleExam(modNum, 'cabinet');
    }
  } else if (action === 'cab-unlock-module') {
    const modSelectVal = el.dataset.modSelect || '';
    openModal('buy');
    const singleBtn = document.querySelector('[data-action="select-tariff"][data-plan="single"]');
    if (singleBtn) singleBtn.click();
    const sel = document.getElementById('single-module-select');
    if (sel && modSelectVal) {
      sel.value = modSelectVal;
    }
  } else if (action === 'cab-to-grob') {
    if (blitzState.active) closeBlitzMode();
    const targetId = el.dataset.id;
    const foundTask = practiceTasks.find(t => t.id === targetId);
    if (foundTask) {
      practiceTopicFilter = foundTask.topic;
      practiceLevelFilter = 'grob';
      practiceDeltaFilter = 'all';
      activeTopicKey = foundTask.topic;
      activeTaskId = foundTask.id;
      practiceCenterView = 'statement';
    }
    activeHelpPanel = null;
    renderPracticeBank();
    activateTab('practice');
  } else if (action === 'cab-to-practice') {
    if (blitzState.active) closeBlitzMode();
    const targetId = el.dataset.task || 'task24';
    const foundTask = practiceTasks.find(t => t.id === targetId);
    if (foundTask) {
      activeTopicKey = foundTask.topic;
      activeTaskId = foundTask.id;
    }
    activeHelpPanel = null;
    renderPracticeBank();
    activateTab('practice');
  } else if (action === 'cab-to-cs') {
    csState.collapsedTraps.clear();
    activateTab('cheatsheet');
    csState.activeId = el.dataset.cs || 'cs1';
    renderCheatsheets({ animateSection: true });
  } else if (action === 'cab-toggle-lesson') {
    const lid = el.dataset.lid;
    const set = getCompletedLessonsSet();
    if (set.has(lid)) {
      set.delete(lid);
      if (lid === 'm1_1') savedProgress.step5Solved = false;
    } else {
      set.add(lid);
    }
    savedProgress.completedLessons = Array.from(set);
    persistProgress();
    renderCabinet();
  } else if (action === 'cab-start-exam') {
    if (typeof startKegeFullMock === 'function') {
      startKegeFullMock(currentActiveTab === 'practice' ? 'practice' : 'cabinet');
    }
  } else if (action === 'cab-start-blitz') {
    activateTab('practice');
    openBlitzMode();
  } else if (action === 'file-scale') {
    fileScaleMode = el.dataset.scale === 'small' ? 'small' : 'large';
    renderTimeoutLab();

  } else if (action === 'select-tariff') {
    const plan = el.dataset.plan === 'single' ? 'single' : 'full';
    document.querySelectorAll('[data-action="select-tariff"]').forEach(b => {
      b.classList.toggle('active', b.dataset.plan === plan);
    });
    const picker = document.getElementById('modal-single-module-picker');
    const titleEl = document.getElementById('modal-plan-title');
    const subEl = document.getElementById('modal-plan-sub');
    const priceEl = document.getElementById('modal-plan-price');
    const confirmBtn = document.getElementById('modal-confirm-buy-btn');
    if (plan === 'single') {
      if (picker) picker.classList.remove('hidden');
      if (titleEl) titleEl.textContent = 'Один модуль на выбор до 31 мая 2027';
      if (subEl) subEl.textContent = 'Все уроки модуля, шаблон кода + переход на полный доступ за доплату 3 200 ₽';
      if (priceEl) priceEl.textContent = '1 790 ₽';
      if (confirmBtn) confirmBtn.textContent = 'Оплатить 1 790 ₽';
    } else {
      const isUpgradeFromSingle = savedProgress.accessMode === 'single';
      if (picker) picker.classList.add('hidden');
      if (titleEl) titleEl.textContent = isUpgradeFromSingle ? 'Апгрейд до полного доступа Pro' : 'Полный доступ до 31 мая 2027';
      if (subEl) subEl.textContent = isUpgradeFromSingle
        ? 'Доплата разницы за оставшиеся модули (№19–21, №24, №27) и полный доступ до 31 мая 2027'
        : '5 модулей (8 уроков), вся Нарешивалка с гробовыми задачами и режим экзамена';
      if (priceEl) priceEl.textContent = isUpgradeFromSingle ? '3 200 ₽' : '4 990 ₽';
      if (confirmBtn) confirmBtn.textContent = isUpgradeFromSingle ? 'Доплатить 3 200 ₽' : 'Оплатить 4 990 ₽';
    }
  } else if (action === 'open-modal') {
    e.stopPropagation();
    openModal(el.dataset.modalTab || 'buy');
    const desiredPlan = el.dataset.plan || 'full';
    const targetBtn = document.querySelector(`[data-action="select-tariff"][data-plan="${desiredPlan}"]`);
    if (targetBtn) targetBtn.click();
  } else if (action === 'close-modal') {
    closeModal();
  } else if (action === 'modal-backdrop') {
    if (e.target === accessModal) closeModal();
  } else if (action === 'modal-tab') {
    setModalTab(el.dataset.modalTab);
  } else if (action === 'confirm-buy') {
    const emailInp = document.getElementById('buy-receipt-email');
    const emailVal = emailInp ? emailInp.value.trim() : '';
    if (!emailVal || !emailVal.includes('@')) {
      if (emailInp) emailInp.focus();
      showToast('Укажи корректный email для чека и доступа');
      return;
    }
    savedProgress.receiptEmail = emailVal;
    persistProgress();
    closeModal();
    showToast(`Переходим к оплате, чек придёт на ${emailVal}`);
  } else if (action === 'share-parent-tg') {
    const msgEl = document.getElementById('parent-message-box');
    if (msgEl) openTelegramShare(msgEl.textContent);
  } else if (action === 'step6-save-tg') {
    openTelegramShare('Шпаргалка Visualis по заданию №12 (Машина Тьюринга ЕГЭ 2027): 1) Сначала запись в ячейку, потом сдвиг; 2) Старт на пустой ячейке λ справа от числа; 3) Команда S перед стопом тоже перезаписывает ячейку.');
  } else if (action === 'copy-parent-msg') {
    const msgEl = document.getElementById('parent-message-box');
    if (msgEl) copyTextSafely(msgEl.textContent, 'Сообщение для родителей скопировано');
  } else if (action === 'legal-info') {
    const legalModal = document.getElementById('legal-modal');
    const lTitle = document.getElementById('legal-modal-title');
    const lBody = document.getElementById('legal-modal-body');
    const docs = {
      offer: {
        title: 'Договор публичной оферты',
        body: `<p><strong>1. Предмет договора:</strong> Исполнитель ([Самозанятый / ИП Фамилия Имя Отчество], ИНН [ваш ИНН]) предоставляет Пользователю неисключительную лицензию на доступ к интерактивному тренажёру «Visualis, ЕГЭ 2027».</p>
        <p><strong>2. Срок действия и оплата:</strong> Доступ предоставляется разовым платежом (1 790 ₽ за 1 модуль или 4 990 ₽ за полный курс из 5 модулей) до 31 мая 2027 года включительно без автопродлений и скрытых списаний.</p>
        <p><strong>3. Актуальность материалов:</strong> Все задания и шаблоны алгоритмов соответствуют официальной демоверсии и кодификатору ФИПИ ЕГЭ-2027 по информатике.</p>`
      },
      privacy: {
        title: 'Политика конфиденциальности (152-ФЗ)',
        body: `<p><strong>1. Состав данных:</strong> Для оформления доступа и отправки кассового чека запрашивается только адрес электронной почты Пользователя. Прогресс прохождения модулей хранится локально в браузере (localStorage).</p>
        <p><strong>2. Цели обработки:</strong> Электронная почта используется исключительно для отправки чека и ссылки на восстановление доступа. Передача третьим лицам и рекламные рассылки исключены.</p>`
      },
      requisites: {
        title: 'Реквизиты и контакты',
        body: `<p><strong>Статус и ФИО:</strong> [Самозанятый / ИП Фамилия Имя Отчество]<br><strong>ИНН:</strong> [ваш ИНН]<br><strong>ОГРНИП (для ИП):</strong> [ваш ОГРНИП или удалите строку для самозанятого]</p>
        <p><strong>Платёжный оператор:</strong> ЮKassa (СБП, T-Pay, SberPay, банковские карты МИР / Visa / Mastercard РФ). Чек формируется автоматически и приходит на указанную почту сразу после оплаты.</p>
        <p><strong>Связь:</strong> Telegram @[ваш_telegram], почта [ваш@email.ru]</p>`
      }
    };
    const doc = docs[el.dataset.doc] || docs.offer;
    if (lTitle) lTitle.textContent = doc.title;
    if (lBody) lBody.innerHTML = doc.body;
    if (legalModal) legalModal.classList.remove('hidden');
  } else if (action === 'close-legal-modal') {
    const legalModal = document.getElementById('legal-modal');
    if (legalModal) legalModal.classList.add('hidden');
  } else if (action === 'legal-backdrop') {
    const legalModal = document.getElementById('legal-modal');
    if (legalModal && e.target === legalModal) legalModal.classList.add('hidden');
  }

  // Turing machine actions
  else if (action === 'tm-step') {
    markTmUserInteracted();
    stopTmAutoplay();
    if (tmAnimating) return;
    if (tmTourStage === 1) tmTourStage = 2;
    if (tmIndex >= tmFrames.length - 1) {
      clearTmStepAnimation();
      tmWrittenCells.clear();
      tmIndex = 0;
      renderTuringMachine();
      return;
    }
    runTmAnimatedStep();
  } else if (action === 'tm-back') {
    stepTmBack();
  } else if (action === 'tm-preset') {
    markTmUserInteracted();
    setTmInputWord(el.dataset.word || '2027');
  } else if (action === 'bvt-select') {
    setBvtCase(el.dataset.bvtId);
  } else if (action === 'bvt-toggle') {
    setBvtMode(!window.bvtState.isTrap);
  } else if (action === 'bvt-mode') {
    setBvtMode(el.dataset.trap === '1');
  } else if (action === 'tm-play') {
    markTmUserInteracted();
    if (tmTourStage === 1) tmTourStage = 2;
    if (tmAutoplayActive) {
      stopTmAutoplay();
      renderTuringMachine();
      return;
    }
    if (tmIndex >= tmFrames.length - 1) {
      clearTmStepAnimation();
      tmWrittenCells.clear();
      tmIndex = 0;
      renderTuringMachine();
    }
    tmAutoplayActive = true;
    renderTuringMachine();
    if (!tmAnimating) {
      tickTmAutoplay();
    }
  } else if (action === 'tm-reset') {
    markTmUserInteracted();
    stopTmAutoplay();
    clearTmStepAnimation();
    tmWrittenCells.clear();
    tmIndex = 0;
    renderTuringMachine();
  } else if (action === 'tm-quiz') {
    markTmUserInteracted();
    const val = Number(el.dataset.val);
    const resEl = document.getElementById('tm-quiz-result');
    const bridgeBtn = document.getElementById('tm-bridge-btn');
    document.querySelectorAll('[data-action="tm-quiz"]').forEach(b => b.classList.remove('correct', 'wrong'));
    if (val === 2) {
      el.classList.add('correct');
      tmTourStage = 3;
      savedProgress.tmQuizDone = true;
      persistProgress();
      updateGuidedTour();
      if (resEl) resEl.innerHTML = '<strong style="color: var(--ok);">Верно!</strong> На ленте получилось <code>13138</code> — здесь ровно две единицы.';
      if (bridgeBtn) bridgeBtn.classList.remove('hidden');
    } else {
      el.classList.add('wrong');
      if (resEl) resEl.innerHTML = '<strong style="color: var(--err);">Почти!</strong> Прогони ленту до конца и посчитай единицы в итоговом числе <code>13138</code>.';
    }
  }

  // 3-tool dark showcase actions
  else if (action === 'showcase-mode') {
    const allowed = ['ide', 'blitz', 'cheatsheet'];
    currentShowcaseMode = allowed.includes(el.dataset.smode) ? el.dataset.smode : 'ide';
    renderDarkShowcase();
  } else if (action === 'showcase-ide-run') {
    showcaseIdeRan = true;
    const ansInp = document.getElementById('showcase-ide-answer');
    if (ansInp && !ansInp.value.trim()) ansInp.value = '418';
    renderDarkShowcase();
  } else if (action === 'showcase-ide-check') {
    const ansInp = document.getElementById('showcase-ide-answer');
    const verdict = document.getElementById('showcase-ide-verdict');
    const val = ansInp ? ansInp.value.trim() : '';
    if (verdict) {
      if (val === '418') {
        verdict.textContent = '✓ Верно · +1 балл';
        verdict.className = 'ds-ide-verdict is-ok';
      } else {
        verdict.textContent = val ? '✕ Неверно (запусти код)' : 'Сначала нажми «Запустить»';
        verdict.className = 'ds-ide-verdict is-err';
      }
    }
  } else if (action === 'showcase-cs-toggle') {
    showcaseCsAdaptOpen = !showcaseCsAdaptOpen;
    renderDarkShowcase({ animateCsAdapt: showcaseCsAdaptOpen });
  } else if (action === 'showcase-open-cs') {
    csState.activeId = 'cs1';
    csState.mode = 'base';
    csState.adaptOpen = true;
    activateTab('cheatsheet');
    renderCheatsheets({ animateSection: true });
  } else if (action === 'showcase-blitz-opt') {
    if (showcaseBlitzPicked === null) {
      showcaseBlitzPicked = Number(el.dataset.opt);
      renderDarkShowcase({ animateBlitzFb: true });
    }
  } else if (action === 'showcase-open-diff') {
    if (blitzState.active) {
      stopBlitzTimer();
      blitzState.active = false;
      syncBlitzModeView();
    }
    if (examActive) finishExamSession();
    const isProMode = savedProgress.accessMode === 'pro';
    const targetCase = isProMode ? 't27' : 't12';
    const targetTask = isProMode ? 'task27_12' : 'task12_4';
    activeTaskId = targetTask;
    activeTopicKey = targetCase;
    activeHelpPanel = 'code';
    diffState.tab = 'cases';
    diffState.caseKey = targetCase;
    renderPracticeBank();
    activateTab('practice');
    const diffEl = document.getElementById('practice-diff-panel');
    if (diffEl) {
      setTimeout(() => diffEl.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
    }
    if (!isProMode) {
      showToast('Открыт бесплатный разбор №12 (№27 доступен в Pro)');
    }
  } else if (action === 'showcase-open-blitz') {
    activateTab('practice');
    openBlitzMode();
  } else if (action === 'xray-tab') {
    currentXrayKey = el.dataset.xray;
    showSafeCode = false;
    renderXray();
  } else if (action === 'xray-toggle') {
    showSafeCode = !showSafeCode;
    renderXray();
  } else if (action === 'xray-to-practice') {
    if (blitzState.active) closeBlitzMode();
    const item = xrayCatalog[currentXrayKey];
    activePracticeFilter = item.practiceFilter;
    activeTaskId = item.practiceId;
    renderPracticeBank();
    activateTab('practice');
  }

  // Syllabus accordion actions
  else if (action === 'toggle-syllabus') {
    const row = el.closest('.lesson-row');
    if (row) {
      const willOpen = !row.classList.contains('open');
      row.classList.toggle('open', willOpen);
      el.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    }
  }

  // FAQ actions
  else if (action === 'toggle-faq') {
    const idx = Number(el.dataset.idx);
    openFaqIdx = openFaqIdx === idx ? -1 : idx;
    renderFaq();
  }

  // Lesson player actions (Module 01 №12 & Module 02 №19–21)
  else if (action === 'cab-open-lesson') {
    const modNum = el.dataset.mod || selectedCabinetModNum || '01';
    const lKey = el.dataset.lesson === 'l2' ? 'l2' : 'l1';
    openModuleLesson(modNum, lKey, 1);
  } else if (action === 'ls-switch-lesson') {
    const lKey = el.dataset.lesson === 'l2' ? 'l2' : 'l1';
    if (lKey !== currentLessonKey || currentActiveTab !== 'lesson') {
      openModuleLesson(currentLessonModNum, lKey, 1);
    }
  } else if (action === 'lesson-step') {
    clearStep2AnimTimers();
    if (typeof clearL19BotTimer === 'function') clearL19BotTimer();
    const catalog = getActiveLessonCatalog(currentLessonModNum);
    const cfg = catalog[currentLessonKey] || catalog.l1;
    const nextStep = Math.min(cfg.totalSteps, Math.max(1, Number(el.dataset.step)));
    const changed = nextStep !== currentLessonStep;
    currentLessonStep = nextStep;
    savedProgress.lessonStep = currentLessonStep;
    if (currentLessonStep === cfg.totalSteps) {
      const set = getCompletedLessonsSet();
      set.add(cfg.id);
      savedProgress.completedLessons = Array.from(set);
      renderHeaderState();
    }
    persistProgress();
    renderLessonPlayer({ animateStep: changed, resetScroll: changed });
  } else if (action === 'ls-back-route') {
    clearStep2AnimTimers();
    if (typeof clearL19BotTimer === 'function') clearL19BotTimer();
    selectedCabinetModNum = currentLessonModNum || '01';
    cabinetViewMode = 'route';
    activeDeltaId = null;
    selectedRouteNode = null;
    activateTab('cabinet');
    cabinetViewMode = 'route';
    renderCabinet({ animateSection: true });
  } else if (action === 'ls-s1-left') {
    if (lsStep1Pos > 0) {
      lsStep1Pos -= 1;
      if (lsStep1Pos === 3) {
        lsStep1DidMoveTo2 = true;
      }
      updateLessonStep1JoystickDOM();
    }
  } else if (action === 'ls-s1-right') {
    if (lsStep1Pos < lsStep1Tape.length - 1) {
      lsStep1Pos += 1;
      updateLessonStep1JoystickDOM();
    }
  } else if (action === 'ls-s1-inc') {
    const ch = lsStep1Tape[lsStep1Pos];
    if (ch >= '0' && ch <= '9') {
      const nextCh = String(Number(ch) === 9 ? 0 : Number(ch) + 1);
      lsStep1Tape[lsStep1Pos] = nextCh;
      if (!lsStep1Written.includes(lsStep1Pos)) lsStep1Written.push(lsStep1Pos);
      if (lsStep1Pos === 4 && nextCh === '8') {
        lsStep1DidWrite7 = true;
      }
      updateLessonStep1JoystickDOM();
    }
  } else if (action === 'ls-s1-reset') {
    lsStep1Tape = ['λ', '2', '0', '2', '7', 'λ'];
    lsStep1Pos = 4;
    lsStep1Written = [];
    lsStep1DidWrite7 = false;
    lsStep1DidMoveTo2 = false;
    updateLessonStep1JoystickDOM();
  } else if (action === 'ls-s2-play-demo') {
    lsStep2UserErr = '';
    runStep2ThreePhaseMove(1, () => {
      lsStep2DemoDone = true;
    });
  } else if (action === 'ls-s2-replay') {
    clearStep2AnimTimers();
    lsStep2Frame = 1;
    lsStep2Phase = 'idle';
    lsStep2DemoDone = false;
    lsStep2UserDone = false;
    lsStep2UserErr = '';
    runStep2ThreePhaseMove(1, () => {
      lsStep2DemoDone = true;
    });
  } else if (action === 'ls-s2-user-move') {
    const pick = el.dataset.pick;
    if (pick === 'ok') {
      lsStep2UserErr = '';
      runStep2ThreePhaseMove(2, () => {
        lsStep2UserDone = true;
        showToast('Точно! 2 → 3 и сдвиг влево в 3 фазах');
      });
    } else if (pick === 'keep') {
      lsStep2UserErr = 'Посмотри столбец «2. Пишем» в синей строке (q1, 2): там стоит цифра 3.';
      renderLessonPlayer();
    } else {
      lsStep2UserErr = 'Посмотри столбец «3. Сдвиг» в синей строке (q1, 2): там L ← (влево), а не вправо.';
      renderLessonPlayer();
    }
  } else if (action === 'ls-step3-trap') {
    step3TrapChoice = el.dataset.val;
    savedProgress.step1Choice = step3TrapChoice;
    persistProgress();
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'ls-l1-s4-col') {
    l1Step4ActiveCol = el.dataset.col === 'q0' ? 'q0' : 'q1';
    renderLessonPlayer();
  } else if (action === 'ls-l1-s4-ans') {
    l1Step4Choice = el.dataset.val;
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'ls-l1-s5-preset') {
    l1Step5PresetId = el.dataset.preset || 'p1';
    renderLessonPlayer();
  } else if (action === 'ls-l1-s5-dir') {
    l1Step5DirChoice = el.dataset.dir === 'right' ? 'right' : 'left';
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'ls-l1-s5-ans') {
    l1Step5Choice = el.dataset.val;
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'ls-l1-s6-pick') {
    const cid = el.dataset.case;
    if (cid) {
      l1Step6Answers[cid] = el.dataset.val;
      renderLessonPlayer({ animateFeedback: true });
    }
  } else if (action === 'ls-l2-s1-data') {
    l2Step1Choice = el.dataset.opt;
    const picked = lesson2Step1DataOptions.find(o => o.id === l2Step1Choice);
    if (picked && picked.ok) {
      l2Step1Solved = true;
      showToast('Блок 1/4 готов: список tape с пустыми λ');
    }
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'ls-l2-s2-hint') {
    l2Step2RuleHintOpen = !l2Step2RuleHintOpen;
    renderLessonPlayer({ animateFeedback: l2Step2RuleHintOpen });
  } else if (action === 'ls-l2-s2-fill') {
    l2Step2RuleVal = lesson2Step2RuleBuilder.placeholder;
    l2Step2RuleErr = '';
    renderLessonPlayer();
    const inp = document.getElementById('ls-l2-s2-input');
    if (inp) inp.focus();
  } else if (action === 'ls-l2-s2-lambda') {
    const inp = document.getElementById('ls-l2-s2-input');
    if (inp) {
      const s = inp.selectionStart ?? inp.value.length;
      const ePos = inp.selectionEnd ?? inp.value.length;
      inp.value = inp.value.slice(0, s) + 'λ' + inp.value.slice(ePos);
      l2Step2RuleVal = inp.value;
      inp.focus();
      inp.selectionStart = inp.selectionEnd = s + 1;
    } else {
      l2Step2RuleVal += 'λ';
      renderLessonPlayer();
    }
  } else if (action === 'ls-l2-s2-check') {
    const inp = document.getElementById('ls-l2-s2-input');
    const raw = (inp ? inp.value : l2Step2RuleVal).trim();
    l2Step2RuleVal = raw;
    const norm = raw.replace(/\s+/g, '').replace(/"/g, "'").replace(/,$/, '').replace(/'(?:_|\*)'/g, "'λ'");
    if (norm === lesson2Step2RuleBuilder.accepted) {
      l2Step2RuleSolved = true;
      l2Step2RuleErr = '';
      showToast('Блок 2/4 готов: правило (q1, λ) добавлено в rules');
    } else {
      l2Step2RuleErr = "Проверь формат: ключ ('q1', 'λ') или ('q1', '_'), двоеточие и тройка ('1', 'S', 'STOP').";
    }
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'ls-sim-prev') {
    if (currentLessonKey === 'l2' && currentLessonStep === 3) {
      l2Step3Idx = Math.max(0, l2Step3Idx - 1);
      renderLessonPlayer();
    }
  } else if (action === 'ls-sim-next') {
    if (currentLessonKey === 'l2' && currentLessonStep === 3) {
      if (isL2Step3NextBlocked()) {
        showToast('Сначала ответь на паузу-прогноз по коду');
        return;
      }
      l2Step3Idx = Math.min(lesson2Step3TraceFrames.length - 1, l2Step3Idx + 1);
      if (l2Step3Idx === lesson2Step3TraceFrames.length - 1) {
        l2Step3VisitedEnd = true;
        savedProgress.step2VisitedEnd = true;
        persistProgress();
      }
      renderLessonPlayer();
    }
  } else if (action === 'ls-sim-reset') {
    if (currentLessonKey === 'l2' && currentLessonStep === 3) {
      l2Step3Idx = 0;
      renderLessonPlayer();
    }
  } else if (action === 'ls-l2-s3-predict') {
    const fIdx = Number(el.dataset.frame);
    const optId = el.dataset.opt;
    const pred = lesson2Step3Predictions[fIdx];
    if (pred) {
      l2Step3PredChoice[fIdx] = optId;
      const pickedOpt = pred.options.find(o => o.id === optId);
      if (pickedOpt && pickedOpt.ok) {
        l2Step3PredSolved[fIdx] = true;
        showToast('Прогноз верный — можно шагать дальше');
      }
      renderLessonPlayer({ animateFeedback: true });
    }
  } else if (action === 'ls-l2-s4-tray-click') {
    const itemId = el.dataset.item;
    if (itemId && !l2Step4Slots.includes(itemId)) {
      const emptyIdx = l2Step4Slots.indexOf(null);
      if (emptyIdx !== -1) {
        l2Step4Slots[emptyIdx] = itemId;
        l2Step4Err = '';
        l2Step4Solved = false;
        renderLessonPlayer();
      }
    }
  } else if (action === 'ls-l2-s4-remove') {
    e.stopPropagation();
    const sIdx = Number(el.dataset.slot);
    if (sIdx >= 0 && sIdx < l2Step4Slots.length) {
      l2Step4Slots[sIdx] = null;
      l2Step4Err = '';
      l2Step4Solved = false;
      renderLessonPlayer();
    }
  } else if (action === 'ls-l2-s4-reset') {
    l2Step4Slots = [null, null, null];
    l2Step4Err = '';
    l2Step4Solved = false;
    renderLessonPlayer();
  } else if (action === 'ls-l2-s4-check') {
    const expected = lesson2Step4Parsons.correctOrder;
    const isMatch = l2Step4Slots.length === expected.length
      && l2Step4Slots.every((id, i) => id === expected[i]);
    if (isMatch) {
      l2Step4Solved = true;
      l2Step4Err = '';
      showToast('Блок 3/4 готов: поиск → запись → сдвиг');
    } else if (l2Step4Slots[0] !== 'lookup') {
      l2Step4Err = 'Сначала нужно достать правило из словаря rules — иначе переменные sym и move ещё не определены.';
    } else {
      l2Step4Err = 'Ловушка ФИПИ: если сдвинуть индекс i до записи tape[i] = sym, символ запишется в соседнюю клетку.';
    }
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'ls-l2-s5-print') {
    l2Step5Choice = el.dataset.opt;
    const picked = lesson2Step5PrintOptions.find(o => o.id === l2Step5Choice);
    if (picked && picked.ok) {
      l2Step5Solved = true;
      savedProgress.step3Solved = true;
      persistProgress();
      showToast('Блок 4/4 готов! solve_12.py полностью собран (вывод: 16)');
    }
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'ls-l2-s6-line') {
    l2Step6ClickedLine = Number(el.dataset.line);
    if (l2Step6ClickedLine === 10) {
      savedProgress.step4Solved = true;
      persistProgress();
      showToast('Точно! Ошибка в строке 10: запись стоит после сдвига.');
    }
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'ls-l2-s6-toggle-fix') {
    l2Step6ShowFix = !l2Step6ShowFix;
    if (l2Step6ShowFix) {
      savedProgress.step4Solved = true;
      persistProgress();
    }
    renderLessonPlayer({ animateFeedback: l2Step6ShowFix });
  } else if (action === 'ls-l2-s7-scaffold') {
    const nextMode = ['frame', 'guided', 'blank'].includes(el.dataset.mode) ? el.dataset.mode : 'frame';
    if (nextMode !== l2Step7ScaffoldMode) {
      l2Step7ScaffoldMode = nextMode;
      l2Step7Code = lessonStep9Scaffolds[nextMode];
      const msgs = {
        frame: 'Режим «Каркас»: дополни правила, цикл while и print по таблице ФИПИ слева.',
        guided: 'Режим «С подсказкой»: заполни 3 отмеченных места # TODO.',
        blank: 'Режим «Чистый лист»: напиши решение с нуля по условию слева.'
      };
      l2Step7Console = { ran: false, ok: true, text: msgs[nextMode], ms: '' };
      renderLessonPlayer();
    }
  } else if (action === 'ls-l2-s7-insert-lambda') {
    const ta = document.getElementById('ls-step10-textarea');
    if (ta) {
      const s = ta.selectionStart ?? ta.value.length;
      const ePos = ta.selectionEnd ?? ta.value.length;
      ta.value = ta.value.slice(0, s) + 'λ' + ta.value.slice(ePos);
      l2Step7Code = ta.value;
      syncLessonStep10Editor();
      ta.focus();
      ta.selectionStart = ta.selectionEnd = s + 1;
    }
  } else if (action === 'ls-l2-s7-run') {
    const res = evaluateLessonStep10Code(l2Step7Code);
    l2Step7Console = { ran: true, ok: res.ok, text: res.text, ms: res.ms };
    renderLessonPlayer();
    showToast(res.ok ? `Вывод консоли: ${res.text}` : 'Проверь диагностику в консоли');
  } else if (action === 'ls-l2-s7-reset') {
    l2Step7Code = lessonStep9Scaffolds[l2Step7ScaffoldMode] || lessonStep9Scaffolds.frame;
    l2Step7Console = { ran: false, ok: true, text: 'Редактор сброшен к выбранному режиму помощи.', ms: '' };
    renderLessonPlayer();
  } else if (action === 'ls-l2-s7-hint') {
    l2Step7HintOpen = !l2Step7HintOpen;
    renderLessonPlayer({ animateFeedback: l2Step7HintOpen });
  } else if (action === 'ls-l2-s7-fill-solution') {
    l2Step7Code = lessonStep9Solution;
    const res = evaluateLessonStep10Code(l2Step7Code);
    l2Step7Console = { ran: true, ok: res.ok, text: res.text, ms: res.ms };
    renderLessonPlayer();
    showToast('Эталонный код подставлен и выполнен');
  } else if (action === 'ls-l2-s7-insert') {
    if (l2Step7Console.ran && l2Step7Console.ok) {
      l2Step7AnswerVal = l2Step7Console.text;
      renderLessonPlayer();
      showToast(`Ответ ${l2Step7AnswerVal} подставлен в поле`);
    }
  } else if (action === 'ls-l2-s7-check') {
    const inp = document.getElementById('ls-step10-answer');
    const val = (inp ? inp.value : l2Step7AnswerVal).trim();
    l2Step7AnswerVal = val;
    if (val === '2002') {
      l2Step7Solved = true;
      l2Step7SolvedBlank = l2Step7ScaffoldMode === 'blank';
      l2Step7Checked = 'ok';
      savedProgress.step5Solved = true;
      const set = getCompletedLessonsSet();
      set.add('m1_1');
      set.add('m1_2');
      savedProgress.completedLessons = Array.from(set);
      persistProgress();
      renderHeaderState();
      renderLessonPlayer({ animateFeedback: true });
      renderCabinet();
      showToast('Задача ФИПИ решена! Открыты все 5 типов задач №12.');
    } else {
      l2Step7Checked = 'err';
      l2Step7ErrHint = val === '2000'
        ? 'Почти! Ты не учёл двойку, которую правило (q1, λ) → (2, S, STOP) записывает в левую пустую клетку (2000 + 2).'
        : 'Запусти task_12.py справа: проверь все 5 правил матрицы ФИПИ (104 → 325) и порядок «запись → сдвиг».';
      renderLessonPlayer({ animateFeedback: true });
    }
  } else if (action === 'ls-l2-s8-pin') {
    const mid = el.dataset.mapId;
    l2Step8PinnedId = l2Step8PinnedId === mid ? null : mid;
    renderLessonPlayer();
  } else if (action === 'ls-l2-s8-copy') {
    copyTextSafely(lessonStep10Reference, 'Эталонный шаблон №12 скопирован');
  } else if (action === 'ls-to-deltas') {
    const targetModNum = currentLessonModNum || '01';
    const set = getCompletedLessonsSet();
    if (targetModNum === '02') {
      set.add('m2_1');
      set.add('m2_2');
    } else {
      set.add('m1_1');
      set.add('m1_2');
      savedProgress.step5Solved = true;
    }
    savedProgress.completedLessons = Array.from(set);
    persistProgress();
    selectedCabinetModNum = targetModNum;
    activateTab('cabinet');
    cabinetViewMode = 'route';
    const targetMod = getModuleByNum(targetModNum);
    const firstDelta = targetMod && targetMod.deltaBranches && targetMod.deltaBranches[0];
    selectedRouteNode = firstDelta ? { type: 'delta', id: firstDelta.id } : null;
    renderHeaderState();
    renderCabinet({ animateSection: true });
    showToast(targetModNum === '02'
      ? 'Уроки №19–21 пройдены · открыты типы задач модуля'
      : 'Уроки №12 пройдены · открыты 5 типов задач модуля');
  }

  // Module 02 (№19–21) Lesson Interactive Actions
  else if (action === 'l19-s1-move') {
    playL19Step1Move(el.dataset.op === 'mul' ? 'mul' : 'plus');
  } else if (action === 'l19-s1-reset') {
    resetL19Step1Game();
    updateL19Step1DOM();
  } else if (action === 'l19-s2-pick') {
    const n = Number(el.dataset.num);
    l19S2Picked = n;
    l19S2UserClicked = true;
    if (n === 13) l19S2Solved = true;
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'l19-s3-root') {
    const v = Number(el.dataset.val);
    l19S3InspectS = (v === 11 || v === 7) ? v : 12;
    renderLessonPlayer();
  } else if (action === 'l19-s3-ans') {
    l19S3Choice = el.dataset.val;
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'l19-s4-pick') {
    const n = Number(el.dataset.num);
    l19S4PreviewS = n;
    if (n + 1 === 12 || n * 2 === 12) {
      l19S4Found.add(n);
    }
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'l19-s4-trap') {
    l19S4TrapChoice = el.dataset.val;
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'l19-s5-root') {
    l19S5Root = Number(el.dataset.val) === 5 ? 5 : 10;
    renderLessonPlayer();
  } else if (action === 'l19-s5-branch') {
    l19S5Branch = el.dataset.br === 'mul' ? 'mul' : 'plus';
    renderLessonPlayer();
  } else if (action === 'l19-s6-pick') {
    if (el.dataset.case) {
      l19S6Answers[el.dataset.case] = el.dataset.val;
      renderLessonPlayer({ animateFeedback: true });
    }
  } else if (action === 'l19-l2-s1-who') {
    l19L2S1Who = el.dataset.who === 'vanya' ? 'vanya' : 'petya';
    renderLessonPlayer();
  } else if (action === 'l19-l2-s1-opt') {
    l19L2S1Choice = el.dataset.opt;
    const picked = l19L2S1Options.find(o => o.id === l19L2S1Choice);
    if (picked && picked.ok) l19L2S1Solved = true;
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'l19-l2-s2-prev') {
    if (l19L2S2Idx > 0) {
      l19L2S2Idx--;
      renderLessonPlayer();
    }
  } else if (action === 'l19-l2-s2-next') {
    const pred = l19L2S2Predictions[l19L2S2Idx];
    if (pred && !l19L2S2PredSolved[l19L2S2Idx]) {
      showToast('Сначала ответь на прогноз по коду');
    } else if (l19L2S2Idx < l19L2S2Frames.length - 1) {
      l19L2S2Idx++;
      renderLessonPlayer();
    }
  } else if (action === 'l19-l2-s2-reset') {
    l19L2S2Idx = 0;
    renderLessonPlayer();
  } else if (action === 'l19-l2-s2-predict') {
    const fIdx = Number(el.dataset.frame);
    const pred = l19L2S2Predictions[fIdx];
    if (pred) {
      l19L2S2PredChoice[fIdx] = el.dataset.opt;
      const opt = pred.options.find(o => o.id === el.dataset.opt);
      if (opt && opt.ok) l19L2S2PredSolved[fIdx] = true;
      renderLessonPlayer({ animateFeedback: true });
    }
  } else if (action === 'l19-l2-s3-tray-click') {
    const itemId = el.dataset.item;
    if (itemId && !l19L2S3Slots.includes(itemId)) {
      const emptyIdx = l19L2S3Slots.indexOf(null);
      if (emptyIdx !== -1) {
        l19L2S3Slots[emptyIdx] = itemId;
        l19L2S3Err = '';
        l19L2S3Solved = false;
        renderLessonPlayer();
      }
    }
  } else if (action === 'l19-l2-s3-remove') {
    const slotIdx = Number(el.dataset.slot);
    if (slotIdx >= 0 && slotIdx < 4) {
      l19L2S3Slots[slotIdx] = null;
      l19L2S3Err = '';
      l19L2S3Solved = false;
      renderLessonPlayer();
    }
  } else if (action === 'l19-l2-s3-reset') {
    l19L2S3Slots = [null, null, null, null];
    l19L2S3Err = '';
    l19L2S3Solved = false;
    renderLessonPlayer();
  } else if (action === 'l19-l2-s3-check') {
    const ok = l19L2S3Slots.every((id, idx) => id === l19L2S3Parsons.correctOrder[idx]);
    if (ok) {
      l19L2S3Solved = true;
      l19L2S3Err = '';
      showToast('Функция f(s, m) собрана верно!');
    } else if (l19L2S3Slots.indexOf('zero') < l19L2S3Slots.indexOf('win')) {
      l19L2S3Err = 'Ошибка порядка: if s >= 25 должно стоять строго ДО if m == 0: return 0.';
    } else {
      l19L2S3Err = 'Проверь порядок: сначала победа ≥ 25, затем m == 0, затем список ходов h, и в конце return any/all.';
    }
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'l19-l2-s4-assign') {
    const sk = el.dataset.slot;
    const flt = el.dataset.flt;
    if (sk && flt) {
      l19L2S4Assigned[sk] = flt;
      l19L2S4Checked = null;
      renderLessonPlayer();
    }
  } else if (action === 'l19-l2-s4-check') {
    const ok = l19L2S4Assigned.n19 === 'f19' && l19L2S4Assigned.n20 === 'f20' && l19L2S4Assigned.n21 === 'f21';
    l19L2S4Checked = ok ? 'ok' : 'err';
    if (ok) showToast('Все 3 фильтра совпали с ответами Урока 1!');
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'l19-l2-s5-move') {
    const mv = el.dataset.mv;
    if (l19L2S5A + l19L2S5B < 77) {
      if (mv === 'a+1') l19L2S5A += 1;
      else if (mv === 'b+1') l19L2S5B += 1;
      else if (mv === 'a*2') l19L2S5A *= 2;
      else if (mv === 'b*2') l19L2S5B *= 2;
      l19L2S5LastBranch = mv;
      updateL19L2Step5DOM();
    }
  } else if (action === 'l19-l2-s5-reset') {
    l19L2S5A = 10;
    l19L2S5B = 17;
    l19L2S5LastBranch = null;
    updateL19L2Step5DOM();
  } else if (action === 'l19-l2-s5-opt') {
    l19L2S5Choice = el.dataset.opt;
    const picked = l19L2S5Quiz.find(o => o.id === l19L2S5Choice);
    if (picked && picked.ok) l19L2S5Solved = true;
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'l19-l2-s6-line') {
    l19L2S6ClickedLine = Number(el.dataset.line);
    if (l19L2S6ClickedLine === 4) {
      l19L2S6ShowFix = true;
      showToast('Точно! Строка 4 обрывала проверку раньше победы.');
    }
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'l19-l2-s6-toggle-fix') {
    l19L2S6ShowFix = !l19L2S6ShowFix;
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'l19-l2-s7-scaffold') {
    const m = el.dataset.mode;
    if (l19IdeScaffolds[m]) {
      l19L2S7ScaffoldMode = m;
      l19L2S7Code = l19IdeScaffolds[m];
      l19L2S7Console = { ran: false, ok: true, text: 'Нажми «Запустить», чтобы выполнить f(a, b, m)...', ms: '' };
      renderLessonPlayer();
    }
  } else if (action === 'l19-l2-s7-reset') {
    l19L2S7Code = l19IdeScaffolds[l19L2S7ScaffoldMode] || l19IdeScaffolds.frame;
    l19L2S7Console = { ran: false, ok: true, text: 'Редактор сброшен.', ms: '' };
    renderLessonPlayer();
  } else if (action === 'l19-l2-s7-run') {
    const res = evaluateLesson19IdeCode(l19L2S7Code);
    l19L2S7Console = { ran: true, ok: res.ok, text: res.text, ms: res.ms };
    renderLessonPlayer();
  } else if (action === 'l19-l2-s7-hint') {
    l19L2S7HintOpen = !l19L2S7HintOpen;
    renderLessonPlayer({ animateFeedback: l19L2S7HintOpen });
  } else if (action === 'l19-l2-s7-fill-solution') {
    l19L2S7Code = l19IdeSolution;
    const res = evaluateLesson19IdeCode(l19L2S7Code);
    l19L2S7Console = { ran: true, ok: res.ok, text: res.text, ms: res.ms };
    renderLessonPlayer();
    showToast('Подставлено эталонное решение (для №19 замени else all на else any)');
  } else if (action === 'l19-l2-s7-check') {
    const a19 = String(l19L2S7Ans19 || '').trim();
    const a20 = String(l19L2S7Ans20 || '').trim().replace(/\s+/g, ' ');
    const a21 = String(l19L2S7Ans21 || '').trim();
    const ok19 = a19 === '17';
    const ok20 = a20 === '28 32' || a20 === '32 28' || a20 === '28,32' || a20 === '28, 32';
    const ok21 = a21 === '27';
    if (ok19 && ok20 && ok21) {
      l19L2S7Checked = 'ok';
      l19L2S7ErrHint = '';
      const set = getCompletedLessonsSet();
      set.add('m2_2');
      savedProgress.completedLessons = Array.from(set);
      persistProgress();
      showToast('Отлично! Вся связка №19–21 решена верно.');
    } else {
      l19L2S7Checked = 'err';
      const wrong = [];
      if (!ok19) wrong.push('№19 (нужно 17 — запусти с else any(h))');
      if (!ok20) wrong.push('№20 (два числа через пробел с else all(h))');
      if (!ok21) wrong.push('№21 (проверь с else all(h))');
      l19L2S7ErrHint = `Проверь ответы: ${wrong.join('; ')}.`;
    }
    renderLessonPlayer({ animateFeedback: true });
  } else if (action === 'l19-l2-s8-pin') {
    const mid = el.dataset.mapId;
    l19L2S8PinnedId = l19L2S8PinnedId === mid ? null : mid;
    renderLessonPlayer();
  } else if (action === 'l19-l2-s8-copy') {
    copyTextSafely(l19Step8Reference, 'Шаблон №19–21 скопирован');
  } else if (action === 'ls-finish-to-map') {
    const set = getCompletedLessonsSet();
    set.add('m1_1');
    set.add('m1_2');
    savedProgress.completedLessons = Array.from(set);
    savedProgress.step5Solved = true;
    persistProgress();
    selectedCabinetModNum = '01';
    cabinetViewMode = 'map';
    renderHeaderState();
    renderCabinet();
    activateTab('cabinet');
    showToast('Базовый урок №12 пройден · сдай ППЭ в маршруте для зачёта балла');
  } else if (action === 'bp-timeout-scale') {
    bpTimeoutScale = el.dataset.scale === 'small' ? 'small' : 'large';
    renderCabinet();
  }

  // Blitz-tir actions
  else if (action === 'blitz-toggle') {
    if (blitzState.active) closeBlitzMode();
    else openBlitzMode();
  } else if (action === 'blitz-exit') {
    closeBlitzMode();
  } else if (action === 'blitz-answer') {
    handleBlitzAnswer(Number(el.dataset.opt), false);
  } else if (action === 'blitz-next') {
    advanceBlitzRound();
  } else if (action === 'blitz-restart') {
    if (savedProgress.accessMode === 'free' && blitzState.freeCompletedRuns >= 1) {
      showToast('Безлимитные серии Блиц-тира открываются в тарифе Pro');
      openModal('buy');
      return;
    }
    startNewBlitzSeries();
  } else if (action === 'blitz-pro-breakdown') {
    showToast('Полный визуальный разбор всех 5 тем открыт в тарифе Pro');
    openModal('buy');
  } else if (action === 'blitz-to-topic') {
    const targetTask = el.dataset.task || 'task24';
    stopBlitzTimer();
    stopBlitzAutoNext();
    blitzState.active = false;
    syncBlitzModeView();
    selectPracticeTask(targetTask);
  }

  // Practice bank & Exam mode actions
  else if (action === 'exam-toggle') {
    if (blitzState.active) {
      closeBlitzMode();
    }
    if (!examActive) {
      examActive = true;
      activeHelpPanel = null;
      closePyMemoDrawer();
      examSecondsLeft = 2400;
      const sw = document.getElementById('exam-toggle-switch');
      const badge = document.getElementById('exam-timer-badge');
      const finishBtn = document.getElementById('exam-finish-btn');
      const summaryCard = document.getElementById('exam-summary-card');
      const clock = document.getElementById('exam-timer-clock');

      if (sw) {
        sw.classList.add('on');
        sw.setAttribute('aria-checked', 'true');
      }
      if (badge) badge.classList.remove('hidden');
      if (finishBtn) finishBtn.classList.remove('hidden');
      if (summaryCard) summaryCard.classList.add('hidden');
      if (clock) clock.textContent = formatClock(examSecondsLeft);

      stopExamTimer();
      examTimerHandle = setInterval(() => {
        if (examSecondsLeft > 0) {
          examSecondsLeft--;
          const c = document.getElementById('exam-timer-clock');
          if (c) c.textContent = formatClock(examSecondsLeft);
        } else {
          finishExamSession();
        }
      }, 1000);
      showToast('Режим экзамена (40:00): подсказки скрыты, подсветка синтаксиса отключена');
      renderPracticeBank();
    } else {
      finishExamSession();
    }
  } else if (action === 'exam-finish') {
    finishExamSession();
  } else if (action === 'close-exam-summary') {
    const summaryCard = document.getElementById('exam-summary-card');
    if (summaryCard) summaryCard.classList.add('hidden');

  } else if (action === 'select-topic') {
    const tpKey = el.dataset.topic;
    const tpTasks = getTasksByTopic(tpKey);
    if (tpTasks.length > 0) {
      activeTopicKey = tpKey;
      const firstUnsolved = tpTasks.find(t => userTaskState[t.id].status !== 'correct');
      activeTaskId = (firstUnsolved || tpTasks[0]).id;
      activeHelpPanel = null;
      renderPracticeBank();
    }
  } else if (action === 'practice-open-list') {
    openPracticeDrawer();
  } else if (action === 'practice-close-list') {
    closePracticeDrawer();
  } else if (action === 'practice-drawer-backdrop') {
    const drawer = document.getElementById('practice-drawer');
    if (drawer && e.target === drawer) closePracticeDrawer();
  } else if (action === 'open-py-memo') {
    openPyMemoDrawer(el.dataset.topic || null);
  } else if (action === 'close-py-memo') {
    closePyMemoDrawer();
  } else if (action === 'py-memo-backdrop') {
    const memoDrawer = document.getElementById('py-memo-drawer');
    if (memoDrawer && e.target === memoDrawer) closePyMemoDrawer();
  } else if (action === 'py-memo-tab') {
    pyMemoState.tab = el.dataset.mtab === 'all' ? 'all' : 'task';
    document.querySelectorAll('[data-action="py-memo-tab"]').forEach(btn => {
      const active = btn.dataset.mtab === pyMemoState.tab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    renderPyMemoBody();
  } else if (action === 'copy-py-memo') {
    const item = pyMemoItems.find(it => it.id === el.dataset.mid);
    if (item) {
      copyTextSafely(item.code, `Скопирован пример: ${item.name}`);
      pyMemoState.copiedId = item.id;
      renderPyMemoBody();
      if (pyMemoState.copyTimer) clearTimeout(pyMemoState.copyTimer);
      pyMemoState.copyTimer = setTimeout(() => {
        pyMemoState.copiedId = null;
        if (pyMemoState.open) renderPyMemoBody();
      }, 1800);
    }
  } else if (action === 'pr-toggle-sidebar') {
    practiceSidebarCollapsed = !practiceSidebarCollapsed;
    renderPracticeBank();
  } else if (action === 'pr-filter-topic') {
    const allowedTopics = ['all', 't12', 't19', 't24', 't26', 't27'];
    practiceTopicFilter = allowedTopics.includes(el.dataset.topic) ? el.dataset.topic : 'all';
    practiceDeltaFilter = 'all';
    const filtered = getFilteredPracticeTasks();
    if (filtered.length > 0 && !filtered.some(t => t.id === activeTaskId)) {
      activeTaskId = filtered[0].id;
      activeTopicKey = filtered[0].topic;
      activeHelpPanel = null;
    }
    renderPracticeBank();
  } else if (action === 'pr-filter-level') {
    const allowedLevels = ['all', 'base', 'variation', 'grob'];
    practiceLevelFilter = allowedLevels.includes(el.dataset.level) ? el.dataset.level : 'all';
    practiceTrapFilter = practiceLevelFilter === 'grob' ? 'trap' : 'all';
    const filtered = getFilteredPracticeTasks();
    if (filtered.length > 0 && !filtered.some(t => t.id === activeTaskId)) {
      activeTaskId = filtered[0].id;
      activeTopicKey = filtered[0].topic;
      activeHelpPanel = null;
    }
    renderPracticeBank();
  } else if (action === 'pr-clear-delta') {
    practiceDeltaFilter = 'all';
    renderPracticeBank();
  } else if (action === 'pr-open-free-m12') {
    practiceTopicFilter = 't12';
    practiceLevelFilter = 'all';
    practiceDeltaFilter = 'all';
    activeTopicKey = 't12';
    activeTaskId = 'task12';
    activeHelpPanel = 'visual';
    renderPracticeBank({ animateTask: true, animateHelp: true });
    showToast('Открыт бесплатный визуальный разбор Модуля 01 (№12)');
  } else if (action === 'pr-back-to-route') {
    const modNum = el.dataset.mod || selectedCabinetModNum || '01';
    if (examActive) {
      examActive = false;
      ppeControlModNum = null;
      stopExamTimer();
    }
    selectedCabinetModNum = modNum;
    activateTab('cabinet');
    cabinetViewMode = 'route';
    selectedRouteNode = { type: 'ppe' };
    renderCabinet({ animateSection: true });
  } else if (action === 'pr-filter-trap') {
    practiceLevelFilter = el.dataset.trap === 'trap' ? 'grob' : 'all';
    practiceTrapFilter = el.dataset.trap === 'trap' ? 'trap' : 'all';
    const filtered = getFilteredPracticeTasks();
    if (filtered.length > 0 && !filtered.some(t => t.id === activeTaskId)) {
      activeTaskId = filtered[0].id;
      activeTopicKey = filtered[0].topic;
      activeHelpPanel = null;
    }
    renderPracticeBank();
  } else if (action === 'pr-open-cheatsheet') {
    if (examActive) return;
    openPyMemoDrawer(el.dataset.topic || activeTopicKey);
  } else if (action === 'pr-open-ref-code') {
    if (examActive) return;
    activeHelpPanel = activeHelpPanel === 'code' ? null : 'code';
    renderPracticeBank({ animateHelp: activeHelpPanel === 'code' });
    const diffEl = document.getElementById('practice-diff-panel');
    if (diffEl) {
      requestAnimationFrame(() => diffEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    }
  } else if (action === 'drawer-topic-filter') {
    const allowedTopics = ['all', 't12', 't19', 't24', 't26', 't27'];
    practiceTopicFilter = allowedTopics.includes(el.dataset.dtopic) ? el.dataset.dtopic : 'all';
    renderPracticeBank();
  } else if (action === 'drawer-toggle-unsolved') {
    drawerOnlyUnsolved = !drawerOnlyUnsolved;
    renderPracticeBank();
  } else if (action === 'practice-pick-from-list') {
    selectPracticeTask(el.dataset.id);
  } else if (action === 'practice-prev') {
    const list = getFilteredPracticeTasks();
    const pool = list.length > 0 ? list : practiceTasks;
    const curIdx = Math.max(0, pool.findIndex(item => item.id === activeTaskId));
    const prevTask = pool[(curIdx - 1 + pool.length) % pool.length];
    selectPracticeTask(prevTask.id);
  } else if (action === 'practice-random') {
    const filtered = getFilteredPracticeTasks();
    const sourcePool = filtered.length > 1 ? filtered : practiceTasks;
    const unsolvedOthers = sourcePool.filter(t => t.id !== activeTaskId && userTaskState[t.id].status !== 'correct');
    const pool = unsolvedOthers.length > 0
      ? unsolvedOthers
      : sourcePool.filter(t => t.id !== activeTaskId);
    if (pool.length > 0) {
      const picked = pool[Math.floor(Math.random() * pool.length)];
      selectPracticeTask(picked.id);
      showToast(`Открыта случайная задача ${getTaskCodeNumber(picked)} (${picked.filter})`);
    }
  } else if (action === 'task-download-file') {
    const task = practiceTasks.find(t => t.id === activeTaskId);
    downloadSampleTaskFile(task);
  } else if (action === 'pr-set-view') {
    if (examActive) return;
    const nextView = el.dataset.view === 'sim' ? 'sim' : 'statement';
    if (nextView !== practiceCenterView) {
      if (nextView !== 'sim' && typeof stopPracticeTmAutoplay === 'function') stopPracticeTmAutoplay();
      practiceCenterView = nextView;
      if (nextView === 'sim') {
        ensurePracticeTmSim(activeTaskId);
      }
      renderPracticeBank();
    }
  } else if (action === 'pr-tm-prev') {
    stopPracticeTmAutoplay();
    if (prTmSimState.stepIdx > 0) {
      prTmSimState.stepIdx -= 1;
      updatePracticeTmSimDOM();
    }
  } else if (action === 'pr-tm-next') {
    stopPracticeTmAutoplay();
    if (prTmSimState.stepIdx < prTmSimState.frames.length - 1) {
      prTmSimState.stepIdx += 1;
      updatePracticeTmSimDOM();
    }
  } else if (action === 'pr-tm-reset') {
    stopPracticeTmAutoplay();
    prTmSimState.stepIdx = 0;
    updatePracticeTmSimDOM();
  } else if (action === 'pr-tm-play') {
    if (prTmSimState.playing) {
      stopPracticeTmAutoplay();
      updatePracticeTmSimDOM();
    } else {
      if (prTmSimState.stepIdx >= prTmSimState.frames.length - 1) {
        prTmSimState.stepIdx = 0;
      }
      prTmSimState.playing = true;
      updatePracticeTmSimDOM();
      prTmSimState.timerId = setInterval(() => {
        if (!prTmSimState.playing || currentActiveTab !== 'practice' || practiceCenterView !== 'sim') {
          stopPracticeTmAutoplay();
          return;
        }
        if (prTmSimState.stepIdx < prTmSimState.frames.length - 1) {
          prTmSimState.stepIdx += 1;
          updatePracticeTmSimDOM();
        } else {
          stopPracticeTmAutoplay();
          updatePracticeTmSimDOM();
        }
      }, 650);
    }
  } else if (action === 'pr-tm-preset') {
    const word = el.dataset.word || '';
    if (word) {
      ensurePracticeTmSim(activeTaskId, word);
      renderPracticeBank();
    }
  } else if (action === 'practice-help-visual') {
    if (examActive) return;
    activeHelpPanel = activeHelpPanel === 'visual' ? null : 'visual';
    renderPracticeBank({ animateHelp: activeHelpPanel === 'visual' });
    const vizEl = document.getElementById('practice-visual-panel');
    if (vizEl) {
      requestAnimationFrame(() => vizEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    }
  } else if (action === 'practice-error-visual') {
    if (examActive) return;
    activeHelpPanel = 'visual';
    renderPracticeBank({ animateHelp: true });
    const vizEl = document.getElementById('practice-visual-panel');
    if (vizEl) {
      requestAnimationFrame(() => vizEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    }
  } else if (action === 'practice-retry') {
    const task = practiceTasks.find(t => t.id === activeTaskId);
    const st = userTaskState[activeTaskId];
    if (st) {
      st.answer = '';
      st.answerA = '';
      st.answerB = '';
    }
    renderPracticeBank();
    const inp = document.getElementById(isDualAnswerTask(task) ? 'practice-answer-a' : 'practice-answer-field');
    if (inp) inp.focus();
  } else if (action === 'practice-help-code') {
    if (examActive) return;
    activeHelpPanel = activeHelpPanel === 'code' ? null : 'code';
    renderPracticeBank({ animateHelp: activeHelpPanel === 'code' });
  } else if (action === 'practice-error-diff') {
    if (examActive) return;
    activeHelpPanel = 'code';
    renderPracticeBank({ animateHelp: true });
    const diffEl = document.getElementById('practice-diff-panel');
    if (diffEl) {
      requestAnimationFrame(() => diffEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    }
  } else if (action === 'diff-mode') {
    const allowedModes = ['ref', 'my-vs-ref', 'cases'];
    diffState.tab = allowedModes.includes(el.dataset.dmode) ? el.dataset.dmode : 'ref';
    renderPracticeBank();
  } else if (action === 'diff-select-case') {
    const cKey = el.dataset.case;
    if (diffLabCases.some(c => c.key === cKey)) {
      diffState.tab = 'cases';
      diffState.caseKey = cKey;
      renderPracticeBank();
    }
  } else if (action === 'diff-inject-bug') {
    const task = practiceTasks.find(t => t.id === activeTaskId);
    const st = userTaskState[task.id];
    if (task && st) {
      const buggy = buildSampleBugForTask(task);
      st.code = buggy !== task.starterCode
        ? buggy
        : task.starterCode + "\n# Ошибка: сдвиг границы на -1";
      renderPracticeBank();
      showToast('В код справа внесена типовая ошибка');
    }
  } else if (action === 'practice-close-help') {
    activeHelpPanel = null;
    renderPracticeBank();
  } else if (action === 'practice-copy-ref') {
    const task = practiceTasks.find(t => t.id === activeTaskId);
    if (task) copyTextSafely(getReferenceCodeForTask(task), 'Эталонный код скопирован');
  } else if (action === 'practice-apply-ref') {
    const task = practiceTasks.find(t => t.id === activeTaskId);
    const st = userTaskState[task.id];
    if (task && st) {
      st.code = task.starterCode;
      renderPracticeBank();
      showToast('Эталонный код вставлен в редактор');
    }
  } else if (action === 'practice-submit') {
    const task = practiceTasks.find(t => t.id === activeTaskId);
    const st = userTaskState[task.id];
    const dual = isDualAnswerTask(task);
    if (dual && (!st.answerA.trim() || !st.answerB.trim())) {
      showToast('Заполни оба поля: Ответ A и Ответ B');
      return;
    }
    const val = getCombinedAnswer(task, st);
    if (!val) {
      showToast('Сначала введи итоговый ответ');
      return;
    }
    const isCorrect = val === task.correctAnswer;
    st.status = isCorrect ? 'correct' : 'wrong';
    st.consecutiveErrors = isCorrect ? 0 : (st.consecutiveErrors || 0) + 1;

    if (examActive && ppeControlModNum) {
      finishExamSession();
      showToast(isCorrect ? 'Контроль ППЭ сдан!' : 'Контроль ППЭ завершён — разбор ловушки открыт');
      return;
    }

    // Pain Paywall trigger on 2nd consecutive error on unpurchased topic (v5.7 section 7.1)
    let triggeredPaywall = false;
    if (!examActive && !isCorrect && !hasTopicAccess(task.topic) && st.consecutiveErrors >= 2) {
      activeHelpPanel = 'paywall';
      triggeredPaywall = true;
    }

    renderPracticeBank({ animateVerdict: true, animateHelp: triggeredPaywall });
    if (triggeredPaywall) {
      const pwEl = document.getElementById('practice-paywall-panel');
      if (pwEl) {
        requestAnimationFrame(() => pwEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
      }
      showToast('2 ошибки подряд — показаны стартовые кадры разбора ловушки');
    } else if (!examActive) {
      if (isCorrect) {
        showToast('Верно! Задача решена.');
      } else {
        showToast('Неверный ответ — открыт разбор ловушки ФИПИ');
      }
    } else {
      showToast('Ответ сохранён в бланк экзамена');
    }
  } else if (action === 'practice-next') {
    const list = getFilteredPracticeTasks();
    const pool = list.length > 0 ? list : practiceTasks;
    const curIdx = Math.max(0, pool.findIndex(item => item.id === activeTaskId));
    const nextTask = pool[(curIdx + 1) % pool.length];
    selectPracticeTask(nextTask.id);
  } else if (action === 'py-run') {
    const task = practiceTasks.find(t => t.id === activeTaskId);
    const st = userTaskState[task.id];
    const runBtn = document.getElementById('py-run-btn');
    if (runBtn) {
      runBtn.disabled = true;
      runBtn.textContent = 'Выполняем...';
    }
    setTimeout(() => {
      if (runBtn) {
        runBtn.disabled = false;
        runBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg><span>Запустить код</span>`;
      }
      const res = executePythonPreview(st.code, task);
      st.output = res.out;
      st.outputOk = res.ok;
      const secs = (0.02 + Math.random() * 0.03).toFixed(2);
      st.execMs = res.ok ? `Выполнено за ${secs} сек` : 'Ошибка выполнения';
      renderPracticeBank();
    }, 150);
  } else if (action === 'py-insert') {
    const task = practiceTasks.find(t => t.id === activeTaskId);
    const st = userTaskState[activeTaskId];
    if (task && st && st.output && st.outputOk) {
      const cleanOut = st.output.trim().split('\n')[0].trim();
      if (isDualAnswerTask(task)) {
        const parts = cleanOut.split(/\s+/);
        st.answerA = parts[0] || '';
        st.answerB = parts[1] || '';
      } else {
        st.answer = cleanOut;
      }
      renderPracticeBank();
      showToast(`Вывод ${cleanOut} подставлен в ответ`);
    }
  } else if (action === 'py-reset') {
    const task = practiceTasks.find(t => t.id === activeTaskId);
    const st = userTaskState[task.id];
    st.code = task.starterCode;
    st.output = '';
    st.outputOk = true;
    st.execMs = '';
    renderPracticeBank();
    showToast('Исходный код восстановлен');
  }

  // KEGE Station actions
  else if (action === 'kege-pick') {
    const idx = Number(el.dataset.idx);
    if (!Number.isNaN(idx) && idx >= 0 && idx < kegeState.tasks.length) {
      kegeState.activeIdx = idx;
      renderKegeStation();
    }
  } else if (action === 'kege-prev') {
    if (kegeState.activeIdx > 0) {
      kegeState.activeIdx--;
      renderKegeStation();
    }
  } else if (action === 'kege-next') {
    if (kegeState.activeIdx < kegeState.tasks.length - 1) {
      kegeState.activeIdx++;
      renderKegeStation();
    }
  } else if (action === 'kege-save') {
    saveKegeCurrentAnswer(false);
  } else if (action === 'kege-finish') {
    finishKegeExam(false);
  } else if (action === 'kege-exit' || action === 'kege-back-origin') {
    exitKegeStation();
  } else if (action === 'kege-retry') {
    if (kegeState.mode === 'module' && kegeState.modNum) {
      startKegeModuleExam(kegeState.modNum, kegeState.returnTab);
    } else {
      startKegeFullMock(kegeState.returnTab);
    }
  } else if (action === 'kege-run') {
    runKegeCode();
  } else if (action === 'kege-reset') {
    resetKegeCode();
  } else if (action === 'kege-insert') {
    insertKegeOutputToBlank();
  } else if (action === 'kege-download-file') {
    const task = kegeState.tasks[kegeState.activeIdx];
    const fileMeta = task ? getTaskFileMeta(task) : null;
    if (task && fileMeta) {
      const content = buildSampleTxtContent(task);
      try {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileMeta.name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (err) { }
      showToast(`Файл ${fileMeta.name} загружен`);
    }
  } else if (action === 'kege-review-task') {
    const tid = el.dataset.id;
    const foundTask = practiceTasks.find(t => t.id === tid);
    stopKegeTimer();
    kegeState.active = false;
    examActive = false;
    if (foundTask) {
      practiceTopicFilter = foundTask.topic;
      practiceLevelFilter = 'all';
      practiceDeltaFilter = 'all';
      activeTopicKey = foundTask.topic;
      activeTaskId = foundTask.id;
      practiceCenterView = foundTask.topic === 't12' ? 'sim' : 'statement';
      activeHelpPanel = foundTask.topic === 't12' ? null : 'visual';
    }
    activateTab('practice');
  } else if (action === 'kege-next-mod') {
    const nextNum = el.dataset.mod || '01';
    stopKegeTimer();
    kegeState.active = false;
    selectedCabinetModNum = nextNum;
    selectedRouteNode = null;
    cabinetViewMode = 'route';
    activateTab('cabinet');
  }

  // Cheatsheets & Diff-Lab actions
  else if (action === 'cs-select-topic' || action === 'open-cs') {
    const nextId = el.dataset.id || 'cs1';
    const changed = csState.activeId !== nextId;
    csState.activeId = nextId;
    csState.copiedId = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderCheatsheets({ animateContent: changed });
  } else if (action === 'cs-set-mode') {
    const nextMode = el.dataset.mode === 'diff' ? 'diff' : 'base';
    const changed = csState.mode !== nextMode;
    csState.mode = nextMode;
    csState.copiedId = null;
    renderCheatsheets({ animateMode: changed });
  } else if (action === 'cs-select-diff') {
    const cs = getActiveCheatsheet();
    if (cs && el.dataset.diff) {
      csState.selectedDiffByCs[cs.id] = el.dataset.diff;
      renderCheatsheets();
    }
  } else if (action === 'cs-set-diff-layout') {
    csState.diffLayout = el.dataset.layout === 'split' ? 'split' : 'unified';
    renderCheatsheets();
  } else if (action === 'cs-set-variant') {
    const cs = getActiveCheatsheet();
    if (cs && el.dataset.variant) {
      csState.variantByCs[cs.id] = el.dataset.variant;
      csState.copiedId = null;
      renderCheatsheets();
    }
  } else if (action === 'cs-toggle-adapt') {
    csState.adaptOpen = !csState.adaptOpen;
    csState.animateAdapt = csState.adaptOpen;
    renderCheatsheets();
  } else if (action === 'close-cs') {
    csState.activeId = null;
    csState.copiedId = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderCheatsheets({ animateContent: true });
  } else if (action === 'toggle-cs-trap') {
    const key = el.dataset.key;
    if (csState.collapsedTraps.has(key)) csState.collapsedTraps.delete(key);
    else csState.collapsedTraps.add(key);
    renderCheatsheets();
  } else if (action === 'copy-cs-tpl') {
    const cs = CHEATSHEETS.find(c => c.id === el.dataset.id) || getActiveCheatsheet();
    const codeText = getActiveCsCodeText(cs);
    if (cs && codeText) {
      const variant = getActiveCsVariant(cs);
      const copyKey = `${cs.id}:${variant ? variant.key : 'def'}:${csState.mode}`;
      copyTextSafely(codeText, `Код ${cs.fileName} скопирован`);
      csState.copiedId = copyKey;
      updateCheatsheetCopyButton();
      if (csState.copyTimer) clearTimeout(csState.copyTimer);
      csState.copyTimer = setTimeout(() => {
        csState.copiedId = null;
        if (currentActiveTab === 'cheatsheet') updateCheatsheetCopyButton();
      }, 1800);
    }
  } else if (action === 'cs-download-pdf') {
    showToast('Открыт диалог сохранения шпаргалки в PDF');
    setTimeout(() => {
      try { window.print(); } catch (err) { }
    }, 120);
  } else if (action === 'cs-to-practice') {
    if (blitzState.active) closeBlitzMode();
    const targetId = el.dataset.task || 'task12';
    const foundTask = practiceTasks.find(t => t.id === targetId);
    if (foundTask) {
      practiceTopicFilter = foundTask.topic;
      practiceTrapFilter = 'all';
      activeTopicKey = foundTask.topic;
      activeTaskId = foundTask.id;
    }
    activeHelpPanel = null;
    activateTab('practice');
  } else if (action === 'cs-to-diff') {
    const csId = el.dataset.cs || 'cs1';
    csState.activeId = CHEATSHEETS.some(c => c.id === csId) ? csId : 'cs1';
    csState.mode = 'diff';
    activateTab('cheatsheet');
  }
});

// Interactive hover/focus spotlight from Algorithm Steps & «Что поменять» -> IDE code lines
document.addEventListener('mouseover', (e) => {
  const item = e.target.closest('[data-cs-hover-lines]');
  if (item) {
    setCsHoverLines(item.dataset.csHoverLines, item.dataset.csHoverTone);
  }
  const dsStep = e.target.closest('[data-ds-cs-lines]');
  if (dsStep) {
    setShowcaseCsHover(dsStep.dataset.dsCsLines, dsStep.dataset.dsCsTone);
  }
  const ls11Card = e.target.closest('[data-ls11-lines]');
  if (ls11Card) {
    setLessonStep11HoverLines(ls11Card.dataset.ls11Lines);
  }
  const l19HoverBtn = e.target.closest('[data-l19-hover]');
  if (l19HoverBtn && typeof setL19Step1Ghost === 'function') {
    setL19Step1Ghost(l19HoverBtn.dataset.l19Hover);
  }
  if (e.target.closest('[data-blitz-autopause]')) {
    pauseBlitzAutoNext();
  }
});

document.addEventListener('mouseout', (e) => {
  const item = e.target.closest('[data-cs-hover-lines]');
  if (item && (!e.relatedTarget || !item.contains(e.relatedTarget))) {
    setCsHoverLines('', '');
  }
  const dsStep = e.target.closest('[data-ds-cs-lines]');
  if (dsStep && (!e.relatedTarget || !dsStep.contains(e.relatedTarget))) {
    setShowcaseCsHover('', '');
  }
  const ls11Card = e.target.closest('[data-ls11-lines]');
  if (ls11Card && (!e.relatedTarget || !ls11Card.contains(e.relatedTarget))) {
    setLessonStep11HoverLines('');
  }
  const l19HoverBtn = e.target.closest('[data-l19-hover]');
  if (l19HoverBtn && (!e.relatedTarget || !l19HoverBtn.contains(e.relatedTarget)) && typeof setL19Step1Ghost === 'function') {
    setL19Step1Ghost(null);
  }
  const blitzBox = e.target.closest('[data-blitz-autopause]');
  if (blitzBox && (!e.relatedTarget || !blitzBox.contains(e.relatedTarget))) {
    resumeBlitzAutoNext();
  }
});

document.addEventListener('focusin', (e) => {
  const item = e.target.closest('[data-cs-hover-lines]');
  if (item) {
    setCsHoverLines(item.dataset.csHoverLines, item.dataset.csHoverTone);
  }
  const dsStep = e.target.closest('[data-ds-cs-lines]');
  if (dsStep) {
    setShowcaseCsHover(dsStep.dataset.dsCsLines, dsStep.dataset.dsCsTone);
  }
  const ls11Card = e.target.closest('[data-ls11-lines]');
  if (ls11Card) {
    setLessonStep11HoverLines(ls11Card.dataset.ls11Lines);
  }
  const l19HoverBtn = e.target.closest('[data-l19-hover]');
  if (l19HoverBtn && typeof setL19Step1Ghost === 'function') {
    setL19Step1Ghost(l19HoverBtn.dataset.l19Hover);
  }
});

document.addEventListener('focusout', (e) => {
  const item = e.target.closest('[data-cs-hover-lines]');
  if (item && (!e.relatedTarget || !item.contains(e.relatedTarget))) {
    setCsHoverLines('', '');
  }
  const dsStep = e.target.closest('[data-ds-cs-lines]');
  if (dsStep && (!e.relatedTarget || !dsStep.contains(e.relatedTarget))) {
    setShowcaseCsHover('', '');
  }
  const ls11Card = e.target.closest('[data-ls11-lines]');
  if (ls11Card && (!e.relatedTarget || !ls11Card.contains(e.relatedTarget))) {
    setLessonStep11HoverLines('');
  }
  const l19HoverBtn = e.target.closest('[data-l19-hover]');
  if (l19HoverBtn && (!e.relatedTarget || !l19HoverBtn.contains(e.relatedTarget)) && typeof setL19Step1Ghost === 'function') {
    setL19Step1Ghost(null);
  }
});

const pyTextareaEl = document.getElementById('py-code-input');
if (pyTextareaEl) {
  pyTextareaEl.addEventListener('scroll', () => {
    const pre = document.getElementById('py-code-highlight');
    const gutter = document.getElementById('py-line-numbers');
    if (pre) {
      pre.scrollTop = pyTextareaEl.scrollTop;
      pre.scrollLeft = 0;
    }
    if (gutter) {
      gutter.scrollTop = pyTextareaEl.scrollTop;
    }
  });
}

document.addEventListener('scroll', (e) => {
  if (e.target && e.target.id === 'kg-code-input') {
    const gutter = document.getElementById('kg-line-numbers');
    if (gutter) gutter.scrollTop = e.target.scrollTop;
  }
}, true);

document.addEventListener('keydown', (e) => {
  if (currentActiveTab === 'practice' && blitzState.active && !blitzState.finished) {
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    if (tag !== 'input' && tag !== 'textarea' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (!blitzState.answered && e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        const round = blitzRounds[blitzState.index];
        if (round && idx < round.options.length) {
          e.preventDefault();
          handleBlitzAnswer(idx, false);
          return;
        }
      } else if (blitzState.answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        advanceBlitzRound();
        return;
      }
    }
  }
  if (currentActiveTab === 'landing' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    const simSec = document.getElementById('simulators-anchor');
    if (tag !== 'input' && tag !== 'textarea' && simSec) {
      const rect = simSec.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.25;
      if (inView) {
        e.preventDefault();
        if (e.key === 'ArrowLeft') {
          stepTmBack();
        } else {
          markTmUserInteracted();
          stopTmAutoplay();
          if (!tmAnimating && tmIndex < tmFrames.length - 1) {
            runTmAnimatedStep();
          }
        }
        return;
      }
    }
  }
  if (e.key === 'Tab' && e.target && (e.target.id === 'py-code-input' || e.target.id === 'ls-step10-textarea' || e.target.id === 'ls19-ide-textarea' || e.target.id === 'kg-code-input')) {
    e.preventDefault();
    const ta = e.target;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    ta.value = ta.value.slice(0, start) + '    ' + ta.value.slice(end);
    ta.selectionStart = ta.selectionEnd = start + 4;
    if (ta.id === 'py-code-input') {
      userTaskState[activeTaskId].code = ta.value;
      syncPyEditorView();
    } else if (ta.id === 'ls19-ide-textarea') {
      l19L2S7Code = ta.value;
      syncLesson19IdeEditor();
    } else if (ta.id === 'kg-code-input') {
      const kTask = kegeState.tasks[kegeState.activeIdx];
      if (kTask && kegeState.entries[kTask.id]) {
        kegeState.entries[kTask.id].code = ta.value;
      }
      syncKegeLineNumbers();
    } else {
      l2Step7Code = ta.value;
      syncLessonStep10Editor();
    }
  } else if (e.key === 'Enter' && e.target && (e.target.id === 'l19-ans-19' || e.target.id === 'l19-ans-20' || e.target.id === 'l19-ans-21')) {
    e.preventDefault();
    const chkBtn = document.querySelector('[data-action="l19-l2-s7-check"]');
    if (chkBtn) chkBtn.click();
  } else if (e.key === 'Enter' && e.target && (e.target.id === 'kg-ans-single' || e.target.id === 'kg-ans-a' || e.target.id === 'kg-ans-b')) {
    e.preventDefault();
    saveKegeCurrentAnswer(false);
  } else if (e.key === 'Enter' && e.target && e.target.id === 'ls-l2-s2-input') {
    e.preventDefault();
    const chkBtn = document.querySelector('[data-action="ls-l2-s2-check"]');
    if (chkBtn) chkBtn.click();
  } else if (e.key === 'Enter' && e.target && e.target.id === 'delta-fillin-input') {
    e.preventDefault();
    const chkBtn = document.querySelector('[data-action="delta-check-fillin"]');
    if (chkBtn) chkBtn.click();
  } else if (e.key === 'Enter' && e.target && e.target.id === 'ls-step10-answer') {
    e.preventDefault();
    const chkBtn = document.querySelector('[data-action="ls-l2-s7-check"]');
    if (chkBtn) chkBtn.click();
  } else if (e.key === 'Enter' && e.target && (e.target.id === 'practice-answer-field' || e.target.id === 'practice-answer-a' || e.target.id === 'practice-answer-b')) {
    e.preventDefault();
    const submitBtn = document.querySelector('[data-action="practice-submit"]');
    if (submitBtn) submitBtn.click();
  } else if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.dataset && e.target.dataset.action === 'toggle-syllabus') {
    e.preventDefault();
    e.target.click();
  } else if (e.key === 'Escape') {
    closePracticeDrawer();
    closePyMemoDrawer();
  }
});

document.addEventListener('input', (e) => {
  const inpType = e.target.dataset.input;
  if (inpType === 'ls-step10-code') {
    l2Step7Code = e.target.value;
    syncLessonStep10Editor();
  } else if (inpType === 'l19-ide-code') {
    l19L2S7Code = e.target.value;
    syncLesson19IdeEditor();
  } else if (inpType === 'l19-ans-19') {
    l19L2S7Ans19 = e.target.value;
    l19L2S7Checked = null;
  } else if (inpType === 'l19-ans-20') {
    l19L2S7Ans20 = e.target.value;
    l19L2S7Checked = null;
  } else if (inpType === 'l19-ans-21') {
    l19L2S7Ans21 = e.target.value;
    l19L2S7Checked = null;
  } else if (inpType === 'ls-step10-answer') {
    l2Step7AnswerVal = e.target.value;
    l2Step7Checked = null;
  } else if (inpType === 'ls-l2-s2-rule') {
    l2Step2RuleVal = e.target.value;
    l2Step2RuleErr = '';
  } else if (inpType === 'practice-answer') {
    userTaskState[activeTaskId].answer = e.target.value;
  } else if (inpType === 'practice-answer-a') {
    userTaskState[activeTaskId].answerA = e.target.value;
  } else if (inpType === 'practice-answer-b') {
    userTaskState[activeTaskId].answerB = e.target.value;
  } else if (inpType === 'py-code') {
    userTaskState[activeTaskId].code = e.target.value;
    syncPyEditorView();
  } else if (inpType === 'receipt-email') {
    savedProgress.receiptEmail = e.target.value.trim();
    persistProgress();
  } else if (inpType === 'py-memo-search') {
    pyMemoState.search = e.target.value;
    renderPyMemoBody();
  } else if (inpType === 'tm-word') {
    const cleaned = e.target.value.replace(/[^027]/g, '').slice(0, 6);
    if (e.target.value !== cleaned) e.target.value = cleaned;
    if (cleaned.length > 0) {
      markTmUserInteracted();
      setTmInputWord(cleaned);
    }
  } else if (inpType === 'delta-fillin') {
    const did = e.target.dataset.delta || activeDeltaId;
    if (did) {
      deltaFillInValues[did] = e.target.value;
      deltaFillInStatus[did] = null;
    }
  } else if (inpType === 'kege-code') {
    const kTask = kegeState.tasks[kegeState.activeIdx];
    if (kTask && kegeState.entries[kTask.id]) {
      kegeState.entries[kTask.id].code = e.target.value;
    }
    syncKegeLineNumbers();
  } else if (inpType === 'kege-ans-single' || inpType === 'kege-ans-a' || inpType === 'kege-ans-b') {
    const kTask = kegeState.tasks[kegeState.activeIdx];
    const kEntry = kTask ? kegeState.entries[kTask.id] : null;
    if (kEntry) {
      if (inpType === 'kege-ans-single') kEntry.draftSingle = e.target.value;
      else if (inpType === 'kege-ans-a') kEntry.draftA = e.target.value;
      else kEntry.draftB = e.target.value;
      const saveBtn = document.querySelector('[data-action="kege-save"]');
      if (saveBtn) {
        const curDraft = getKegeDraftCombined(kTask, kEntry);
        const synced = Boolean(kEntry.savedAnswer) && kEntry.savedAnswer === curDraft;
        saveBtn.classList.toggle('is-saved', synced);
        saveBtn.textContent = synced ? '✓ Сохранено' : 'Сохранить ответ';
      }
    }
  } else if (inpType === 'cs-search') {
    csState.search = e.target.value;
    updateCheatsheetCatalogGrid();
  }
});

document.addEventListener('change', (e) => {
  if (e.target && e.target.dataset && e.target.dataset.change === 'pr-filter-delta') {
    practiceDeltaFilter = e.target.value || 'all';
    const filtered = getFilteredPracticeTasks();
    if (filtered.length > 0 && !filtered.some(t => t.id === activeTaskId)) {
      activeTaskId = filtered[0].id;
      activeTopicKey = filtered[0].topic;
      activeHelpPanel = null;
    }
    renderPracticeBank();
  }
});


// ---------------------------------------------------------------------
// NATIVE DRAG-AND-DROP FOR LESSON CODE BUILDERS (M01 L2 S4 & M02 L2 S3)
// ---------------------------------------------------------------------
document.addEventListener('dragstart', (e) => {
  const b19 = e.target.closest('[data-l19-item]');
  if (b19 && currentLessonModNum === '02' && currentLessonKey === 'l2' && currentLessonStep === 3) {
    l19L2S3DragItemId = b19.dataset.l19Item || null;
    l19L2S3DragFromSlot = b19.dataset.l19From === 'tray' ? null : Number(b19.dataset.l19From);
    b19.classList.add('is-dragging');
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', l19L2S3DragItemId || ''); } catch (err) { }
    }
    return;
  }
  const block = e.target.closest('[data-dnd-item]');
  if (!block || currentLessonModNum !== '01' || currentLessonKey !== 'l2' || currentLessonStep !== 4) return;
  l2Step4DragItemId = block.dataset.dndItem || null;
  l2Step4DragFromSlot = block.dataset.dndFrom === 'tray' ? null : Number(block.dataset.dndFrom);
  block.classList.add('is-dragging');
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', l2Step4DragItemId || '');
    } catch (err) { }
  }
});

document.addEventListener('dragover', (e) => {
  if (l19L2S3DragItemId && currentLessonModNum === '02' && currentLessonKey === 'l2' && currentLessonStep === 3) {
    const s19 = e.target.closest('[data-l19-slot]');
    const t19 = e.target.closest('[data-l19-tray]');
    if (s19 || t19) {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      document.querySelectorAll('.ls-dnd-slot.is-drag-over, .ls-dnd-tray.is-drag-over').forEach(el => {
        if (el !== s19 && el !== t19) el.classList.remove('is-drag-over');
      });
      if (s19) s19.classList.add('is-drag-over');
      else if (t19) t19.classList.add('is-drag-over');
    }
    return;
  }
  if (!l2Step4DragItemId || currentLessonKey !== 'l2' || currentLessonStep !== 4) return;
  const slot = e.target.closest('[data-dnd-slot]');
  const tray = e.target.closest('[data-dnd-tray]');
  if (slot || tray) {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    document.querySelectorAll('.ls-dnd-slot.is-drag-over, .ls-dnd-tray.is-drag-over').forEach(el => {
      if (el !== slot && el !== tray) el.classList.remove('is-drag-over');
    });
    if (slot) slot.classList.add('is-drag-over');
    else if (tray) tray.classList.add('is-drag-over');
  }
});

document.addEventListener('dragleave', (e) => {
  const slot = e.target.closest('[data-dnd-slot], [data-l19-slot]');
  const tray = e.target.closest('[data-dnd-tray], [data-l19-tray]');
  if (slot && (!e.relatedTarget || !slot.contains(e.relatedTarget))) {
    slot.classList.remove('is-drag-over');
  }
  if (tray && (!e.relatedTarget || !tray.contains(e.relatedTarget))) {
    tray.classList.remove('is-drag-over');
  }
});

document.addEventListener('drop', (e) => {
  if (l19L2S3DragItemId && currentLessonModNum === '02' && currentLessonKey === 'l2' && currentLessonStep === 3) {
    const s19 = e.target.closest('[data-l19-slot]');
    const t19 = e.target.closest('[data-l19-tray]');
    if (!s19 && !t19) return;
    e.preventDefault();
    const itemId = l19L2S3DragItemId;
    const fromSlot = l19L2S3DragFromSlot;
    l19L2S3DragItemId = null;
    l19L2S3DragFromSlot = null;
    if (s19) {
      const targetIdx = Number(s19.dataset.l19Slot);
      if (targetIdx >= 0 && targetIdx < l19L2S3Slots.length) {
        const displaced = l19L2S3Slots[targetIdx];
        if (fromSlot !== null && !Number.isNaN(fromSlot)) {
          l19L2S3Slots[targetIdx] = itemId;
          l19L2S3Slots[fromSlot] = displaced === itemId ? null : displaced;
        } else {
          l19L2S3Slots[targetIdx] = itemId;
        }
        l19L2S3Err = '';
        l19L2S3Solved = false;
        renderLessonPlayer();
      }
    } else if (t19 && fromSlot !== null && !Number.isNaN(fromSlot)) {
      l19L2S3Slots[fromSlot] = null;
      l19L2S3Err = '';
      l19L2S3Solved = false;
      renderLessonPlayer();
    }
    return;
  }
  if (!l2Step4DragItemId || currentLessonKey !== 'l2' || currentLessonStep !== 4) return;
  const slot = e.target.closest('[data-dnd-slot]');
  const tray = e.target.closest('[data-dnd-tray]');
  if (!slot && !tray) return;
  e.preventDefault();

  const itemId = l2Step4DragItemId;
  const fromSlot = l2Step4DragFromSlot;
  l2Step4DragItemId = null;
  l2Step4DragFromSlot = null;

  if (slot) {
    const targetIdx = Number(slot.dataset.dndSlot);
    if (targetIdx >= 0 && targetIdx < l2Step4Slots.length) {
      const displaced = l2Step4Slots[targetIdx];
      if (fromSlot !== null && !Number.isNaN(fromSlot)) {
        l2Step4Slots[targetIdx] = itemId;
        l2Step4Slots[fromSlot] = displaced === itemId ? null : displaced;
      } else {
        l2Step4Slots[targetIdx] = itemId;
      }
      l2Step4Err = '';
      l2Step4Solved = false;
      renderLessonPlayer();
    }
  } else if (tray && fromSlot !== null && !Number.isNaN(fromSlot)) {
    l2Step4Slots[fromSlot] = null;
    l2Step4Err = '';
    l2Step4Solved = false;
    renderLessonPlayer();
  }
});

document.addEventListener('dragend', () => {
  l2Step4DragItemId = null;
  l2Step4DragFromSlot = null;
  l19L2S3DragItemId = null;
  l19L2S3DragFromSlot = null;
  document.querySelectorAll('.is-dragging, .is-drag-over').forEach(el => {
    el.classList.remove('is-dragging', 'is-drag-over');
  });
});
