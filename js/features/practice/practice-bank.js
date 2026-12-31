'use strict';

let activePracticeFilter = 'Все';
let activeTopicKey = 't12';
let activeTaskId = 'task12';
let practiceTopicFilter = 'all'; // 'all' | 't12' | 't19' | 't24' | 't26' | 't27'
let practiceLevelFilter = 'all'; // 'all' | 'base' | 'variation' | 'grob'
let practiceDeltaFilter = 'all'; // 'all' | deltaId
let practiceTrapFilter = 'all';  // legacy alias synced with practiceLevelFilter
let practiceDrawerOpen = false;
let practiceSidebarCollapsed = false;
let drawerTopicFilter = 'all';
let drawerOnlyUnsolved = false;
let activeHelpPanel = null; // null | 'visual' | 'code' | 'paywall'
let practiceCenterView = 'statement'; // 'statement' | 'sim' (for №12 live simulator tab)
let examActive = false;
let ppeControlModNum = null; // null | '01'..'05' (when launched from Module Route PPE)
let examSecondsLeft = 2400;
let examTimerHandle = null;

const PRACTICE_TOPIC_META = {
  t12: { prefix: 12, fileName: 'solution_12.py', pts: 1, modSelect: 'Модуль 1 (№12 Машина Тьюринга)', csId: 'cs1' },
  t19: { prefix: 19, fileName: 'solution_19.py', pts: 3, modSelect: 'Модуль 2 (№19–21 Теория игр)', csId: 'cs2' },
  t24: { prefix: 24, fileName: 'solution_24.py', pts: 1, modSelect: 'Модуль 3 (№24 Обработка строк)', csId: 'cs3' },
  t26: { prefix: 26, fileName: 'solution_26.py', pts: 2, modSelect: 'Модуль 4 (№26 Буфер и очереди)', csId: 'cs4' },
  t27: { prefix: 27, fileName: 'solution_27.py', pts: 2, modSelect: 'Модуль 5 (№27 Кластеризация)', csId: 'cs5' }
};

const DEMO_PRESOLVED_IDS = new Set(['task12_2', 'task12_3', 'task12_4', 'task12_5']);

const userTaskState = {};
practiceTasks.forEach(t => {
  const isPresolved = DEMO_PRESOLVED_IDS.has(t.id);
  const parts = String(t.correctAnswer || '').split(/\s+/);
  userTaskState[t.id] = {
    answer: isPresolved ? t.correctAnswer : '',
    answerA: isPresolved ? (parts[0] || '') : '',
    answerB: isPresolved ? (parts[1] || '') : '',
    status: isPresolved ? 'correct' : null,
    consecutiveErrors: 0,
    code: t.starterCode,
    output: '',
    outputOk: true,
    execMs: ''
  };
});

function getTasksByTopic(topicKey) {
  return practiceTasks.filter(t => t.topic === topicKey);
}

function getFilteredPracticeTasks() {
  return practiceTasks.filter(t => {
    if (practiceTopicFilter !== 'all' && t.topic !== practiceTopicFilter) return false;
    if (practiceLevelFilter !== 'all' && t.level !== practiceLevelFilter) return false;
    if (practiceDeltaFilter !== 'all') {
      if (!Array.isArray(t.deltaIds) || !t.deltaIds.includes(practiceDeltaFilter)) return false;
    }
    return true;
  });
}

function getLevelMeta(level) {
  if (level === 'grob') return { label: 'Гроб', cls: 'is-grob' };
  if (level === 'variation') return { label: 'Вариация', cls: 'is-variation' };
  return { label: 'Эталон', cls: 'is-base' };
}

function renderPainPaywallHtml(task, topicMeta, reasonText) {
  const frames = getVisualFramesForTask(task, false).slice(0, 2);
  return `
    <div id="practice-paywall-panel" class="pr-paywall-curtain fade-in" role="region" aria-label="Визуальный разбор и доступ к модулю">
      <div class="pr-paywall-head">
        <div>
          <div class="pr-paywall-title">Разбор ловушки · ${esc(task.trapTitle)}</div>
          <div class="pr-paywall-sub">${esc(reasonText)}</div>
        </div>
        <button type="button" class="pr-inline-close" data-action="practice-close-help">Скрыть</button>
      </div>

      <div class="pr-paywall-stage">
        <div class="pr-paywall-frames" aria-hidden="true">
          ${frames.map(fr => `
            <div class="practice-frame-card">
              <div class="practice-frame-step">${esc(fr.step)}</div>
              <div class="practice-frame-title">${esc(fr.title)}</div>
              <div class="practice-frame-viz">${esc(fr.viz)}</div>
              <div class="practice-frame-desc">${esc(fr.desc)}</div>
            </div>
          `).join('')}
        </div>

        <div class="pr-paywall-overlay">
          <div class="pr-paywall-card">
            <div class="pr-paywall-card-txt">
              Полный визуальный разбор, эталонный код и все типы задач ${esc(task.filter)} открываются в модуле или в Pro.
            </div>
            <div class="pr-paywall-actions">
              <button type="button" class="pr-lock-cta" data-action="cab-unlock-module" data-mod-select="${esc(topicMeta.modSelect)}">
                Открыть доступ к модулю · 1 790 ₽
              </button>
              <button type="button" class="pr-paywall-free-link" data-action="pr-open-free-m12">
                Посмотреть бесплатный разбор №12 →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function isDualAnswerTask(task) {
  return task && (task.topic === 't26' || task.topic === 't27');
}

function getTaskCodeNumber(task) {
  const meta = PRACTICE_TOPIC_META[task.topic] || { prefix: 12 };
  return `#${meta.prefix}${String(task.num).padStart(2, '0')}`;
}

function getTaskPoints(topic) {
  return (PRACTICE_TOPIC_META[topic] && PRACTICE_TOPIC_META[topic].pts) || 1;
}

function getTaskPointsBadge(topic) {
  const pts = getTaskPoints(topic);
  const label = pts === 1 ? '+1 балл' : `${pts === 2 ? '+2 балла' : `+${pts} балла`}`;
  const tone = pts >= 3 ? 'is-violet-strong' : (pts === 2 ? 'is-violet' : 'is-emerald');
  return { label, tone };
}

