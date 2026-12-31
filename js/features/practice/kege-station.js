'use strict';

// =====================================================================
// СТАНЦИЯ КЕГЭ — ИЗОЛИРОВАННЫЙ ЭКЗАМЕН ППЭ (ЗАЧЁТ МОДУЛЯ + ПРОБНИК 5 ТЕМ)
// =====================================================================

const KEGE_MODULE_SECONDS = {
  '01': 900,  // №12 — 15 мин (2 задачи: эталон + вариация)
  '02': 1200, // №19–21 — 20 мин
  '03': 1200, // №24 — 20 мин
  '04': 1800, // №26 — 30 мин
  '05': 1800  // №27 — 30 мин
};

const kegeState = {
  active: false,
  mode: 'module', // 'module' | 'mock'
  modNum: null,
  returnTab: 'cabinet',
  returnCabinetView: 'route',
  kimCode: '2027-01',
  tasks: [],
  taskRoles: [], // ['Эталон', 'Вариация'] for module exam
  activeIdx: 0,
  totalSeconds: 900,
  secondsLeft: 900,
  timerHandle: null,
  finished: false,
  entries: {},
  results: null
};

function formatKegeClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function stopKegeTimer() {
  if (kegeState.timerHandle) {
    clearInterval(kegeState.timerHandle);
    kegeState.timerHandle = null;
  }
}

function getKegeStarterCode(task) {
  const fileMeta = typeof getTaskFileMeta === 'function' ? getTaskFileMeta(task) : null;
  if (task.topic === 't12') {
    return `# Задание №12 · Станция КЕГЭ (режим ППЭ без подсветки)\n# Реши аналитически по таблице или напиши проверку на Python\n\n`;
  }
  if (task.topic === 't19') {
    return `# Задание №19–21 · Станция КЕГЭ\n# Напиши рекурсивную проверку позиций или перебор\n\n`;
  }
  if (fileMeta) {
    return `# Задание ${task.filter} · файл ${fileMeta.name}\n# f = open('${fileMeta.name}')\n\n`;
  }
  return `# Задание ${task.filter} · Станция КЕГЭ\n\n`;
}

function initKegeEntries(tasks) {
  const map = {};
  tasks.forEach(t => {
    map[t.id] = {
      draftSingle: '',
      draftA: '',
      draftB: '',
      savedAnswer: '',
      code: getKegeStarterCode(t),
      output: '',
      outputOk: true,
      execMs: ''
    };
  });
  return map;
}

function startKegeTimer() {
  stopKegeTimer();
  kegeState.timerHandle = setInterval(() => {
    if (!kegeState.active || kegeState.finished) {
      stopKegeTimer();
      return;
    }
    if (kegeState.secondsLeft > 0) {
      kegeState.secondsLeft--;
      const timerEl = document.getElementById('kg-timer-val');
      const boxEl = document.getElementById('kg-timer-box');
      if (timerEl) timerEl.textContent = formatKegeClock(kegeState.secondsLeft);
      if (boxEl) boxEl.classList.toggle('is-urgent', kegeState.secondsLeft <= 120);
    } else {
      finishKegeExam(true);
    }
  }, 1000);
}

function pickRandomFromPool(pool, fallbackId) {
  const valid = (pool || []).filter(tid => practiceTasks.some(t => t.id === tid));
  if (valid.length > 0) {
    const id = valid[Math.floor(Math.random() * valid.length)];
    return practiceTasks.find(t => t.id === id);
  }
  return practiceTasks.find(t => t.id === fallbackId) || practiceTasks[0];
}

function pickModuleExamPair(mod) {
  const topicTasks = practiceTasks.filter(t => t.topic === mod.topic);
  const basePool = topicTasks.filter(t => t.level === 'base');
  const varPool = topicTasks.filter(t => t.level === 'variation');

  const task1 = basePool.length > 0
    ? basePool[Math.floor(Math.random() * basePool.length)]
    : (topicTasks[0] || practiceTasks[0]);

  const varCandidates = varPool.filter(t => t.id !== task1.id);
  const fallbackCandidates = topicTasks.filter(t => t.id !== task1.id);
  const task2 = varCandidates.length > 0
    ? varCandidates[Math.floor(Math.random() * varCandidates.length)]
    : (fallbackCandidates.length > 0 ? fallbackCandidates[Math.floor(Math.random() * fallbackCandidates.length)] : task1);

  return [task1, task2];
}

