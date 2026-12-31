'use strict';

// ---------------------------------------------------------------------
// 4. SIMULATOR №1: TURING MACHINE (DYNAMIC FRAMES, STEP BACK/FWD, ARROWS)
// ---------------------------------------------------------------------
const tmRulesData = [
  { id: 'r0', state: 'q0', sym: 'λ', cond: 'q0, λ', write: 'λ', move: 'L', next: 'q1' },
  { id: 'r1', state: 'q1', sym: '7', cond: 'q1, 7', write: '8', move: 'L', next: 'q1' },
  { id: 'r2', state: 'q1', sym: '2', cond: 'q1, 2', write: '3', move: 'L', next: 'q1' },
  { id: 'r3', state: 'q1', sym: '0', cond: 'q1, 0', write: '1', move: 'L', next: 'q1' },
  { id: 'r4', state: 'q1', sym: 'λ', cond: 'q1, λ', write: '1', move: 'S', next: 'STOP' }
];

let tmInputWord = '2027';

function buildTmFrames(word) {
  const clean = /^[027]{1,6}$/.test(word) ? word : '2027';
  const tape = ['λ', ...clean.split(''), 'λ'];
  const frames = [];
  let pos = tape.length - 1;
  let state = 'q0';
  let step = 0;

  while (step < 20) {
    const sym = tape[pos];
    const rule = tmRulesData.find(r => r.state === state && r.sym === sym) || null;
    let desc = '';
    if (step === 0) {
      desc = `Старт: головка на пустой ячейке <strong>λ</strong> справа от числа <code>${clean}</code>. Правило оставляет λ и сдвигает головку влево (L).`;
    } else if (state === 'STOP') {
      const resultStr = tape.filter(ch => ch !== 'λ').join('');
      desc = `Остановка: при команде <strong>S</strong> пустая ячейка перезаписалась на <strong>1</strong>. На ленте получилось число <code>${resultStr}</code>.`;
    } else if (rule && rule.next === 'STOP') {
      desc = `Шаг ${step}: головка дошла до левой пустой ячейки <strong>λ</strong>. Следующим сработает правило остановки <strong>1, S, STOP</strong>.`;
    } else if (rule) {
      desc = `Шаг ${step}: состояние <strong>${state}</strong>, под головкой цифра <strong>${sym}</strong>. Заменим ${sym} на <strong>${rule.write}</strong> и сдвинемся влево.`;
    }

    frames.push({
      tape: tape.slice(),
      pos,
      state,
      ruleId: rule ? rule.id : null,
      desc
    });

    if (!rule || state === 'STOP') break;
    tape[pos] = rule.write;
    if (rule.move === 'L') pos = Math.max(0, pos - 1);
    else if (rule.move === 'R') pos = Math.min(tape.length - 1, pos + 1);
    state = rule.next;
    step += 1;
  }

  return frames;
}

let tmFrames = buildTmFrames(tmInputWord);

let tmIndex = 0;
let tmTimer = null;
let tmAutoplayActive = false;
let tmTourStage = 1;
let tmUserInteracted = false;

// 2-phase animated step state (260ms write + 260ms move)
let tmAnimating = false;
let tmPhase = 'idle'; // 'idle' | 'write' | 'move'
let tmPhaseTimer1 = null;
let tmPhaseTimer2 = null;
let tmWriteCellIdx = null;
let tmActiveRuleOverride = null;
let tmDisplayTape = null;
let tmDisplayPos = null;
let tmDisplayState = null;
const tmWrittenCells = new Set();

function clearTmStepAnimation() {
  if (tmPhaseTimer1) {
    clearTimeout(tmPhaseTimer1);
    tmPhaseTimer1 = null;
  }
  if (tmPhaseTimer2) {
    clearTimeout(tmPhaseTimer2);
    tmPhaseTimer2 = null;
  }
  tmAnimating = false;
  tmPhase = 'idle';
  tmWriteCellIdx = null;
  tmActiveRuleOverride = null;
  tmDisplayTape = null;
  tmDisplayPos = null;
  tmDisplayState = null;
}

function rebuildTmWrittenCells(upToIdx) {
  tmWrittenCells.clear();
  for (let i = 0; i < upToIdx; i++) {
    const f1 = tmFrames[i];
    const f2 = tmFrames[i + 1];
    if (f1 && f2 && f1.tape[f1.pos] !== f2.tape[f1.pos]) {
      tmWrittenCells.add(f1.pos);
    }
  }
}