function getTaskFileMeta(task) {
  if (!task || !task.fileName) return null;
  if (task.topic === 't24') return { name: task.fileName, size: '1.2 МБ' };
  if (task.topic === 't26') return { name: task.fileName, size: '480 КБ' };
  if (task.topic === 't27') {
    const isB = /_B/i.test(task.fileName) || task.num >= 2;
    return { name: task.fileName, size: isB ? '2.4 МБ' : '42 КБ' };
  }
  return { name: task.fileName, size: '128 КБ' };
}

function getTaskExample(task) {
  if (task.topic === 't12') {
    return {
      input: 'Лента:  λ | 2 | 0 | 2 | 7 | λ\nСтарт:  q0 на правой пустой ячейке λ',
      explain: 'Головка проходит справа налево, применяя таблицу правил к каждой ячейке. При команде остановки <code>S</code> сначала записывается указанный символ в текущую ячейку, и только затем автомат завершает работу.'
    };
  }
  if (task.topic === 't19') {
    return {
      input: 'Кучи: (17, S),  ходы: +1, ×4\nЦель: суммарно ≥ 82 камней',
      explain: 'Если позиция выигрышная за 1 ход, существует хотя бы один ход (<code>any</code>) в терминальное состояние. Для гарантированного выигрыша при любой игре соперника на его ходе проверяется <code>all</code>.'
    };
  }
  if (task.topic === 't24') {
    return {
      input: 'Строка: 678*90-0*789-67*8\nВалидные фрагменты: "678*90" (длина 6), "789-67*8" (длина 8)',
      explain: 'Подстрока <code>-0</code> и ведущие нули разрывают цепочку: знак операции не может стоять перед нулём или идти дважды подряд. Максимальная длина корректного выражения в примере — <code>8</code>.'
    };
  }
  if (task.topic === 't26') {
    return {
      input: 'N = 4, K = 500\n36010 101 240\n36420 104 290\n43199 412 480',
      explain: 'Записи сортируются по времени как целые числа <code>int</code>. Событие в <code>43199</code> сек (11:59:59) включается нестрогим условием <code>t &lt;= 43199</code>. Ответ A — ID записи, Ответ B — итоговая сумма.'
    };
  }
  return {
    input: '1,2451 4,8120\n1,3104 4,7905\n6,8421 2,1540',
    explain: 'Запятые в координатах предварительно заменяются на точки через <code>replace(\',\', \'.\')</code>. Для каждого кластера выбирается реальная точка с минимальной суммой расстояний, а в ответ A и B записывается целая часть <code>int(p * 10000)</code>.'
  };
}

function getCombinedAnswer(task, st) {
  if (!st) return '';
  if (isDualAnswerTask(task)) {
    const a = (st.answerA || '').trim();
    const b = (st.answerB || '').trim();
    return [a, b].filter(Boolean).join(' ');
  }
  return (st.answer || '').trim();
}

function selectPracticeTask(taskId) {
  const found = practiceTasks.find(t => t.id === taskId) || practiceTasks[0];
  const changed = found.id !== activeTaskId;
  activeTopicKey = found.topic;
  activeTaskId = found.id;
  activeHelpPanel = null;
  if (typeof stopPracticeTmAutoplay === 'function') stopPracticeTmAutoplay();
  if (found.topic !== 't12') practiceCenterView = 'statement';
  closePracticeDrawer();
  renderPracticeBank({ animateTask: changed });
}