function startKegeModuleExam(modNum, returnTab) {
  const mod = getModuleByNum(modNum || selectedCabinetModNum || '01') || cabinetModules[0];
  if (typeof blitzState !== 'undefined' && blitzState.active && typeof closeBlitzMode === 'function') {
    closeBlitzMode();
  }
  const pickedPair = pickModuleExamPair(mod);
  const secs = KEGE_MODULE_SECONDS[mod.num] || 1200;

  kegeState.active = true;
  kegeState.mode = 'module';
  kegeState.modNum = mod.num;
  kegeState.returnTab = returnTab || 'cabinet';
  kegeState.returnCabinetView = 'route';
  kegeState.kimCode = `2027-${mod.num}${String(Math.floor(10 + Math.random() * 89))}`;
  kegeState.tasks = pickedPair;
  kegeState.taskRoles = ['Эталон', 'Вариация'];
  kegeState.activeIdx = 0;
  kegeState.totalSeconds = secs;
  kegeState.secondsLeft = secs;
  kegeState.finished = false;
  kegeState.results = null;
  kegeState.entries = initKegeEntries(kegeState.tasks);

  activateTab('kege');
  renderKegeStation();
  startKegeTimer();
  showToast(`Станция КЕГЭ · Зачёт по теме ${mod.task} (2 задачи: эталон + вариация)`);
}

function startKegeFullMock(returnTab) {
  if (typeof blitzState !== 'undefined' && blitzState.active && typeof closeBlitzMode === 'function') {
    closeBlitzMode();
  }
  const pickedTasks = cabinetModules.map(mod => pickRandomFromPool(mod.ppeTaskIds, mod.taskId));
  const secs = 2400; // 40 минут на 5 сложных задач

  kegeState.active = true;
  kegeState.mode = 'mock';
  kegeState.modNum = null;
  kegeState.returnTab = returnTab || (currentActiveTab === 'practice' ? 'practice' : 'cabinet');
  kegeState.returnCabinetView = 'map';
  kegeState.kimCode = `2027-П${String(Math.floor(10 + Math.random() * 89))}`;
  kegeState.tasks = pickedTasks;
  kegeState.taskRoles = [];
  kegeState.activeIdx = 0;
  kegeState.totalSeconds = secs;
  kegeState.secondsLeft = secs;
  kegeState.finished = false;
  kegeState.results = null;
  kegeState.entries = initKegeEntries(kegeState.tasks);

  activateTab('kege');
  renderKegeStation();
  startKegeTimer();
  showToast('Станция КЕГЭ · Пробник из 5 сложных задач (40:00)');
}

function getKegeDraftCombined(task, entry) {
  if (!entry) return '';
  if (isDualAnswerTask(task)) {
    const a = (entry.draftA || '').trim();
    const b = (entry.draftB || '').trim();
    return [a, b].filter(Boolean).join(' ');
  }
  return (entry.draftSingle || '').trim();
}

function syncKegeLineNumbers() {
  const ta = document.getElementById('kg-code-input');
  const gutter = document.getElementById('kg-line-numbers');
  if (!ta || !gutter) return;
  const lineCount = Math.max(1, (ta.value || '').split('\n').length);
  const nums = [];
  for (let i = 1; i <= lineCount; i++) nums.push(i);
  gutter.textContent = nums.join('\n');
  gutter.scrollTop = ta.scrollTop;
}