function setTmInputWord(word) {
  const clean = String(word || '').replace(/[^027]/g, '').slice(0, 6);
  if (!clean) return false;
  stopTmAutoplay();
  clearTmStepAnimation();
  tmInputWord = clean;
  tmFrames = buildTmFrames(clean);
  tmIndex = 0;
  tmWrittenCells.clear();
  const inp = document.getElementById('tm-word-input');
  if (inp && inp.value !== clean) inp.value = clean;
  renderTuringMachine();
  return true;
}

function stepTmBack() {
  if (tmAnimating || tmIndex <= 0) return false;
  markTmUserInteracted();
  stopTmAutoplay();
  clearTmStepAnimation();
  tmIndex -= 1;
  rebuildTmWrittenCells(tmIndex);
  renderTuringMachine();
  return true;
}

function markTmUserInteracted() {
  tmUserInteracted = true;
  const stepBtn = document.getElementById('tm-btn-step');
  if (stepBtn) stepBtn.classList.remove('tm-step-nudge');
  const tooltip = document.getElementById('tm-step-tooltip');
  if (tooltip) tooltip.classList.add('is-hidden');
}

function runTmAnimatedStep(onComplete) {
  if (tmAnimating || tmIndex >= tmFrames.length - 1) return false;

  const fromIdx = tmIndex;
  const toIdx = tmIndex + 1;
  const fromFrame = tmFrames[fromIdx];
  const toFrame = tmFrames[toIdx];
  const cellChanged = fromFrame.tape[fromFrame.pos] !== toFrame.tape[fromFrame.pos];

  tmAnimating = true;

  // Фаза 1: Замена символа под головкой + подсветка «Пишем»
  tmPhase = 'write';
  tmActiveRuleOverride = fromFrame.ruleId;
  tmWriteCellIdx = fromFrame.pos;
  tmDisplayTape = toFrame.tape.slice();
  tmDisplayPos = fromFrame.pos;
  tmDisplayState = fromFrame.state;
  renderTuringMachine();

  // Фаза 2: Сдвиг головки + подсветка «Сдвиг»
  tmPhaseTimer1 = setTimeout(() => {
    tmPhaseTimer1 = null;
    tmPhase = 'move';
    tmWriteCellIdx = null;
    if (cellChanged) {
      tmWrittenCells.add(fromFrame.pos);
    }
    tmDisplayPos = toFrame.pos;
    tmDisplayState = toFrame.state;
    renderTuringMachine();

    // Завершение шага: переключение активного правила на новую позицию
    tmPhaseTimer2 = setTimeout(() => {
      tmPhaseTimer2 = null;
      tmIndex = toIdx;
      tmAnimating = false;
      tmPhase = 'idle';
      tmActiveRuleOverride = null;
      tmDisplayTape = null;
      tmDisplayPos = null;
      tmDisplayState = null;
      renderTuringMachine();
      if (typeof onComplete === 'function') {
        onComplete();
      } else if (tmAutoplayActive) {
        if (tmIndex < tmFrames.length - 1) {
          tmTimer = setTimeout(tickTmAutoplay, 320);
        } else {
          stopTmAutoplay();
          renderTuringMachine();
        }
      }
    }, 260);
  }, 260);

  return true;
}

function updateGuidedTour() {
  const quizStrip = document.getElementById('tm-quiz-strip');
  if (quizStrip) {
    const isReady = tmIndex >= tmFrames.length - 1 || tmTourStage === 3;
    quizStrip.classList.toggle('subtle', !isReady);
    quizStrip.classList.toggle('ready', isReady);
  }
}

function stopTmAutoplay() {
  tmAutoplayActive = false;
  if (tmTimer) {
    clearTimeout(tmTimer);
    tmTimer = null;
  }
}

function tickTmAutoplay() {
  if (!tmAutoplayActive) return;
  if (tmIndex >= tmFrames.length - 1) {
    stopTmAutoplay();
    renderTuringMachine();
    return;
  }
  runTmAnimatedStep(() => {
    if (!tmAutoplayActive) return;
    if (tmIndex < tmFrames.length - 1) {
      tmTimer = setTimeout(tickTmAutoplay, 320);
    } else {
      stopTmAutoplay();
      renderTuringMachine();
    }
  });
}

function formatTmMoveCell(move) {
  if (move === 'L') return 'L <span class="tm-move-arrow">←</span>';
  if (move === 'R') return 'R <span class="tm-move-arrow">→</span>';
  return move;
}