function renderPracticeTmSimHtml(task) {
  const spec = ensurePracticeTmSim(task.id);
  const frames = prTmSimState.frames;
  const idx = Math.min(frames.length - 1, Math.max(0, prTmSimState.stepIdx));
  const frame = frames[idx] || frames[0];
  const maxIdx = Math.max(0, frames.length - 1);
  const isStopped = frame.state === 'STOP';
  const writtenSet = new Set(frame.written || []);
  const activeRuleIdx = isStopped ? frame.firedRuleIdx : frame.ruleIdx;
  const cellCount = frame.tape.length;
  const isDense = cellCount >= 9;

  return `
    <div id="pr-tm-panel" class="pr-tm-panel fade-in" aria-label="Интерактивный симулятор Машины Тьюринга">
      <div class="pr-tm-top">
        <div class="pr-tm-presets">
          <span class="pr-tm-presets-lbl">Пример:</span>
          ${(spec.presets || [spec.word]).map(w => `
            <button type="button" class="pr-tm-preset mono ${w === prTmSimState.word ? 'is-active' : ''}" data-action="pr-tm-preset" data-word="${esc(w)}">${esc(w)}</button>
          `).join('')}
        </div>
        <div class="pr-tm-status mono">
          <span class="pr-tm-state ${isStopped ? 'is-stop' : ''}">${esc(frame.state)}</span>
          <span class="pr-tm-step-cnt">Шаг ${idx} / ${maxIdx}</span>
        </div>
      </div>

      ${spec.note ? `<div class="pr-tm-note">${esc(spec.note)}</div>` : ''}

      <div class="pr-tm-tape-box">
        <div class="pr-tm-tape-wrap ${isDense ? 'is-dense' : ''}">
          <div id="pr-tm-carriage" class="pr-tm-carriage" style="width: ${(100 / cellCount).toFixed(4)}%; transform: translateX(${frame.pos * 100}%);">
            <span id="pr-tm-head-badge" class="pr-tm-head-badge mono ${isStopped ? 'is-stop' : ''}">${esc(frame.state)} · i=${frame.pos}</span>
            <span class="pr-tm-head-stem ${isStopped ? 'is-stop' : ''}"></span>
          </div>
          <div id="pr-tm-cells" class="pr-tm-cells" style="grid-template-columns: repeat(${cellCount}, minmax(0, 1fr));">
            ${frame.tape.map((sym, cIdx) => {
    const cls = ['pr-tm-cell'];
    if (sym === 'λ') cls.push('is-lambda');
    if (writtenSet.has(cIdx)) cls.push('is-written');
    if (cIdx === frame.pos) cls.push(isStopped ? 'is-stopped' : 'is-active');
    return `<div class="${cls.join(' ')}"><span class="pr-tm-sym mono">${esc(sym)}</span><span class="pr-tm-idx mono">${cIdx}</span></div>`;
  }).join('')}
          </div>
        </div>

        <div id="pr-tm-desc" class="pr-tm-desc">${frame.desc}</div>

        <div class="pr-tm-controls">
          <button type="button" class="pr-tm-btn" ${idx <= 0 ? 'disabled' : ''} data-action="pr-tm-prev">← Назад</button>
          <button type="button" class="pr-tm-btn is-primary" ${idx >= maxIdx ? 'disabled' : ''} data-action="pr-tm-next">Шаг →</button>
          <button type="button" class="pr-tm-btn ${prTmSimState.playing ? 'is-playing' : ''}" data-action="pr-tm-play">${prTmSimState.playing ? 'Пауза' : '▶ Авто'}</button>
          <button type="button" class="pr-tm-btn" ${idx <= 0 && !prTmSimState.playing ? 'disabled' : ''} data-action="pr-tm-reset">Сброс</button>
        </div>
      </div>

      <div class="pr-tm-rules-box">
        <div class="pr-tm-rules-head">
          <span>Таблица переходов задачи</span>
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
          <tbody id="pr-tm-rules-body">
            ${spec.rules.map((r, rIdx) => {
    const rRead = r.readLabel || r.read;
    const rWrite = r.writeLabel || r.write;
    const rMove = r.move === 'L' ? 'L ←' : (r.move === 'R' ? 'R →' : 'S (стоп)');
    return `
                <tr class="${rIdx === activeRuleIdx ? 'is-active' : ''}">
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
    </div>
  `;
}

function updatePracticeTmSimDOM() {
  const panel = document.getElementById('pr-tm-panel');
  if (!panel) {
    renderPracticeBank();
    return;
  }
  const frames = prTmSimState.frames;
  if (!frames.length) return;
  const idx = Math.min(frames.length - 1, Math.max(0, prTmSimState.stepIdx));
  const frame = frames[idx];
  const maxIdx = Math.max(0, frames.length - 1);
  const isStopped = frame.state === 'STOP';
  const writtenSet = new Set(frame.written || []);
  const activeRuleIdx = isStopped ? frame.firedRuleIdx : frame.ruleIdx;

  const carriage = document.getElementById('pr-tm-carriage');
  if (carriage) carriage.style.transform = `translateX(${frame.pos * 100}%)`;

  const headBadge = document.getElementById('pr-tm-head-badge');
  if (headBadge) {
    headBadge.textContent = `${frame.state} · i=${frame.pos}`;
    headBadge.classList.toggle('is-stop', isStopped);
  }
  const stem = panel.querySelector('.pr-tm-head-stem');
  if (stem) stem.classList.toggle('is-stop', isStopped);

  const stateEl = panel.querySelector('.pr-tm-state');
  if (stateEl) {
    stateEl.textContent = frame.state;
    stateEl.classList.toggle('is-stop', isStopped);
  }
  const stepEl = panel.querySelector('.pr-tm-step-cnt');
  if (stepEl) stepEl.textContent = `Шаг ${idx} / ${maxIdx}`;

  const cellsWrap = document.getElementById('pr-tm-cells');
  if (cellsWrap) {
    Array.from(cellsWrap.children).forEach((el, cIdx) => {
      const sym = frame.tape[cIdx];
      const symEl = el.querySelector('.pr-tm-sym');
      if (symEl) symEl.textContent = sym;
      const cls = ['pr-tm-cell'];
      if (sym === 'λ') cls.push('is-lambda');
      if (writtenSet.has(cIdx)) cls.push('is-written');
      if (cIdx === frame.pos) cls.push(isStopped ? 'is-stopped' : 'is-active');
      el.className = cls.join(' ');
    });
  }

  const descEl = document.getElementById('pr-tm-desc');
  if (descEl) descEl.innerHTML = frame.desc;

  const tbody = document.getElementById('pr-tm-rules-body');
  if (tbody) {
    Array.from(tbody.children).forEach((tr, rIdx) => {
      tr.classList.toggle('is-active', rIdx === activeRuleIdx);
    });
  }

  const prevBtn = panel.querySelector('[data-action="pr-tm-prev"]');
  const nextBtn = panel.querySelector('[data-action="pr-tm-next"]');
  const playBtn = panel.querySelector('[data-action="pr-tm-play"]');
  const resetBtn = panel.querySelector('[data-action="pr-tm-reset"]');
  if (prevBtn) prevBtn.disabled = idx <= 0;
  if (nextBtn) nextBtn.disabled = idx >= maxIdx;
  if (playBtn) {
    playBtn.textContent = prTmSimState.playing ? 'Пауза' : '▶ Авто';
    playBtn.classList.toggle('is-playing', prTmSimState.playing);
  }
  if (resetBtn) resetBtn.disabled = idx <= 0 && !prTmSimState.playing;
}

function openPracticeDrawer() {
  practiceDrawerOpen = true;
  const shellEl = document.getElementById('practice-standard-body');
  if (shellEl) shellEl.classList.add('is-drawer-open');
}

function closePracticeDrawer() {
  practiceDrawerOpen = false;
  const shellEl = document.getElementById('practice-standard-body');
  if (shellEl) shellEl.classList.remove('is-drawer-open');
}

function formatClock(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function stopExamTimer() {
  if (examTimerHandle) {
    clearInterval(examTimerHandle);
    examTimerHandle = null;
  }
}

function finishExamSession() {
  const finishedPpeModNum = ppeControlModNum;
  examActive = false;
  ppeControlModNum = null;
  stopExamTimer();
  const sw = document.getElementById('exam-toggle-switch');
  const badge = document.getElementById('exam-timer-badge');
  const finishBtn = document.getElementById('exam-finish-btn');
  const summaryCard = document.getElementById('exam-summary-card');

  if (sw) {
    sw.classList.remove('on');
    sw.setAttribute('aria-checked', 'false');
  }
  if (badge) badge.classList.add('hidden');
  if (finishBtn) finishBtn.classList.add('hidden');

  let solvedCount = 0;
  let attemptedCount = 0;
  const missedTraps = [];
  let ppeModSolved = false;
  const ppeModObj = finishedPpeModNum ? getModuleByNum(finishedPpeModNum) : null;

  practiceTasks.forEach(task => {
    const st = userTaskState[task.id];
    const combined = getCombinedAnswer(task, st);
    const isPpeCandidate = Boolean(ppeModObj && (task.topic === ppeModObj.topic && (Array.isArray(ppeModObj.ppeTaskIds) ? ppeModObj.ppeTaskIds.includes(task.id) : true)));
    if (combined !== '' && (isPpeCandidate || !DEMO_PRESOLVED_IDS.has(task.id))) {
      attemptedCount++;
      if (combined === task.correctAnswer) {
        solvedCount++;
        st.status = 'correct';
        if (ppeModObj && task.topic === ppeModObj.topic) {
          ppeModSolved = true;
        }
      } else {
        st.status = 'wrong';
        missedTraps.push(`${getTaskCodeNumber(task)} (${task.trapTitle})`);
      }
    }
  });

  if (ppeModObj && ppeModSolved) {
    markModulePpePassed(ppeModObj.num);
  }

  if (summaryCard) {
    const denom = finishedPpeModNum ? 1 : Math.max(5, attemptedCount);
    summaryCard.classList.remove('hidden');

    if (ppeModObj) {
      const isPaid = savedProgress.accessMode !== 'free';
      const titleTxt = ppeModSolved
        ? `✓ Контроль ППЭ по ${ppeModObj.task} сдан`
        : `Контроль ППЭ по ${ppeModObj.task} завершён — ответ не совпал`;
      const descTxt = ppeModSolved
        ? (isPaid
          ? `${formatPrimaryPointsLabel(ppeModObj.pts)} зачислен в общий результат (${getEarnedPrimaryPoints()} / 9).`
          : 'Зачёт пройден. Зачёт баллов ЕГЭ открывается в тарифе «1 модуль» или Pro.')
        : 'Подсказки и разбор ошибки снова доступны — проверь решение и попробуй ещё раз.';
      summaryCard.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
          <div>
            <div style="font-size: 13.5px; font-weight: 700; color: ${ppeModSolved ? '#065F46' : '#0F172A'};">${titleTxt}</div>
            <div style="font-size: 12.5px; color: #475569; margin-top: 3px; line-height: 1.45;">${descTxt}</div>
            <div style="margin-top: 8px; display: flex; gap: 8px; flex-wrap: wrap;">
              <button type="button" class="pr-tool-btn" data-action="pr-back-to-route" data-mod="${ppeModObj.num}">← Вернуться в маршрут ${esc(ppeModObj.task)}</button>
            </div>
          </div>
          <button type="button" class="pr-inline-close" data-action="close-exam-summary">Скрыть</button>
        </div>
      `;
    } else {
      summaryCard.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
          <div>
            <div style="font-size: 13.5px; font-weight: 700; color: #0F172A;">Экзамен завершён: решено ${solvedCount} из ${denom}</div>
            <div style="font-size: 12.5px; color: #475569; margin-top: 3px; line-height: 1.45;">
              ${missedTraps.length > 0
          ? `Ловушки для разбора: <strong>${esc(missedTraps.slice(0, 3).join(', '))}</strong>.`
          : 'Подсказки, шпаргалки и подсветка синтаксиса снова активны.'}
            </div>
          </div>
          <button type="button" class="pr-inline-close" data-action="close-exam-summary">Скрыть</button>
        </div>
      `;
    }
  }
  persistProgress();
  renderHeaderState();
  renderCabinet();
  renderPracticeBank();
}

function renderPracticeBank(opts) {
  const animateTask = Boolean(opts && opts.animateTask);
  const animateVerdict = Boolean(opts && opts.animateVerdict);
  const animateHelp = Boolean(opts && opts.animateHelp);
  const helpAnimCls = animateHelp ? ' fade-in' : '';
  const verdictAnimCls = animateVerdict ? ' fade-in' : '';

  const filtersRoot = document.getElementById('pr-filters-root');
  const taskListEl = document.getElementById('pr-task-list');
  const leftBottomEl = document.getElementById('pr-left-bottom');
  const progressText = document.getElementById('pr-progress-text');
  const progressPctEl = document.getElementById('pr-progress-pct');
  const progressFill = document.getElementById('pr-progress-fill');
  const problemCard = document.getElementById('practice-problem-card');
  const ideFilenameEl = document.getElementById('pr-ide-filename');
  const codeInput = document.getElementById('py-code-input');
  const consoleOut = document.getElementById('py-console-out');
  const execTime = document.getElementById('py-exec-time');
  const insertBtn = document.getElementById('py-insert-btn');
  const answerBar = document.getElementById('pr-answer-bar');
  const lockOverlay = document.getElementById('pr-lock-overlay');

  if (!problemCard || !taskListEl) return;

  const shellEl = document.getElementById('practice-standard-body');
  if (shellEl) {
    shellEl.classList.toggle('is-drawer-open', practiceDrawerOpen);
  }

  const railSlot = document.getElementById('pr-rail-slot');
  if (railSlot) {
    const earnedPts = typeof getEarnedPrimaryPoints === 'function' ? getEarnedPrimaryPoints() : 0;
    const darkTheme = typeof isDarkTheme === 'function' ? isDarkTheme() : false;
    const themeLabel = darkTheme ? 'Включить светлую тему' : 'Включить тёмную тему';
    const themeIco = typeof getThemeToggleIconSvg === 'function' ? getThemeToggleIconSvg() : '';
    const mapIco = `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`;
    const targetIco = (typeof ICONS !== 'undefined' && ICONS.target) ? ICONS.target : '';
    const fileIco = (typeof ICONS !== 'undefined' && ICONS.file) ? ICONS.file : '';
    const zapIco = (typeof ICONS !== 'undefined' && ICONS.zap) ? ICONS.zap : '';

    railSlot.innerHTML = `
      <div class="pr-rail-top">
        <button type="button" class="pr-rail-brand" data-action="nav-home" title="На главную" aria-label="На главную">
          <span class="ws-brand-mark" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 20 20" fill="none">
              <path d="M1.6 3.2 L6.25 3.2 L10.23 9.98 L8.03 13.94 L7.67 13.54 Z" fill="currentColor" fill-opacity="0.56"/>
              <path d="M13.75 3.2 L18.4 3.2 L10 17.5 L7.67 13.54 Z" fill="currentColor"/>
            </svg>
          </span>
        </button>

        <nav class="pr-rail-nav" aria-label="Разделы обучения">
          <button type="button" class="pr-rail-btn" data-action="nav" data-tab="cabinet" title="Карта обучения" aria-label="Карта обучения">
            ${mapIco}
          </button>
          <button type="button" class="pr-rail-btn is-active" data-action="practice-open-list" title="Нарешивалка · список задач" aria-label="Открыть список задач">
            ${targetIco}
          </button>
          <button type="button" class="pr-rail-btn" data-action="nav" data-tab="cheatsheet" title="Шпаргалки" aria-label="Шпаргалки">
            ${fileIco}
          </button>
          <button type="button" id="blitz-toggle-btn" class="pr-rail-btn" data-action="blitz-toggle" title="Блиц-тир · Ловушки ФИПИ" aria-label="Блиц-тир" aria-pressed="${typeof blitzState !== 'undefined' && blitzState.active ? 'true' : 'false'}">
            ${zapIco}
          </button>
          <button type="button" class="pr-rail-btn" data-action="cab-start-exam" title="Пробник КЕГЭ · 5 задач за 40 мин" aria-label="Пробник КЕГЭ">
            <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </button>
        </nav>
      </div>

      <div class="pr-rail-bottom">
        <button type="button" class="pr-rail-score mono ${earnedPts > 0 ? 'has-pts' : ''}" data-action="nav" data-tab="cabinet" title="Забрано ${earnedPts} из 9 баллов ЕГЭ" aria-label="Забрано ${earnedPts} из 9 баллов ЕГЭ">
          ${earnedPts}/9
        </button>
        <button type="button" class="pr-rail-btn" data-action="toggle-theme" title="${themeLabel}" aria-label="${themeLabel}" aria-pressed="${darkTheme ? 'true' : 'false'}">
          ${themeIco}
        </button>
      </div>
    `;
  }

  const task = practiceTasks.find(t => t.id === activeTaskId) || practiceTasks[0];
  activeTopicKey = task.topic;
  const st = userTaskState[task.id];
  const topicMeta = PRACTICE_TOPIC_META[task.topic] || PRACTICE_TOPIC_META.t12;
  const hasFullTopic = hasTopicAccess(task.topic);
  const canSolve = canSolvePracticeTask(task);
  const mode = savedProgress.accessMode;

  // 1. LEFT PANEL: Progress Bar
  const totalCount = practiceTasks.length;
  const totalSolved = practiceTasks.filter(t => userTaskState[t.id].status === 'correct').length;
  const pct = totalCount > 0 ? Math.round((totalSolved / totalCount) * 100) : 0;
  if (progressText) progressText.textContent = `Решено: ${totalSolved} из ${totalCount}`;
  if (progressPctEl) progressPctEl.textContent = `${pct}%`;
  if (progressFill) progressFill.style.width = `${pct}%`;

  // 1B. LEFT PANEL: Topic chips, 3-Level Filter, Delta Type Filter, Random button
  if (filtersRoot) {
    const filterTopics = [
      { key: 'all', label: 'Все' },
      { key: 't12', label: '№12' },
      { key: 't19', label: '№19–21' },
      { key: 't24', label: '№24' },
      { key: 't26', label: '№26' },
      { key: 't27', label: '№27' }
    ];

    const activeModForDelta = practiceTopicFilter !== 'all' ? getModuleByTopic(practiceTopicFilter) : null;
    const modDeltas = activeModForDelta ? (activeModForDelta.deltaBranches || []) : [];
    const deltaSelectHtml = activeModForDelta && modDeltas.length > 0
      ? `
        <div class="pr-delta-filter-wrap">
          <select id="pr-delta-select" class="pr-delta-select" data-change="pr-filter-delta" aria-label="Фильтр по типу задачи">
            <option value="all" ${practiceDeltaFilter === 'all' ? 'selected' : ''}>Все типы ${esc(activeModForDelta.task)}</option>
            ${modDeltas.map((d, i) => `
              <option value="${esc(d.id)}" ${practiceDeltaFilter === d.id ? 'selected' : ''}>${String(i + 1).padStart(2, '0')} · ${esc(d.title)}</option>
            `).join('')}
          </select>
          ${practiceDeltaFilter !== 'all' ? `<button type="button" class="pr-delta-clear" data-action="pr-clear-delta" title="Сбросить фильтр типа" aria-label="Сбросить фильтр">✕</button>` : ''}
        </div>
      `
      : '';

    filtersRoot.innerHTML = `
      <div class="pr-topic-chips" role="tablist" aria-label="Фильтр по темам ЕГЭ">
        ${filterTopics.map(tp => `
          <button type="button" class="pr-topic-chip ${practiceTopicFilter === tp.key ? 'active' : ''}" role="tab" aria-selected="${practiceTopicFilter === tp.key ? 'true' : 'false'}" data-action="pr-filter-topic" data-topic="${tp.key}">
            ${tp.label}
          </button>
        `).join('')}
      </div>

      <div class="pr-level-segment" role="group" aria-label="Уровень сложности">
        <button type="button" class="pr-trap-btn ${practiceLevelFilter === 'all' ? 'active' : ''}" data-action="pr-filter-level" data-level="all">Все</button>
        <button type="button" class="pr-trap-btn ${practiceLevelFilter === 'base' ? 'active' : ''}" data-action="pr-filter-level" data-level="base">Эталон</button>
        <button type="button" class="pr-trap-btn ${practiceLevelFilter === 'variation' ? 'active' : ''}" data-action="pr-filter-level" data-level="variation">Вариация</button>
        <button type="button" class="pr-trap-btn ${practiceLevelFilter === 'grob' ? 'active' : ''}" data-action="pr-filter-level" data-level="grob">Гроб</button>
      </div>

      ${deltaSelectHtml}

      <button type="button" class="pr-random-btn" data-action="practice-random">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>
        <span>Случайная задача</span>
      </button>
    `;
  }

  // 1C. LEFT PANEL: Scrollable Task List (preserve scroll position)
  const prevListScrollTop = taskListEl.scrollTop;
  const visibleTasks = getFilteredPracticeTasks();
  if (visibleTasks.length === 0) {
    taskListEl.innerHTML = `<div class="pr-task-empty">По выбранным фильтрам задач не найдено.</div>`;
  } else {
    taskListEl.innerHTML = visibleTasks.map(t => {
      const tst = userTaskState[t.id];
      const isActive = t.id === task.id;
      const canSolveItem = canSolvePracticeTask(t);
      const hasFullItem = hasTopicAccess(t.topic);
      const codeStr = getTaskCodeNumber(t);
      const lvlMeta = getLevelMeta(t.level);

      let statusHtml = '';
      if (tst.status === 'correct') {
        statusHtml = `<span class="pr-task-status is-solved"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>Решено</span></span>`;
      } else if (tst.status === 'wrong') {
        statusHtml = `<span class="pr-task-status is-wrong"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><span>Ошибка</span></span>`;
      } else if (!canSolveItem) {
        statusHtml = `<span class="pr-task-status is-trial">В модуле</span>`;
      }

      return `
        <button type="button" class="pr-task-row ${isActive ? 'is-active' : ''} ${!canSolveItem ? 'is-trial' : ''}" role="listitem" data-action="practice-pick-from-list" data-id="${t.id}">
          <div class="pr-task-row-top">
            <span class="pr-task-row-meta">
              <span class="pr-task-code">${codeStr}</span>
              ${practiceTopicFilter === 'all' ? `<span class="pr-task-topic-tag">${esc(t.filter)}</span>` : ''}
              <span class="pr-level-tag ${lvlMeta.cls}">${lvlMeta.label}</span>
            </span>
            ${statusHtml}
          </div>
          <span class="pr-task-row-title">${esc(t.shortTitle)}</span>
        </button>
      `;
    }).join('');
  }
  taskListEl.scrollTop = prevListScrollTop;

  // 1D. LEFT DRAWER BOTTOM: Access mode switcher inside slide-out task catalog
  if (leftBottomEl) {
    leftBottomEl.style.display = '';
    leftBottomEl.innerHTML = `
      <div class="ws-mode-switcher">
        <span class="ws-mode-label">Тест доступа</span>
        <div class="ws-mode-group" role="group" aria-label="Переключатель режима доступа">
          <button type="button" class="ws-mode-btn ${mode === 'free' ? 'active' : ''}" data-action="set-access-mode" data-mode="free">Free</button>
          <button type="button" class="ws-mode-btn ${mode === 'single' ? 'active single-on' : ''}" data-action="set-access-mode" data-mode="single">1 модуль</button>
          <button type="button" class="ws-mode-btn ${mode === 'pro' ? 'active pro-on' : ''}" data-action="set-access-mode" data-mode="pro">Pro</button>
        </div>
      </div>
    `;
  }

  // 2. CENTER COLUMN: Header, Statement, Example, Files, Error & Help
  const ptsBadge = getTaskPointsBadge(task.topic);
  const taskCode = getTaskCodeNumber(task);
  const exampleData = getTaskExample(task);
  const fileMeta = getTaskFileMeta(task);
  const sourceLabel = task.source === 'Демо ФИПИ 2027' ? 'Прототип ФИПИ 2027' : (task.source || 'Прототип ФИПИ 2027');

  let helpPanelHtml = '';
  if (!examActive && activeHelpPanel === 'paywall') {
    const paywallReason = st.consecutiveErrors >= 2
      ? 'Две ошибки подряд — показываем начало разбора и место ошибки.'
      : 'Начало визуального разбора — полный разбор и код открываются в модуле.';
    helpPanelHtml = renderPainPaywallHtml(task, topicMeta, paywallReason);
  } else if (!examActive && activeHelpPanel === 'visual') {
    if (!hasFullTopic) {
      helpPanelHtml = renderPainPaywallHtml(task, topicMeta, 'Визуальный разбор этой задачи входит в платный модуль — смотри 2 стартовых кадра превью.');
    } else {
      const frames = getVisualFramesForTask(task, st.status === 'correct');
      helpPanelHtml = `
        <div id="practice-visual-panel" class="pr-inline-panel${helpAnimCls}">
          <div class="pr-inline-panel-head">
            <span class="pr-inline-panel-title">Визуальный разбор · ${taskCode}</span>
            <button type="button" class="pr-inline-close" data-action="practice-close-help">Скрыть</button>
          </div>
          <div class="practice-frames-grid">
            ${frames.map(fr => `
              <div class="practice-frame-card ${st.status === 'wrong' && fr.isFailurePoint ? 'is-failure-focus' : ''}">
                <div class="practice-frame-step">${esc(fr.step)}</div>
                <div class="practice-frame-title">${esc(fr.title)}</div>
                <div class="practice-frame-viz">${esc(fr.viz)}</div>
                <div class="practice-frame-desc">${esc(fr.desc)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
  } else if (!examActive && activeHelpPanel === 'code') {
    if (!hasFullTopic) {
      helpPanelHtml = renderPainPaywallHtml(task, topicMeta, 'Эталонный код для этой темы открывается в модуле или тарифе Pro.');
    } else {
      const refCode = getReferenceCodeForTask(task);
      helpPanelHtml = `
        <div id="practice-diff-panel" class="pr-inline-panel${helpAnimCls}">
          <div class="pr-inline-panel-head">
            <span class="pr-inline-panel-title">Эталонный код · ${esc(topicMeta.fileName)}</span>
            <button type="button" class="pr-inline-close" data-action="practice-close-help">Скрыть</button>
          </div>
          <pre class="pr-ref-code-pre">${highlightPythonCode(refCode)}</pre>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            <button type="button" class="pr-tool-btn" data-action="practice-copy-ref">Скопировать код</button>
            <button type="button" class="pr-tool-btn" data-action="practice-apply-ref">Вставить в редактор</button>
          </div>
        </div>
      `;
    }
  }

  const ppeBannerObj = examActive && ppeControlModNum ? getModuleByNum(ppeControlModNum) : null;
  const lvlMetaCur = getLevelMeta(task.level);
  const isTmSimAvailable = !examActive && task.topic === 't12';
  const isTmSimOpen = isTmSimAvailable && practiceCenterView === 'sim';

  const tmSpecForStmt = task.topic === 't12' && typeof ensurePracticeTmSim === 'function'
    ? ensurePracticeTmSim(task.id)
    : null;
  const tmStmtTableHtml = tmSpecForStmt && tmSpecForStmt.rules && tmSpecForStmt.rules.length
    ? `
      <div class="pr-tm-rules-box">
        <div class="pr-tm-rules-head">
          <span>Таблица программы автомата</span>
          ${!examActive
            ? `<button type="button" class="pr-rules-sim-link" data-action="pr-set-view" data-view="sim">Проверить в симуляторе →</button>`
            : `<span class="mono">${tmSpecForStmt.rules.length} правил</span>`}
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
            ${tmSpecForStmt.rules.map(r => {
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
    `
    : '';

  const statementBodyHtml = `
    <h2 class="pr-task-title">${esc(task.title)}</h2>

    <div class="pr-statement">${task.statement}</div>

    <div class="pr-example-box">
      <div class="pr-example-label">Пример входных данных</div>
      <pre class="pr-example-pre">${esc(exampleData.input)}</pre>
      <div class="pr-example-desc"><strong>Разбор примера:</strong> ${exampleData.explain}</div>
    </div>

    ${tmStmtTableHtml}

    ${fileMeta ? `
      <div class="pr-files-stack">
        <button type="button" class="pr-file-card" data-action="task-download-file">
          <span class="pr-file-left">
            <span class="pr-file-ico" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            </span>
            <span class="pr-file-info">
              <span class="pr-file-name">${esc(fileMeta.name)} · ${fileMeta.size}</span>
              <span class="pr-file-note">Файл уже доступен в редакторе справа</span>
            </span>
          </span>
          <span class="pr-file-dl">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            <span>Скачать</span>
          </span>
        </button>
      </div>
    ` : ''}
  `;

  const activeFilterTopicObj = practiceTopicFilter !== 'all'
    ? practiceTopics.find(tp => tp.key === practiceTopicFilter)
    : null;
  const drawerBtnFilterTxt = activeFilterTopicObj ? ` · ${activeFilterTopicObj.filter}` : '';

  problemCard.innerHTML = `
    ${ppeBannerObj ? `
      <div class="pr-ppe-active-banner">
        <div class="pr-ppe-active-left">
          <strong>Контроль ППЭ · ${esc(ppeBannerObj.task)}</strong>
          <span>Реши задачу и сдай ответ (или нажми «Завершить») для зачёта ${formatPointsLabel(ppeBannerObj.pts)}</span>
        </div>
        <button type="button" class="pr-inline-close" data-action="pr-back-to-route" data-mod="${ppeBannerObj.num}">← Маршрут</button>
      </div>
    ` : ''}
    <div class="pr-center-head">
      <div class="pr-center-nav">
        <button type="button" class="pr-drawer-trigger" data-action="practice-open-list">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          <span>Задачи${esc(drawerBtnFilterTxt)}</span>
          <span class="pr-drawer-cnt mono">${totalSolved}/${totalCount}</span>
        </button>

        <div class="pr-nav-quick" role="group" aria-label="Быстрый переход по задачам">
          <button type="button" class="pr-nav-ico-btn" data-action="practice-prev" title="Предыдущая задача" aria-label="Предыдущая задача">←</button>
          <button type="button" class="pr-nav-ico-btn" data-action="practice-next" title="Следующая задача" aria-label="Следующая задача">→</button>
          <button type="button" class="pr-nav-ico-btn" data-action="practice-random" title="Случайная задача" aria-label="Случайная задача">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>
          </button>
        </div>
      </div>

      <div class="pr-head-top-row">
        <div class="pr-head-id-group">
          <span class="pr-head-code">${taskCode} <span class="pr-head-sep">·</span> Задание ${esc(task.filter)}</span>
          <span class="pr-level-tag ${lvlMetaCur.cls}">${lvlMetaCur.label}</span>
          ${renderPointsWeightHtml(getTaskPoints(task.topic), { label: ptsBadge.label })}
        </div>
      </div>
      <div class="pr-head-source">${esc(sourceLabel)}${!hasFullTopic && canSolve ? ' · Открытая задача · проверка бесплатно' : ''}</div>

      ${!examActive ? `
        <div class="pr-head-actions">
          ${isTmSimAvailable ? `
            <div class="pr-view-tabs" role="tablist" aria-label="Режим просмотра задачи">
              <button type="button" class="pr-view-tab ${!isTmSimOpen ? 'is-active' : ''}" role="tab" aria-selected="${!isTmSimOpen ? 'true' : 'false'}" data-action="pr-set-view" data-view="statement">Условие</button>
              <button type="button" class="pr-view-tab ${isTmSimOpen ? 'is-active' : ''}" role="tab" aria-selected="${isTmSimOpen ? 'true' : 'false'}" data-action="pr-set-view" data-view="sim">Симулятор</button>
            </div>
          ` : `
            <button type="button" class="pr-tool-btn ${activeHelpPanel === 'visual' ? 'active' : ''}" data-action="practice-help-visual">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <span>Визуальный разбор</span>
            </button>
          `}
          <button type="button" class="pr-tool-btn" data-action="pr-open-cheatsheet" data-topic="${task.topic}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            <span>Шпаргалка</span>
          </button>
        </div>
      ` : ''}
    </div>

    ${isTmSimOpen ? renderPracticeTmSimHtml(task) : statementBodyHtml}

    ${st.status === 'wrong' ? `
      <div class="pr-error-box${verdictAnimCls}">
        <div class="pr-error-head">
          <span class="pr-error-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <span>Разбор частой ошибки</span>
          </span>
          <span class="pr-error-trap-name">${esc(task.trapTitle)}</span>
        </div>
        <div class="pr-error-text">${task.trapHint}</div>
        ${!examActive ? `
          <div class="pr-error-actions">
            <button type="button" class="pr-error-ref-btn" data-action="pr-open-ref-code">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
              <span>Открыть эталонный код</span>
            </button>
          </div>
        ` : ''}
      </div>
    ` : ''}

    ${!examActive && st.status === 'correct' ? `
      <div class="pr-ok-box${verdictAnimCls}">
        <div class="pr-ok-text">
          <strong>Верно · ответ ${esc(task.correctAnswer)} принят.</strong> Ловушка «${esc(task.trapTitle)}» пройдена.
        </div>
        <button type="button" class="pr-ok-next-btn" data-action="practice-next">Следующая →</button>
      </div>
    ` : ''}

    ${examActive && st.status && !DEMO_PRESOLVED_IDS.has(task.id) ? `
      <div class="practice-exam-saved-box${verdictAnimCls}">
        <span>Ответ зафиксирован в бланке экзамена. Проверка откроется после завершения таймера.</span>
        <button type="button" class="practice-result-next-btn" data-action="practice-next">Следующая →</button>
      </div>
    ` : ''}

    ${helpPanelHtml}
  `;

  if (animateTask) {
    problemCard.classList.remove('step-fade');
    void problemCard.offsetWidth;
    problemCard.classList.add('step-fade');
  } else {
    problemCard.classList.remove('step-fade');
  }

  // 3. RIGHT COLUMN: IDE Filename, Code, Output Console
  if (ideFilenameEl) {
    ideFilenameEl.textContent = topicMeta.fileName;
  }

  if (codeInput) {
    codeInput.value = st.code;
    syncPyEditorView();
  }

  if (consoleOut && execTime && insertBtn) {
    if (st.output) {
      consoleOut.style.color = st.outputOk ? '#34D399' : '#FB7185';
      consoleOut.textContent = st.output;
      execTime.textContent = st.execMs || (st.outputOk ? 'Выполнено за 0.03 сек' : 'Ошибка выполнения');
      if (st.outputOk) {
        insertBtn.classList.remove('hidden');
      } else {
        insertBtn.classList.add('hidden');
      }
    } else {
      consoleOut.style.color = '#71717A';
      consoleOut.textContent = 'Нажми «Запустить код», чтобы выполнить программу...';
      execTime.textContent = '';
      insertBtn.classList.add('hidden');
    }
  }

  // 2B. CENTER COLUMN: Pinned Bottom Answer Bar (Dual A/B for №26 & №27, Single otherwise; locked CTA for closed modules)
  if (answerBar) {
    if (!canSolve) {
      answerBar.innerHTML = `
        <div class="pr-answer-locked">
          <div class="pr-answer-locked-txt">
            <strong>Задача из модуля ${esc(task.filter)}</strong>
            <span>Сдача ответа и проверка открываются в модуле или Pro</span>
          </div>
          <button type="button" class="pr-submit-btn" data-action="cab-unlock-module" data-mod-select="${esc(topicMeta.modSelect)}">
            Открыть модуль · 1 790 ₽
          </button>
        </div>
      `;
    } else {
      const dual = isDualAnswerTask(task);
      answerBar.innerHTML = dual
        ? `
          <div class="pr-answer-fields is-dual">
            <div class="pr-answer-field">
              <label class="pr-answer-label" for="practice-answer-a">Ответ A</label>
              <input id="practice-answer-a" class="pr-answer-input" type="text" value="${esc(st.answerA)}" placeholder="Первое число..." data-input="practice-answer-a" />
            </div>
            <div class="pr-answer-field">
              <label class="pr-answer-label" for="practice-answer-b">Ответ B</label>
              <input id="practice-answer-b" class="pr-answer-input" type="text" value="${esc(st.answerB)}" placeholder="Второе число..." data-input="practice-answer-b" />
            </div>
          </div>
          <button type="button" class="pr-submit-btn" data-action="practice-submit">Сдать ответ →</button>
        `
        : `
          <div class="pr-answer-fields">
            <div class="pr-answer-field">
              <label class="pr-answer-label" for="practice-answer-field">Ответ на задачу</label>
              <input id="practice-answer-field" class="pr-answer-input" type="text" value="${esc(st.answer)}" placeholder="Введи ответ..." data-input="practice-answer" />
            </div>
          </div>
          <button type="button" class="pr-submit-btn" data-action="practice-submit">Сдать ответ →</button>
        `;
    }
  }

  // 3C. RIGHT COLUMN: Semi-transparent Lock Overlay ONLY on Pro-only tasks (Free SEO showcase stays open!)
  if (lockOverlay) {
    if (!canSolve) {
      lockOverlay.classList.remove('hidden');
      lockOverlay.innerHTML = `
        <div class="pr-lock-card">
          <span class="pr-lock-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </span>
          <div class="pr-lock-text">Вариации и «гробы» ${esc(task.filter)} доступны в модуле или полном тарифе Pro</div>
          <button type="button" class="pr-lock-cta" data-action="cab-unlock-module" data-mod-select="${esc(topicMeta.modSelect)}">
            Открыть доступ к модулю · 1 790 ₽
          </button>
        </div>
      `;
    } else {
      lockOverlay.classList.add('hidden');
      lockOverlay.innerHTML = '';
    }
  }
}