function saveKegeCurrentAnswer(silent) {
  const task = kegeState.tasks[kegeState.activeIdx];
  if (!task) return false;
  const entry = kegeState.entries[task.id];
  if (!entry) return false;

  const combined = getKegeDraftCombined(task, entry);
  if (!combined) {
    if (!silent) showToast('Введи ответ перед сохранением в бланк');
    return false;
  }
  if (isDualAnswerTask(task) && (!(entry.draftA || '').trim() || !(entry.draftB || '').trim())) {
    if (!silent) showToast('Заполни оба поля ответа: A и B');
    return false;
  }

  entry.savedAnswer = combined;
  if (!silent) {
    renderKegeStation();
    showToast(`Ответ «${combined}» записан в бланк`);
  }
  return true;
}

function runKegeCode() {
  const task = kegeState.tasks[kegeState.activeIdx];
  if (!task) return;
  const entry = kegeState.entries[task.id];
  const ta = document.getElementById('kg-code-input');
  if (ta) entry.code = ta.value;

  const res = executePythonPreview(entry.code, task);
  entry.output = res.out;
  entry.outputOk = res.ok;
  entry.execMs = res.ok ? `Выполнено за 0.0${Math.floor(2 + Math.random() * 4)} сек` : 'Ошибка выполнения';

  const outEl = document.getElementById('kg-console-out');
  const timeEl = document.getElementById('kg-exec-time');
  const insBtn = document.getElementById('kg-insert-btn');
  if (outEl) {
    outEl.style.color = res.ok ? '#34D399' : '#FB7185';
    outEl.textContent = res.out;
  }
  if (timeEl) timeEl.textContent = entry.execMs;
  if (insBtn) insBtn.classList.toggle('hidden', !res.ok);
}

function resetKegeCode() {
  const task = kegeState.tasks[kegeState.activeIdx];
  if (!task) return;
  const entry = kegeState.entries[task.id];
  entry.code = getKegeStarterCode(task);
  entry.output = '';
  entry.outputOk = true;
  entry.execMs = '';
  renderKegeStation();
}

function insertKegeOutputToBlank() {
  const task = kegeState.tasks[kegeState.activeIdx];
  if (!task) return;
  const entry = kegeState.entries[task.id];
  if (!entry || !entry.outputOk || !entry.output) return;
  const firstLine = String(entry.output).trim().split(/\r?\n/)[0].trim();
  if (!firstLine) return;

  if (isDualAnswerTask(task)) {
    const parts = firstLine.split(/\s+/);
    entry.draftA = parts[0] || '';
    entry.draftB = parts[1] || '';
  } else {
    entry.draftSingle = firstLine;
  }
  renderKegeStation();
  showToast('Вывод перенесён в поле ответа — нажми «Сохранить ответ»');
}

function normalizeKegeAns(val) {
  return String(val || '').trim().replace(/\s+/g, ' ');
}

function finishKegeExam(byTimeout) {
  if (kegeState.finished) return;
  // Auto-save any non-empty unsubmitted draft on the active task so student doesn't lose typed answer
  kegeState.tasks.forEach(t => {
    const en = kegeState.entries[t.id];
    if (en && !en.savedAnswer) {
      const draft = getKegeDraftCombined(t, en);
      if (draft) en.savedAnswer = draft;
    }
  });

  stopKegeTimer();
  kegeState.finished = true;

  const spentSec = Math.max(1, kegeState.totalSeconds - kegeState.secondsLeft);
  let earnedPts = 0;
  let maxPts = 0;
  let solvedCount = 0;
  let passedAnyModule = false;

  const isModule = kegeState.mode === 'module';
  const rows = kegeState.tasks.map((t, idx) => {
    const en = kegeState.entries[t.id] || {};
    const pts = getTaskPoints(t.topic);
    maxPts += pts;
    const given = normalizeKegeAns(en.savedAnswer);
    const expected = normalizeKegeAns(t.correctAnswer);
    const isOk = Boolean(given) && given === expected;
    if (isOk) {
      earnedPts += pts;
      solvedCount++;
      if (!isModule) {
        const mod = getModuleByTopic(t.topic);
        if (mod && isModuleUnlocked(mod.num)) {
          markModulePpePassed(mod.num);
          passedAnyModule = true;
        }
      }
      if (userTaskState[t.id]) {
        userTaskState[t.id].status = 'correct';
        userTaskState[t.id].answer = given;
      }
    }
    return {
      task: t,
      role: kegeState.taskRoles[idx] || '',
      pts,
      given,
      expected,
      isOk
    };
  });

  // Module exam requires 2/2 (both Base and Variation) to earn the module point
  const modulePassed = isModule && solvedCount === kegeState.tasks.length && kegeState.tasks.length > 0;
  if (modulePassed && kegeState.modNum && isModuleUnlocked(kegeState.modNum)) {
    markModulePpePassed(kegeState.modNum);
    passedAnyModule = true;
  }

  if (passedAnyModule) {
    renderHeaderState();
  }

  kegeState.results = {
    byTimeout: Boolean(byTimeout),
    spentSec,
    earnedPts,
    maxPts,
    solvedCount,
    totalCount: kegeState.tasks.length,
    modulePassed,
    rows
  };

  renderKegeStation();
}