function renderTuringMachine() {
  const frame = tmFrames[tmIndex];
  const stepBadge = document.getElementById('tm-step-badge');
  const carriage = document.getElementById('tm-head-carriage');
  const statePill = document.getElementById('tm-state-pill');
  const headStem = document.getElementById('tm-head-stem');
  const cellsBox = document.getElementById('tm-cells-container');
  const descBox = document.getElementById('tm-step-desc');
  const rulesBody = document.getElementById('tm-rules-body');
  const playBtn = document.getElementById('tm-btn-play');
  const backBtn = document.getElementById('tm-btn-back');
  const stepBtn = document.getElementById('tm-btn-step');
  const resetBtn = document.getElementById('tm-btn-reset');

  if (!stepBadge || !carriage || !cellsBox || !rulesBody) return;

  const tape = tmDisplayTape || frame.tape;
  const pos = tmDisplayPos !== null ? tmDisplayPos : frame.pos;
  const state = tmDisplayState || frame.state;
  const activeRuleId = tmActiveRuleOverride !== null ? tmActiveRuleOverride : frame.ruleId;
  const isStopped = state === 'STOP';

  stepBadge.textContent = `Шаг ${tmIndex} из ${tmFrames.length - 1}`;
  descBox.innerHTML = frame.desc;
  cellsBox.style.gridTemplateColumns = `repeat(${tape.length}, minmax(0, 1fr))`;
  carriage.style.width = `calc((100% - ${(tape.length - 1) * 8}px) / ${tape.length})`;
  carriage.style.transform = `translateX(calc(${pos * 100}% + ${pos * 8}px))`;
  statePill.textContent = state;
  statePill.classList.toggle('stopped', isStopped);
  if (headStem) headStem.classList.toggle('stopped', isStopped);

  // Reuse cell DOM nodes so CSS scale/color transitions stay completely smooth
  if (cellsBox.children.length !== tape.length) {
    cellsBox.innerHTML = tape.map(() => '<div class="tm-cell"></div>').join('');
  }
  Array.from(cellsBox.children).forEach((cellEl, idx) => {
    const sym = tape[idx];
    cellEl.textContent = sym;
    const cls = ['tm-cell'];
    if (sym === 'λ') cls.push('lambda');
    if (tmWrittenCells.has(idx)) cls.push('written');
    if (tmPhase === 'write' && idx === tmWriteCellIdx) {
      cls.push('writing');
    } else if (idx === pos) {
      cls.push(isStopped ? 'stopped-head' : 'active');
    }
    cellEl.className = cls.join(' ');
  });

  // Reuse rule rows for smooth cell highlight transitions
  if (rulesBody.children.length !== tmRulesData.length) {
    rulesBody.innerHTML = tmRulesData.map(rule => `
      <tr data-rule-id="${rule.id}">
        <td class="tm-col-cond"><span class="tm-rule-cond-badge">${rule.cond}</span></td>
        <td class="tm-col-arrow" aria-hidden="true">→</td>
        <td class="tm-col-write">${rule.write}</td>
        <td class="tm-col-move">${formatTmMoveCell(rule.move)}</td>
        <td class="tm-col-next">${rule.next}</td>
      </tr>
    `).join('');
  }
  Array.from(rulesBody.children).forEach((trEl, idx) => {
    const rule = tmRulesData[idx];
    const isActive = rule.id === activeRuleId;
    trEl.classList.toggle('active-rule', isActive);
    const writeTd = trEl.querySelector('.tm-col-write');
    const moveTd = trEl.querySelector('.tm-col-move');
    if (writeTd) writeTd.classList.toggle('phase-write', isActive && tmPhase === 'write');
    if (moveTd) moveTd.classList.toggle('phase-move', isActive && tmPhase === 'move');
  });

  document.querySelectorAll('[data-action="tm-preset"]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.word === tmInputWord);
  });

  if (tmAutoplayActive) {
    playBtn.innerHTML = `${ICONS.pause}<span>Пауза</span>`;
  } else if (tmIndex >= tmFrames.length - 1) {
    playBtn.innerHTML = `${ICONS.reset}<span>Повторить</span>`;
  } else {
    playBtn.innerHTML = `${ICONS.play}<span>Запустить</span>`;
  }

  if (backBtn) {
    backBtn.disabled = tmAnimating || tmIndex <= 0;
  }
  if (stepBtn) {
    stepBtn.disabled = tmAnimating;
    stepBtn.classList.toggle('tm-step-nudge', !tmUserInteracted);
  }
  if (resetBtn) {
    resetBtn.disabled = tmAnimating || tmIndex <= 0;
  }

  const tooltip = document.getElementById('tm-step-tooltip');
  if (tooltip) {
    tooltip.classList.toggle('is-hidden', tmUserInteracted);
  }

  updateGuidedTour();
}