function exitKegeStation(targetTab, targetCabinetView) {
  stopKegeTimer();
  kegeState.active = false;
  const tab = targetTab || kegeState.returnTab || 'cabinet';
  if (tab === 'cabinet') {
    cabinetViewMode = targetCabinetView || kegeState.returnCabinetView || 'map';
    if (kegeState.modNum && cabinetViewMode === 'route') {
      selectedCabinetModNum = kegeState.modNum;
    }
  }
  activateTab(tab);
}

function renderKegeRulesTableHtml(task) {
  if (task.topic !== 't12' || typeof ensurePracticeTmSim !== 'function') return '';
  const spec = ensurePracticeTmSim(task.id);
  if (!spec || !spec.rules || !spec.rules.length) return '';
  return `
    <div class="pr-tm-rules-box">
      <div class="pr-tm-rules-head">
        <span>Таблица программы автомата</span>
        <span class="mono">${spec.rules.length} правил</span>
      </div>
      <table class="pr-tm-table mono">
        <thead>
          <tr>
            <th>Если (режим, симв.)</th>
            <th>Пишем</th>
            <th>Сдвиг</th>
            <th>Режим</th>
          </tr>
        </thead>
        <tbody>
          ${spec.rules.map(r => {
            const rRead = r.readLabel || r.read;
            const rWrite = r.writeLabel || r.write;
            const rMove = r.move === 'L' ? 'L ←' : (r.move === 'R' ? 'R →' : 'S (стоп)');
            return `
              <tr>
                <td>${esc(r.state)}, ${esc(rRead)}</td>
                <td>${esc(rWrite)}</td>
                <td>${rMove}</td>
                <td>${esc(r.next)}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderKegeProtocolHtml() {
  const res = kegeState.results;
  const isModule = kegeState.mode === 'module';
  const mod = isModule ? getModuleByNum(kegeState.modNum) : null;
  const passedModule = Boolean(isModule && res.modulePassed);
  const bannerCls = isModule ? (passedModule ? 'is-pass' : 'is-fail') : 'is-mock';
  const failedRows = res.rows.filter(r => !r.isOk);

  let titleText = '';
  let subText = '';
  if (isModule && mod) {
    if (passedModule) {
      titleText = `Зачёт по теме ${mod.task} сдан (${res.solvedCount} из ${res.totalCount})`;
      subText = isModuleEarned(mod)
        ? `Обе задачи (эталон и вариация) решены верно — ${formatPointsLabel(mod.pts)} зачислены в общий результат. Время: ${formatKegeClock(res.spentSec)}.`
        : `Обе задачи решены верно за ${formatKegeClock(res.spentSec)}. Зачёт баллов в общий трекер доступен в платном модуле или Pro.`;
    } else if (res.solvedCount === 1 && res.rows.length === 2) {
      const baseOk = res.rows[0].isOk;
      titleText = res.byTimeout
        ? `Время истекло · Решена 1 из 2 задач`
        : `Зачёт по теме ${mod.task} не сдан (1 из 2)`;
      subText = baseOk
        ? `Эталон решён верно, но ошибка в вариации — разбери её ниже и пересдай зачёт (для зачёта нужно 2 из 2). Время: ${formatKegeClock(res.spentSec)}.`
        : `Вариация решена верно, но ошибка в эталоне — проверь базовый шаг и пересдай зачёт (нужно 2 из 2). Время: ${formatKegeClock(res.spentSec)}.`;
    } else {
      titleText = res.byTimeout ? `Время истекло · Зачёт по ${mod.task} не сдан` : `Зачёт по теме ${mod.task} не сдан (0 из ${res.totalCount})`;
      subText = `Для зачёта темы нужно верно решить обе задачи (эталон и вариацию). Затрачено времени: ${formatKegeClock(res.spentSec)}.`;
    }
  } else {
    titleText = res.byTimeout ? 'Время экзамена истекло · Протокол КЕГЭ' : 'Пробник ППЭ завершён · Протокол КЕГЭ';
    subText = `Верно решено ${res.solvedCount} из ${res.totalCount} заданий. Затрачено времени: ${formatKegeClock(res.spentSec)} из ${formatKegeClock(kegeState.totalSeconds)}.`;
  }

  const nextMod = mod ? cabinetModules[cabinetModules.findIndex(m => m.num === mod.num) + 1] : null;
  const scoreBig = isModule ? `${res.solvedCount} / ${res.totalCount}` : `${res.earnedPts} / ${res.maxPts}`;
  const scoreCaption = isModule ? 'задач для зачёта' : 'первичных баллов';

  return `
    <div class="kg-protocol-wrap">
      <div class="kg-protocol-card fade-in">
        <div class="kg-proto-banner ${bannerCls}">
          <div>
            <div class="kg-proto-kicker">Протокол проверки · КИМ №${esc(kegeState.kimCode)}</div>
            <h1 class="kg-proto-title">${esc(titleText)}</h1>
            <div class="kg-proto-sub">${esc(subText)}</div>
          </div>
          <div class="kg-proto-score">
            <span class="kg-proto-score-num">${scoreBig}</span>
            <span class="kg-proto-score-lbl">${scoreCaption}</span>
          </div>
        </div>

        <div class="kg-proto-body">
          <div class="kg-proto-table-wrap">
            <table class="kg-proto-table">
              <thead>
                <tr>
                  <th>Задание</th>
                  <th>${isModule ? 'Уровень' : 'Балл'}</th>
                  <th>Ответ в бланке</th>
                  <th>Верный ответ</th>
                  <th>Статус</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${res.rows.map((r, idx) => `
                  <tr>
                    <td><strong>${isModule ? `${idx + 1}. ` : ''}${esc(r.task.filter)}</strong> · ${esc(r.task.shortTitle)}</td>
                    <td class="mono">${isModule ? esc(r.role || 'ФИПИ') : `${r.isOk ? r.pts : 0} / ${r.pts}`}</td>
                    <td class="mono">${r.given ? esc(r.given) : '—'}</td>
                    <td class="mono"><strong>${esc(r.expected)}</strong></td>
                    <td>
                      <span class="kg-proto-res ${r.isOk ? 'is-ok' : 'is-bad'}">${r.isOk ? '✓ Верно' : '✕ Ошибка'}</span>
                    </td>
                    <td>
                      <button type="button" class="kg-proto-review-btn" data-action="kege-review-task" data-id="${r.task.id}">
                        Разобрать →
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          ${isModule && failedRows.length > 0 ? failedRows.map(fr => `
            <div class="kg-proto-trap">
              <div class="kg-proto-trap-title">Ловушка ФИПИ (${esc(fr.role || fr.task.filter)}) · ${esc(fr.task.trapTitle)}</div>
              <div class="kg-proto-trap-text">${fr.task.trapHint}</div>
            </div>
          `).join('') : ''}

          <div class="kg-proto-actions">
            <button type="button" class="ws-key ws-key-outline" data-action="kege-back-origin">
              ${isModule ? '← Вернуться в маршрут модуля' : '← На Карту обучения'}
            </button>
            <div class="kg-proto-actions-right">
              ${isModule ? `
                <button type="button" class="ws-key ws-key-outline" data-action="kege-retry">
                  Пройти зачёт заново
                </button>
                ${passedModule && nextMod ? `
                  <button type="button" class="ws-key ws-key-primary" data-action="kege-next-mod" data-mod="${nextMod.num}">
                    К теме ${esc(nextMod.task)} →
                  </button>
                ` : ''}
              ` : `
                <button type="button" class="ws-key ws-key-primary" data-action="kege-retry">
                  Новый вариант пробника →
                </button>
              `}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderKegeStation() {
  const root = document.getElementById('kege-root');
  if (!root || !kegeState.tasks.length) return;

  const isModule = kegeState.mode === 'module';
  const mod = isModule ? getModuleByNum(kegeState.modNum) : null;
  const sessionTitle = isModule && mod
    ? `Зачёт по теме ${mod.task} · ${mod.title}`
    : 'Пробник ППЭ · 5 сложных задач (№12, №19–21, №24, №26, №27)';

  const savedCount = kegeState.tasks.filter(t => Boolean(kegeState.entries[t.id] && kegeState.entries[t.id].savedAnswer)).length;
  const shieldSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
  const clockSvg = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;

  if (kegeState.finished && kegeState.results) {
    root.innerHTML = `
      <div class="kg-shell">
        <header class="kg-topbar">
          <div class="kg-top-left">
            <span class="kg-station-badge">${shieldSvg}<span>Станция КЕГЭ</span></span>
            <span class="kg-kim-code">КИМ №${esc(kegeState.kimCode)}</span>
            <span class="kg-top-sep" aria-hidden="true"></span>
            <span class="kg-session-title">${esc(sessionTitle)}</span>
          </div>
          <div class="kg-top-right">
            <button type="button" class="kg-exit-btn" data-action="kege-back-origin">Закрыть станцию</button>
          </div>
        </header>
        ${renderKegeProtocolHtml()}
      </div>
    `;
    return;
  }

  const task = kegeState.tasks[kegeState.activeIdx] || kegeState.tasks[0];
  const entry = kegeState.entries[task.id];
  const topicMeta = PRACTICE_TOPIC_META[task.topic] || PRACTICE_TOPIC_META.t12;
  const pts = getTaskPoints(task.topic);
  const ptsBadge = getTaskPointsBadge(task.topic);
  const fileMeta = getTaskFileMeta(task);
  const dual = isDualAnswerTask(task);
  const currentDraft = getKegeDraftCombined(task, entry);
  const isAlreadySaved = Boolean(entry.savedAnswer) && entry.savedAnswer === currentDraft;
  const formatText = dual
    ? 'Запишите в ответе два целых числа: в поле «Ответ A» и в поле «Ответ B».'
    : 'Запишите в ответе одно целое число без пробелов и посторонних символов.';

  root.innerHTML = `
    <div class="kg-shell">
      <header class="kg-topbar">
        <div class="kg-top-left">
          <span class="kg-station-badge">${shieldSvg}<span>Станция КЕГЭ</span></span>
          <span class="kg-kim-code">КИМ №${esc(kegeState.kimCode)}</span>
          <span class="kg-top-sep" aria-hidden="true"></span>
          <span class="kg-session-title">${esc(sessionTitle)}</span>
        </div>

        <div class="kg-top-right">
          <span class="kg-saved-pill">В бланке: <strong>${savedCount} / ${kegeState.tasks.length}</strong></span>
          <span id="kg-timer-box" class="kg-timer ${kegeState.secondsLeft <= 120 ? 'is-urgent' : ''}">
            ${clockSvg}
            <span id="kg-timer-val">${formatKegeClock(kegeState.secondsLeft)}</span>
          </span>
          <button type="button" class="kg-finish-btn" data-action="kege-finish">
            ${isModule ? 'Завершить зачёт' : 'Завершить экзамен'}
          </button>
          <button type="button" class="kg-exit-btn" data-action="kege-exit" title="Выйти без сохранения результата">Выйти</button>
        </div>
      </header>

      <div class="kg-workspace">
        <!-- 1. AUTHENTIC KEGE VERTICAL TASK NUMBER STRIP -->
        <aside class="kg-rail" aria-label="Задания варианта">
          <div class="kg-rail-top">
            <span class="kg-rail-cap">Задания</span>
            <div class="kg-num-list" role="tablist">
              ${kegeState.tasks.map((t, idx) => {
                const en = kegeState.entries[t.id];
                const saved = Boolean(en && en.savedAnswer);
                const active = idx === kegeState.activeIdx;
                const shortNum = isModule ? String(idx + 1) : t.filter.replace('№', '');
                const subLbl = isModule ? (kegeState.taskRoles[idx] || t.filter) : `+${getTaskPoints(t.topic)}`;
                return `
                  <button type="button" class="kg-num-btn ${active ? 'is-active' : ''} ${saved ? 'is-saved' : ''}" role="tab" aria-selected="${active ? 'true' : 'false'}" data-action="kege-pick" data-idx="${idx}" title="Задание ${isModule ? `${idx + 1} (${subLbl})` : esc(t.filter)}">
                    ${saved ? `<span class="kg-num-check" aria-hidden="true">✓</span>` : ''}
                    <span class="kg-num-main">${esc(shortNum)}</span>
                    <span class="kg-num-pts">${esc(subLbl)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="kg-rail-foot">
            <span>Бланк</span>
            <span class="mono">${savedCount}/${kegeState.tasks.length}</span>
          </div>
        </aside>

        <!-- 2. CENTER KIM SHEET + PINNED KEGE ANSWER BLANK -->
        <section class="kg-center" aria-label="Текст задания КИМ и бланк ответов">
          <div class="kg-stmt-scroll">
            <div class="kg-stmt-head">
              <div class="kg-stmt-head-left">
                <div class="kg-stmt-kicker">
                  <h1 class="kg-stmt-num">${isModule ? `Задача ${kegeState.activeIdx + 1} из ${kegeState.tasks.length} · ${esc(task.filter)}` : `Задание ${esc(task.filter)}`}</h1>
                  ${isModule && kegeState.taskRoles[kegeState.activeIdx]
                    ? `<span class="pr-level-tag ${kegeState.activeIdx === 0 ? 'is-base' : 'is-variation'}">${esc(kegeState.taskRoles[kegeState.activeIdx])}</span>`
                    : renderPointsWeightHtml(pts, { label: ptsBadge.label })}
                </div>
                <div class="kg-stmt-meta">КИМ ФИПИ 2027 · без подсказок и шпаргалок</div>
              </div>

              ${kegeState.tasks.length > 1 ? `
                <div class="kg-stmt-nav">
                  <button type="button" class="kg-nav-btn" data-action="kege-prev" ${kegeState.activeIdx <= 0 ? 'disabled' : ''}>← Назад</button>
                  <button type="button" class="kg-nav-btn" data-action="kege-next" ${kegeState.activeIdx >= kegeState.tasks.length - 1 ? 'disabled' : ''}>Далее →</button>
                </div>
              ` : ''}
            </div>

            <div class="kg-stmt-text">${task.statement}</div>

            ${renderKegeRulesTableHtml(task)}

            ${fileMeta ? `
              <div class="pr-files-stack">
                <button type="button" class="pr-file-card" data-action="kege-download-file">
                  <span class="pr-file-left">
                    <span class="pr-file-ico" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    </span>
                    <span class="pr-file-info">
                      <span class="pr-file-name">${esc(fileMeta.name)} · ${fileMeta.size}</span>
                      <span class="pr-file-note">Дополнительный файл к заданию КИМ</span>
                    </span>
                  </span>
                  <span class="pr-file-dl">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    <span>Скачать</span>
                  </span>
                </button>
              </div>
            ` : ''}

            <div class="kg-format-note">
              <strong>Формат ответа:</strong> ${formatText}
            </div>
          </div>

          <div class="kg-answer-dock">
            <div class="kg-answer-top">
              <span class="kg-answer-title">Поле бланка ответов · ${esc(task.filter)}</span>
              <span class="kg-blank-status ${entry.savedAnswer ? 'is-saved' : ''}">
                ${entry.savedAnswer ? `✓ В бланке: ${esc(entry.savedAnswer)}` : 'Ответ не сохранён'}
              </span>
            </div>

            <div class="kg-answer-row">
              ${dual ? `
                <div class="kg-answer-fields is-dual">
                  <div class="kg-field-box">
                    <label class="kg-field-lbl" for="kg-ans-a">Ответ A</label>
                    <input id="kg-ans-a" class="kg-input" type="text" value="${esc(entry.draftA)}" placeholder="Первое число..." data-input="kege-ans-a" />
                  </div>
                  <div class="kg-field-box">
                    <label class="kg-field-lbl" for="kg-ans-b">Ответ B</label>
                    <input id="kg-ans-b" class="kg-input" type="text" value="${esc(entry.draftB)}" placeholder="Второе число..." data-input="kege-ans-b" />
                  </div>
                </div>
              ` : `
                <div class="kg-answer-fields">
                  <div class="kg-field-box">
                    <input id="kg-ans-single" class="kg-input" type="text" value="${esc(entry.draftSingle)}" placeholder="Введите ответ..." aria-label="Ответ на задание ${esc(task.filter)}" data-input="kege-ans-single" />
                  </div>
                </div>
              `}
              <button type="button" class="kg-save-btn ${isAlreadySaved ? 'is-saved' : ''}" data-action="kege-save">
                ${isAlreadySaved ? '✓ Сохранено' : 'Сохранить ответ'}
              </button>
            </div>
          </div>
        </section>

        <!-- 3. RIGHT PPE PYTHON IDE (NO SYNTAX HIGHLIGHTING) -->
        <section class="kg-ide" aria-label="Среда Python в режиме ППЭ">
          <div class="kg-ide-top">
            <div class="kg-ide-file">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
              <span class="mono">${esc(topicMeta.fileName)}</span>
              <span class="kg-ide-tag">ППЭ · без подсветки</span>
            </div>

            <div class="kg-ide-actions">
              <button type="button" class="pr-ide-reset-btn" data-action="kege-reset" title="Очистить редактор">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                </svg>
                <span>Сбросить</span>
              </button>
              <button type="button" class="pr-ide-run-btn" data-action="kege-run">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
                <span>Запустить код</span>
              </button>
            </div>
          </div>

          <div class="kg-ide-editor">
            <div id="kg-line-numbers" class="kg-ide-gutter" aria-hidden="true">1</div>
            <textarea id="kg-code-input" class="kg-ide-textarea" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" aria-label="Код Python (без подсветки)" data-input="kege-code">${esc(entry.code)}</textarea>
          </div>

          <div class="kg-ide-console">
            <div class="kg-console-head">
              <span class="kg-console-lbl">Output</span>
              <div class="pr-ide-console-right">
                <button type="button" id="kg-insert-btn" class="pr-ide-insert-btn ${entry.output && entry.outputOk ? '' : 'hidden'}" data-action="kege-insert">Вставить в бланк</button>
                <span id="kg-exec-time" class="pr-ide-exec-time mono">${esc(entry.execMs || '')}</span>
              </div>
            </div>
            <div id="kg-console-out" class="kg-console-body" style="color: ${entry.output ? (entry.outputOk ? '#34D399' : '#FB7185') : '#71717A'};">${entry.output ? esc(entry.output) : 'Нажми «Запустить код», чтобы проверить программу...'}</div>
          </div>
        </section>
      </div>
    </div>
  `;

  syncKegeLineNumbers();
}
