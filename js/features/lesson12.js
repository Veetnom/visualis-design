'use strict';

// ---------------------------------------------------------------------
// MODULE 01 (№12) TWO-LESSON HYBRID PLAYER STATE (CLEAN UNSOLVED REF)
// Lesson 1 (l1, 6 steps): Logic & Analytical Invariant (zero Python)
// Lesson 2 (l2, 8 steps): Growing File solve_12.py -> Split IDE
// ---------------------------------------------------------------------
let currentLessonModNum = '01'; // '01' (№12) | '02' (№19–21)
let currentLessonKey = 'l1'; // 'l1' | 'l2'
let currentLessonStep = 1;

// === LESSON 1 STATE ===
// L1 Step 1: Anatomy + Manual Joystick
let lsStep1Tape = ['λ', '2', '0', '2', '7', 'λ'];
let lsStep1Pos = 4;
let lsStep1Written = [];
let lsStep1DidWrite7 = false;
let lsStep1DidMoveTo2 = false;

// L1 Step 2: 3-Phase Animated Table Autopilot
let lsStep2Frame = 1;
let lsStep2Phase = 'idle'; // 'idle' | 'lookup' | 'write' | 'move'
let lsStep2Animating = false;
let lsStep2DemoDone = false;
let lsStep2UserDone = false;
let lsStep2UserErr = '';
let lsStep2Timers = [];

// L1 Step 3: Modes q0/q1 & Command S trap
let step3TrapChoice = null;

// L1 Step 4: 2D FIPI Matrix & Meaning of States
let l1Step4ActiveCol = 'q1'; // 'q0' | 'q1'
let l1Step4Choice = null;

// L1 Step 5: Analytical Invariant on 1000 Symbols
let l1Step5PresetId = 'p1';
let l1Step5DirChoice = null; // 'left' | 'right'
let l1Step5Choice = null;

// L1 Step 6: Strategy Classifier (Logic vs Python)
const l1Step6Answers = {};

// === LESSON 2 STATE ===
// L2 Step 1: Block 1/4 — List tape & start (2027)
let l2Step1Choice = null;
let l2Step1Solved = false;

// L2 Step 2: Block 2/4 — 2D Matrix 2027 -> Dictionary rules
let l2Step2RuleVal = '';
let l2Step2RuleErr = '';
let l2Step2RuleSolved = false;
let l2Step2RuleHintOpen = false;

// L2 Step 3: Synced Trace of solve_12.py
let l2Step3Idx = 0;
let l2Step3VisitedEnd = false;
const l2Step3PredSolved = {};
const l2Step3PredChoice = {};

// L2 Step 4: Block 3/4 — Drag-and-Drop while builder (no ternary)
let l2Step4Slots = [null, null, null];
let l2Step4Err = '';
let l2Step4Solved = false;
let l2Step4DragItemId = null;
let l2Step4DragFromSlot = null;

// L2 Step 5: Block 4/4 — Print answer without λ (2027 -> 16)
let l2Step5Choice = null;
let l2Step5Solved = false;

// L2 Step 6: Silent FIPI Bug in our own solve_12.py
let l2Step6ClickedLine = null;
let l2Step6ShowFix = false;

// L2 Step 7: Full-Height Split IDE — Fresh FIPI task (104 * 200 -> 2002)
let l2Step7ScaffoldMode = 'frame';
let l2Step7Code = lessonStep9Scaffolds.frame;
let l2Step7Console = {
  ran: false,
  ok: true,
  text: 'Нажми «Запустить», чтобы проверить программу...',
  ms: ''
};
let l2Step7AnswerVal = '';
let l2Step7Checked = null;
let l2Step7ErrHint = '';
let l2Step7Solved = false;
let l2Step7SolvedBlank = false;
let l2Step7HintOpen = false;

// L2 Step 8: Interactive Condition -> Code Map
let l2Step8PinnedId = null;

function clearStep2AnimTimers() {
  lsStep2Timers.forEach(t => clearTimeout(t));
  lsStep2Timers = [];
  lsStep2Animating = false;
}

function isStep1AnatomyDone() {
  return lsStep1DidWrite7 && lsStep1DidMoveTo2;
}

function getActiveLessonCatalog(modNum) {
  const m = modNum || currentLessonModNum || '01';
  if (m === '02' && typeof LESSON19_CATALOG !== 'undefined') return LESSON19_CATALOG;
  return LESSON12_CATALOG;
}

function openModuleLesson(modNum, lessonKey, stepNum) {
  clearStep2AnimTimers();
  currentLessonModNum = modNum === '02' ? '02' : '01';
  const nextKey = lessonKey === 'l2' ? 'l2' : 'l1';
  const catalog = getActiveLessonCatalog(currentLessonModNum);
  const cfg = catalog[nextKey] || catalog.l1;
  currentLessonKey = nextKey;
  currentLessonStep = Math.min(cfg.totalSteps, Math.max(1, Number(stepNum) || 1));
  if (currentActiveTab !== 'lesson') {
    activateTab('lesson');
  }
  renderLessonPlayer({ animateStep: true, resetScroll: true });
}

function openModule1Lesson(lessonKey, stepNum) {
  openModuleLesson('01', lessonKey, stepNum);
}

function getActiveL2Step3Prediction() {
  if (currentLessonKey !== 'l2' || currentLessonStep !== 3) return null;
  return lesson2Step3Predictions[l2Step3Idx] || null;
}

function isL2Step3NextBlocked() {
  const pred = getActiveL2Step3Prediction();
  return Boolean(pred && !l2Step3PredSolved[l2Step3Idx]);
}

// ---------------------------------------------------------------------
// L1 STEP 2: 3-PHASE ANIMATION ENGINE (1. Читаю -> 2. Пишу -> 3. Сдвигаю)
// ---------------------------------------------------------------------
function runStep2ThreePhaseMove(fromFrameIdx, onComplete) {
  if (lsStep2Animating) return;
  clearStep2AnimTimers();
  lsStep2Animating = true;
  lsStep2Frame = fromFrameIdx;
  lsStep2Phase = 'lookup';
  renderLessonPlayer();

  lsStep2Timers.push(setTimeout(() => {
    if (currentLessonKey !== 'l1' || currentLessonStep !== 2) return;
    lsStep2Phase = 'write';
    renderLessonPlayer();
  }, 850));

  lsStep2Timers.push(setTimeout(() => {
    if (currentLessonKey !== 'l1' || currentLessonStep !== 2) return;
    lsStep2Phase = 'move';
    renderLessonPlayer();
    const carriage = document.getElementById('ls-s2-carriage');
    const nextFrame = lessonSimMain.frames[fromFrameIdx + 1];
    if (carriage && nextFrame) {
      requestAnimationFrame(() => {
        carriage.style.transform = `translateX(${nextFrame.pos * 100}%)`;
      });
    }
  }, 1750));

  lsStep2Timers.push(setTimeout(() => {
    if (currentLessonKey !== 'l1' || currentLessonStep !== 2) return;
    lsStep2Animating = false;
    lsStep2Phase = 'idle';
    lsStep2Frame = fromFrameIdx + 1;
    if (typeof onComplete === 'function') onComplete();
    renderLessonPlayer({ animateFeedback: true });
  }, 2450));
}

// ---------------------------------------------------------------------
// L2 STEP 7: STRUCTURAL CODE INSPECTOR & REAL TM SIMULATOR (104*200 -> 2002)
// ---------------------------------------------------------------------
function parseStep10Rules(codeNoComments) {
  const map = {};
  const re = /\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]\s*\)\s*:\s*\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]\s*\)/g;
  let m;
  while ((m = re.exec(codeNoComments)) !== null) {
    map[`${m[1]}|${m[2]}`] = { write: m[3], move: m[4], next: m[5] };
  }
  return map;
}

function detectStep10BlankChar(codeNoComments) {
  const edgeMatch = codeNoComments.match(/\[\s*['"](λ|_|\*|\s)['"]\s*\]\s*\+/);
  if (edgeMatch) return edgeMatch[1];
  const ruleMatch = codeNoComments.match(/\(\s*['"]q0['"]\s*,\s*['"](λ|_|\*|\s)['"]\s*\)/);
  if (ruleMatch) return ruleMatch[1];
  if (/['"]λ['"]/.test(codeNoComments)) return 'λ';
  if (/['"]_['"]/.test(codeNoComments)) return '_';
  if (/['"]\*['"]/.test(codeNoComments)) return '*';
  return 'λ';
}

function inspectLessonStep10Code(codeStr) {
  const src = String(codeStr || '');
  const codeNoComments = src.replace(/#.*$/gm, '');
  const lines = codeNoComments.split(/\r?\n/);
  const blankChar = detectStep10BlankChar(codeNoComments);

  const hasTapeInit = /tape\s*=/.test(codeNoComments);
  const hasLambda = /['"](?:λ|_|\*|\s)['"]/.test(codeNoComments);
  const hasTapeList = /\blist\s*\(|\[.*\*.*\]/.test(codeNoComments);
  const hasStartPos = /\b(?:i|pos|idx|p)\b[^=\n]*=\s*len\s*\(\s*tape\s*\)\s*-\s*1/.test(codeNoComments)
    || /\b(?:i|pos|idx|p)\s*,\s*state\s*=\s*len\s*\(\s*tape\s*\)\s*-\s*1/.test(codeNoComments);
  const hasStartState = /state\s*=\s*['"]q0['"]|,\s*state\s*=[^=\n]*['"]q0['"]/.test(codeNoComments);
  const tapeOk = hasTapeInit && hasLambda && hasTapeList && hasStartPos && hasStartState;

  const parsedRules = parseStep10Rules(codeNoComments);
  const requiredKeys = [`q0|${blankChar}`, 'q1|4', 'q1|1', 'q1|0', `q1|${blankChar}`];
  const presentKeys = requiredKeys.filter(k => Boolean(parsedRules[k]));
  const missingKeys = requiredKeys.filter(k => !parsedRules[k]);
  const rulesOk = missingKeys.length === 0;

  const hasWhile = /while\s+state\s*!=\s*['"]STOP['"]\s*:/.test(codeNoComments);
  const hasLookup = /rules\s*\[\s*\(\s*state\s*,\s*tape\s*\[\s*(?:i|pos|idx|p)\s*\]\s*\)\s*\]/.test(codeNoComments);

  let writeLineIdx = -1;
  let shiftLeftLineIdx = -1;
  let hasWrongLeftShift = false;

  for (let k = 0; k < lines.length; k++) {
    const ln = lines[k];
    if (writeLineIdx === -1 && /tape\s*\[\s*(?:i|pos|idx|p)\s*\]\s*=\s*\w+/.test(ln)) {
      writeLineIdx = k;
    }
    if (/(?:i|pos|idx|p)\s*-=\s*1\b|(?:i|pos|idx|p)\s*=\s*(?:i|pos|idx|p)\s*-\s*1\b|(?:i|pos|idx|p)\s*\+=\s*-1\s+if\s+\w+\s*==\s*['"]L['"]/.test(ln)) {
      if (shiftLeftLineIdx === -1) shiftLeftLineIdx = k;
    }
    const mIfL = ln.match(/^([ \t]*)if\s+\w+\s*==\s*['"]L['"]\s*:(.*)$/);
    if (mIfL) {
      const baseIndent = mIfL[1].length;
      if (/(?:i|pos|idx|p)\s*\+=\s*1\b/.test(mIfL[2])) hasWrongLeftShift = true;
      for (let j = k + 1; j < lines.length; j++) {
        const sub = lines[j];
        if (!sub.trim()) continue;
        const ind = (sub.match(/^[ \t]*/) || [''])[0].length;
        if (ind <= baseIndent) break;
        if (/(?:i|pos|idx|p)\s*\+=\s*1\b/.test(sub)) hasWrongLeftShift = true;
      }
    }
  }

  const hasWrite = writeLineIdx !== -1;
  const hasLeftShift = shiftLeftLineIdx !== -1 && !hasWrongLeftShift;
  const writeBeforeShift = hasWrite && hasLeftShift && writeLineIdx < shiftLeftLineIdx;
  const loopOk = hasWhile && hasLookup && writeBeforeShift;

  const hasPrint = /print\s*\(/.test(codeNoComments);
  const hasSum = /sum\s*\(/.test(codeNoComments);
  const hasFilter = /isdigit\s*\(\s*\)|!=\s*['"](?:λ|_|\*|\s)['"]|replace\s*\(\s*['"](?:λ|_|\*|\s)['"]/.test(codeNoComments);
  const printOk = hasPrint && hasSum && hasFilter;

  return {
    blankChar,
    tapeOk,
    hasTapeInit,
    hasLambda,
    hasStartPos,
    rulesOk,
    parsedRules,
    rulesCount: presentKeys.length,
    missingKeys,
    loopOk,
    hasWhile,
    hasLookup,
    hasWrite,
    hasLeftShift,
    hasWrongLeftShift,
    writeBeforeShift,
    printOk,
    hasPrint,
    hasSum,
    hasFilter
  };
}

function evaluateLessonStep10Code(codeStr) {
  const src = String(codeStr || '');
  if (!src.trim()) {
    return { ok: false, text: 'SyntaxError: файл task_12.py пуст.', ms: '0.001 сек' };
  }

  const check = inspectLessonStep10Code(src);

  if (!check.tapeOk) {
    if (!check.hasTapeInit) {
      return { ok: false, text: "Задай список tape = ['λ'] + list('104' * 200) + ['λ']", ms: '0.001 сек' };
    }
    if (!check.hasLambda) {
      return { ok: false, text: "Добавь пустые клетки 'λ' по краям ленты.", ms: '0.001 сек' };
    }
    return { ok: false, text: "Задай старт справа: i, state = len(tape) - 1, 'q0'", ms: '0.001 сек' };
  }

  if (check.missingKeys.length > 0 && Object.keys(check.parsedRules).length < 4) {
    const prettyMissing = check.missingKeys.map(k => `('${k.replace('|', "', '")}')`).join(', ');
    return { ok: false, text: `В словаре rules не хватает: ${prettyMissing}`, ms: '0.002 сек' };
  }

  if (!check.hasWhile) {
    return { ok: false, text: "Добавь цикл while state != 'STOP':", ms: '0.002 сек' };
  }
  if (!check.hasLookup) {
    return { ok: false, text: 'Достань правило из словаря: rules[(state, tape[i])]', ms: '0.002 сек' };
  }
  if (check.hasWrongLeftShift) {
    return { ok: false, text: 'IndexError: при move == "L" индекс уменьшается (i -= 1).', ms: '0.002 сек' };
  }
  if (!check.hasWrite) {
    return { ok: false, text: 'Добавь запись в клетку: tape[i] = sym', ms: '0.002 сек' };
  }
  if (!check.hasLeftShift) {
    return { ok: false, text: 'Бесконечный цикл: добавь сдвиг влево (if move == "L": i -= 1).', ms: '> 2.0 сек' };
  }
  if (!check.writeBeforeShift) {
    return { ok: false, text: 'Запись tape[i] = sym должна стоять до сдвига индекса i.', ms: '0.002 сек' };
  }

  if (!check.hasPrint || !check.hasSum) {
    return { ok: false, text: 'Выведи сумму цифр через print(sum(...))', ms: '0.002 сек' };
  }
  if (!check.hasFilter) {
    return { ok: false, text: "ValueError на 'λ': добавь фильтр if c.isdigit()", ms: '0.002 сек' };
  }

  const codeNoComments = src.replace(/#.*$/gm, '');
  let baseStr = '104';
  let mult = 200;
  const repMatch = codeNoComments.match(/['"]([0-9]+)['"]\s*\*\s*(\d+)/);
  if (repMatch) {
    baseStr = repMatch[1];
    mult = Math.min(2000, Math.max(1, Number(repMatch[2])));
  } else {
    const plainMatch = codeNoComments.match(/list\s*\(\s*['"]([0-9]+)['"]\s*\)/);
    if (plainMatch) {
      baseStr = plainMatch[1];
      mult = 1;
    }
  }

  const blankSym = check.blankChar || 'λ';
  const tape = [blankSym, ...baseStr.repeat(mult).split(''), blankSym];
  let pos = tape.length - 1;
  let state = 'q0';
  let steps = 0;
  const maxSteps = tape.length * 4 + 50;

  while (state !== 'STOP') {
    if (steps++ > maxSteps) {
      return { ok: false, text: 'TimeoutError: машина не дошла до STOP — проверь переходы в rules.', ms: '> 2.0 сек' };
    }
    if (pos < 0 || pos >= tape.length) {
      return { ok: false, text: `IndexError: выход за границы ленты (pos = ${pos}).`, ms: '0.002 сек' };
    }
    const rule = check.parsedRules[`${state}|${tape[pos]}`];
    if (!rule) {
      return {
        ok: false,
        text: `KeyError: ('${state}', '${tape[pos]}') — добавь это правило из матрицы.`,
        ms: '0.002 сек'
      };
    }
    tape[pos] = rule.write;
    if (rule.move === 'L') pos -= 1;
    else if (rule.move === 'R') pos += 1;
    state = rule.next;
  }

  let total = 0;
  for (let k = 0; k < tape.length; k++) {
    const ch = tape[k];
    if (ch >= '0' && ch <= '9') total += Number(ch);
  }
  return { ok: true, text: String(total), ms: '0.003 сек' };
}

function syncLessonStep10Editor() {
  const ta = document.getElementById('ls-step10-textarea');
  const pre = document.getElementById('ls-step10-highlight');
  const gut = document.getElementById('ls-step10-gutter');
  if (!ta || !pre) return;
  const val = ta.value;
  pre.innerHTML = highlightPythonCode(val) + '\n';
  if (gut) {
    const cnt = Math.max(20, val.split('\n').length);
    gut.innerHTML = Array.from({ length: cnt }, (_, idx) => idx + 1).join('<br>');
    gut.scrollTop = ta.scrollTop;
  }
  pre.scrollTop = ta.scrollTop;
  pre.scrollLeft = ta.scrollLeft;

  const st = inspectLessonStep10Code(val);
  const map = [
    { id: 'ls-s10-chk-1', ok: st.tapeOk },
    { id: 'ls-s10-chk-2', ok: st.rulesOk, badge: `${st.rulesCount}/5` },
    { id: 'ls-s10-chk-3', ok: st.loopOk },
    { id: 'ls-s10-chk-4', ok: st.printOk }
  ];
  map.forEach((item, idx) => {
    const row = document.getElementById(item.id);
    if (!row) return;
    row.classList.toggle('is-done', item.ok);
    const dot = row.querySelector('.ls-fill-dot');
    if (dot) dot.textContent = item.ok ? '✓' : String(idx + 1);
    if (item.badge) {
      const cntEl = row.querySelector('.ls-s5-rules-cnt');
      if (cntEl) cntEl.textContent = item.badge;
    }
  });
}

// Fast smooth DOM update for L1 Step 1 manual joystick
function updateLessonStep1JoystickDOM() {
  if (currentLessonKey !== 'l1' || currentLessonStep !== 1) {
    renderLessonPlayer();
    return;
  }
  const carriage = document.getElementById('ls-s1-carriage');
  const cellsWrap = document.getElementById('ls-s1-cells');
  if (!carriage || !cellsWrap) {
    renderLessonPlayer();
    return;
  }
  const headSym = lsStep1Tape[lsStep1Pos];
  const isDigit = headSym >= '0' && headSym <= '9';
  const writtenSet = new Set(lsStep1Written);

  carriage.style.transform = `translateX(${lsStep1Pos * 100}%)`;
  const badge = document.getElementById('ls-s1-badge');
  if (badge) badge.textContent = `читает: ${headSym}`;

  Array.from(cellsWrap.children).forEach((cellEl, cIdx) => {
    const sym = lsStep1Tape[cIdx];
    cellEl.textContent = sym;
    const cls = ['ls-tape-cell'];
    if (sym === 'λ') cls.push('is-lambda');
    if (writtenSet.has(cIdx)) cls.push('is-written');
    if (cIdx === lsStep1Pos) cls.push('is-active');
    cellEl.className = cls.join(' ');
  });

  const leftBtn = document.querySelector('[data-action="ls-s1-left"]');
  const rightBtn = document.querySelector('[data-action="ls-s1-right"]');
  const incBtn = document.querySelector('[data-action="ls-s1-inc"]');
  if (leftBtn) leftBtn.disabled = lsStep1Pos <= 0;
  if (rightBtn) rightBtn.disabled = lsStep1Pos >= lsStep1Tape.length - 1;
  if (incBtn) {
    incBtn.disabled = !isDigit;
    incBtn.textContent = isDigit ? `Записать ${Number(headSym) === 9 ? 0 : Number(headSym) + 1}` : 'Пустая клетка λ';
  }

  const q1 = document.getElementById('ls-s1-q1');
  const q2 = document.getElementById('ls-s1-q2');
  if (q1) {
    q1.classList.toggle('is-done', lsStep1DidWrite7);
    const d1 = q1.querySelector('.ls-fill-dot');
    if (d1) d1.textContent = lsStep1DidWrite7 ? '✓' : '1';
  }
  if (q2) {
    q2.classList.toggle('is-done', lsStep1DidMoveTo2);
    const d2 = q2.querySelector('.ls-fill-dot');
    if (d2) d2.textContent = lsStep1DidMoveTo2 ? '✓' : '2';
  }

  const doneBox = document.getElementById('ls-s1-bridge');
  if (doneBox) doneBox.classList.toggle('hidden', !isStep1AnatomyDone());
}

// L2 Step 8 hover spotlight
function setLessonStep11HoverLines(linesCsv) {
  const activeStr = linesCsv || (l2Step8PinnedId
    ? (lessonStep10Map.find(m => m.id === l2Step8PinnedId)?.lines || []).join(',')
    : '');
  const set = new Set(activeStr ? activeStr.split(',').map(Number) : []);
  document.querySelectorAll('#ls-step11-code .ls-ide-line').forEach(el => {
    const ln = Number(el.dataset.ln);
    el.classList.toggle('is-map-hl', set.size > 0 && set.has(ln));
    el.classList.toggle('is-map-dim', set.size > 0 && !set.has(ln));
  });
}

// ---------------------------------------------------------------------
// GROWING FILE STRIP HELPER FOR LESSON 2 (solve_12.py · 1/4 -> 4/4)
// ---------------------------------------------------------------------
function renderGrowingFileStripHtml(activeBlock, doneCount) {
  const blocks = [
    { num: 1, name: '1. Лента tape' },
    { num: 2, name: '2. Словарь rules' },
    { num: 3, name: '3. Цикл while' },
    { num: 4, name: '4. Вывод ответа' }
  ];
  return `
    <div class="ls-grow-strip" aria-label="Сборка файла solve_12.py">
      <span class="ls-grow-file mono">solve_12.py</span>
      <div class="ls-grow-pills">
        ${blocks.map(b => {
    const isDone = b.num <= doneCount;
    const isCurr = b.num === activeBlock;
    const cls = ['ls-grow-pill'];
    if (isDone) cls.push('is-done');
    else if (isCurr) cls.push('is-active');
    return `<span class="${cls.join(' ')}">${isDone ? '✓ ' : ''}${b.name}</span>`;
  }).join('')}
      </div>
    </div>
  `;
}

// ---------------------------------------------------------------------
// LESSON 1 (l1): LOGIC & ANALYTICAL INVARIANT (6 STEPS, ZERO PYTHON)
// ---------------------------------------------------------------------
function renderLesson1Flow(stepAnimCls, fbAnimCls) {
  let headTitle = '';
  let headSub = '';
  let bodyHtml = '';
  let nextLabel = 'Дальше →';

  // ==================== L1 STEP 1: ANATOMY + MANUAL JOYSTICK ====================
  if (currentLessonStep === 1) {
    const headSym = lsStep1Tape[lsStep1Pos];
    const isDigit = headSym >= '0' && headSym <= '9';
    const writtenSet = new Set(lsStep1Written);
    const done = isStep1AnatomyDone();

    headTitle = 'Как устроена Машина Тьюринга';
    headSub = 'Это исполнитель с лентой клеток и подвижной головкой. Попробуй управлять головкой вручную, чтобы понять её действия.';

    bodyHtml = `
      <div class="ls-surface-card">
        <div class="ls-card-head">
          <div class="ls-inline-legend ls-legend-bare">
            <span class="ls-inline-leg-item"><span class="ls-inline-leg-key mono">λ</span><span>пустая клетка по краям</span></span>
            <span class="ls-inline-leg-item"><span class="ls-inline-leg-key mono">← ✎ →</span><span>головка: читает, пишет, шагает</span></span>
          </div>
          <button type="button" class="ls-tour-replay" data-action="ls-s1-reset">Сбросить</button>
        </div>

        <div class="ls-infinite-tape">
          <span class="ls-tape-edge mono" aria-hidden="true">…</span>
          <div class="ls-tape-wrap ls-tape-in-inf">
            <div id="ls-s1-carriage" class="ls-head-carriage" style="transform: translateX(${lsStep1Pos * 100}%);">
              <span id="ls-s1-badge" class="ls-head-badge">читает: ${headSym}</span>
              <span class="ls-head-stem"></span>
            </div>
            <div id="ls-s1-cells" class="ls-tape-cells">
              ${lsStep1Tape.map((sym, cIdx) => {
      const cls = ['ls-tape-cell'];
      if (sym === 'λ') cls.push('is-lambda');
      if (writtenSet.has(cIdx)) cls.push('is-written');
      if (cIdx === lsStep1Pos) cls.push('is-active');
      return `<div class="${cls.join(' ')}">${sym}</div>`;
    }).join('')}
            </div>
          </div>
          <span class="ls-tape-edge mono" aria-hidden="true">…</span>
        </div>

        <div class="ls-sim-controls">
          <button type="button" class="ws-key ws-key-outline" ${lsStep1Pos <= 0 ? 'disabled' : ''} data-action="ls-s1-left">← Шаг влево</button>
          <button type="button" class="ws-key ws-key-primary" ${!isDigit ? 'disabled' : ''} data-action="ls-s1-inc">
            ${isDigit ? `Записать ${Number(headSym) === 9 ? 0 : Number(headSym) + 1}` : 'Пустая клетка λ'}
          </button>
          <button type="button" class="ws-key ws-key-outline" ${lsStep1Pos >= lsStep1Tape.length - 1 ? 'disabled' : ''} data-action="ls-s1-right">Шаг вправо →</button>
        </div>

        <div class="ls-quest-row ls-mt-14">
          <div id="ls-s1-q1" class="ls-fill-chk ${lsStep1DidWrite7 ? 'is-done' : ''}">
            <span class="ls-fill-dot">${lsStep1DidWrite7 ? '✓' : '1'}</span>
            <span>Замени <code>7</code> на <code>8</code> кнопкой записи</span>
          </div>
          <div id="ls-s1-q2" class="ls-fill-chk ${lsStep1DidMoveTo2 ? 'is-done' : ''}">
            <span class="ls-fill-dot">${lsStep1DidMoveTo2 ? '✓' : '2'}</span>
            <span>Сдвинь головку влево на <code>2</code></span>
          </div>
        </div>

        <div id="ls-s1-bridge" class="ls-feedback-card is-ok ls-mt-12 ${done ? '' : 'hidden'}">
          Готово. На ЕГЭ цифр в ленте около 1000 — вместо ручных кнопок роботу дают таблицу команд.
        </div>
      </div>
    `;
  }

  // ==================== L1 STEP 2: 3-PHASE ANIMATED TABLE + 1 MOVE ====================
  else if (currentLessonStep === 2) {
    const curFrame = lessonSimMain.frames[lsStep2Frame];
    const nextFrame = lessonSimMain.frames[Math.min(lessonSimMain.frames.length - 1, lsStep2Frame + 1)];
    const activeRuleId = curFrame.ruleId;
    const activeRule = lessonSimMain.rules.find(r => r.id === activeRuleId);

    const displayTape = (lsStep2Phase === 'write' || lsStep2Phase === 'move') ? nextFrame.tape : curFrame.tape;
    const displayWritten = new Set((lsStep2Phase === 'write' || lsStep2Phase === 'move') ? nextFrame.written : curFrame.written);
    const displayPos = curFrame.pos;
    const headSym = displayTape[displayPos];

    let livePhaseNote = `Головка в режиме <code>${curFrame.state}</code> на цифре <code>${curFrame.tape[curFrame.pos]}</code> — нажми «Показать 1 ход», чтобы увидеть 3 фазы.`;
    if (lsStep2Phase === 'lookup' && activeRule) {
      livePhaseNote = `<strong>Фаза 1 · Читаю:</strong> пара <code>(${activeRule.cond})</code> совпала с синей строкой таблицы.`;
    } else if (lsStep2Phase === 'write' && activeRule) {
      livePhaseNote = `<strong>Фаза 2 · Пишу:</strong> столбец «Пишем» заменяет клетку на <code>${activeRule.write}</code> прямо на месте.`;
    } else if (lsStep2Phase === 'move' && activeRule) {
      livePhaseNote = `<strong>Фаза 3 · Сдвигаю:</strong> команда <code>${activeRule.move} ←</code> переносит головку на соседнюю клетку влево.`;
    }

    headTitle = 'Как автомат читает таблицу команд';
    headSub = 'На каждом шаге робот ищет в таблице пару (режим, символ под головкой) и выполняет 3 действия строго по порядку.';

    bodyHtml = `
      <div class="ls-surface-card">
        <div class="ls-phase-strip" aria-label="3 фазы одного хода">
          <div class="ls-phase-pill ${lsStep2Phase === 'lookup' ? 'is-active is-blue' : ''}">
            <span class="ls-phase-num mono">1</span>
            <span>Читаю (режим, симв.)</span>
          </div>
          <span class="ls-phase-arr" aria-hidden="true">→</span>
          <div class="ls-phase-pill ${lsStep2Phase === 'write' ? 'is-active is-emerald' : ''}">
            <span class="ls-phase-num mono">2</span>
            <span>Пишу в клетку</span>
          </div>
          <span class="ls-phase-arr" aria-hidden="true">→</span>
          <div class="ls-phase-pill ${lsStep2Phase === 'move' ? 'is-active is-blue' : ''}">
            <span class="ls-phase-num mono">3</span>
            <span>Сдвигаю головку</span>
          </div>
        </div>

        <div class="ls-tape-wrap ls-mt-12">
          <div id="ls-s2-carriage" class="ls-head-carriage" style="transform: translateX(${displayPos * 100}%);">
            <span class="ls-head-badge ${lsStep2Phase === 'lookup' ? 'is-pulse-ring' : ''}">${curFrame.state} · ${headSym}</span>
            <span class="ls-head-stem"></span>
          </div>
          <div class="ls-tape-cells">
            ${displayTape.map((sym, cIdx) => {
      const cls = ['ls-tape-cell'];
      if (sym === 'λ') cls.push('is-lambda');
      if (displayWritten.has(cIdx)) cls.push('is-written');
      if (cIdx === displayPos) {
        cls.push(lsStep2Phase === 'write' ? 'is-write-flash' : 'is-active');
      }
      return `<div class="${cls.join(' ')}">${sym}</div>`;
    }).join('')}
          </div>
        </div>

        ${!lsStep2DemoDone ? `
          <div class="ls-step-caption">${livePhaseNote}</div>
          <div class="ls-sim-controls">
            <button type="button" class="ws-key ws-key-primary" ${lsStep2Animating ? 'disabled' : ''} data-action="ls-s2-play-demo">
              ${lsStep2Animating ? 'Выполняется ход...' : 'Показать 1 ход ▶'}
            </button>
          </div>
        ` : (!lsStep2UserDone ? `
          <div class="ls-tour-inline-bar is-interactive ls-mt-14${fbAnimCls}">
            <div class="ls-tour-inline-top">
              <span class="ls-tour-inline-text">Твой ход: головка на <code>2</code> в режиме <code>q1</code>. Что сделает синяя строка <code>(q1, 2)</code>?</span>
              <button type="button" class="ls-tour-replay" ${lsStep2Animating ? 'disabled' : ''} data-action="ls-s2-replay">Повтор</button>
            </div>
            <div class="ls-robot-opts">
              <button type="button" class="ls-robot-btn" ${lsStep2Animating ? 'disabled' : ''} data-action="ls-s2-user-move" data-pick="ok">Запишет 3 и шагнёт влево ←</button>
              <button type="button" class="ls-robot-btn" ${lsStep2Animating ? 'disabled' : ''} data-action="ls-s2-user-move" data-pick="keep">Оставит 2 и шагнёт влево ←</button>
              <button type="button" class="ls-robot-btn" ${lsStep2Animating ? 'disabled' : ''} data-action="ls-s2-user-move" data-pick="right">Запишет 3 и шагнёт вправо →</button>
            </div>
            ${lsStep2UserErr ? `<div class="ls-robot-err">${esc(lsStep2UserErr)}</div>` : ''}
          </div>
        ` : `
          <div class="ls-feedback-card is-ok ls-mt-14${fbAnimCls}">
            <strong>Верно.</strong> По строке <code>(q1, 2) → 3, L ←, q1</code> робот сначала записал <code>3</code>, затем сдвинулся влево на <code>0</code>.
            <button type="button" class="ls-link-btn ls-ml-8" data-action="ls-s2-replay">Повторить</button>
          </div>
        `)}

        <div class="ls-rules-wrap ls-mt-14">
          <table class="ls-rules-table">
            <thead>
              <tr>
                <th class="col-cond">1. Если (режим, симв.)</th>
                <th class="col-arrow" aria-hidden="true">→</th>
                <th>2. Пишем</th>
                <th>3. Сдвиг</th>
                <th>Новый режим</th>
              </tr>
            </thead>
            <tbody>
              ${lessonSimMain.rules.map(rule => {
      const active = rule.id === activeRuleId;
      const moveTxt = rule.move === 'L' ? 'L ←' : (rule.move === 'R' ? 'R →' : 'S (стоп)');
      return `
                  <tr class="${active ? 'is-active' : 'is-muted'}">
                    <td class="col-cond ${active && lsStep2Phase === 'lookup' ? 'is-col-hit-blue' : ''}"><span class="ls-rule-cond">${rule.cond}</span></td>
                    <td class="col-arrow" aria-hidden="true">→</td>
                    <td class="${active && lsStep2Phase === 'write' ? 'is-col-hit-emerald' : ''}">${rule.write}</td>
                    <td class="${active && lsStep2Phase === 'move' ? 'is-col-hit-blue' : ''}">${moveTxt}</td>
                    <td>${rule.next}</td>
                  </tr>
                `;
    }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ==================== L1 STEP 3: MODES q0 / q1 & COMMAND S TRAP ====================
  else if (currentLessonStep === 3) {
    const answered = step3TrapChoice !== null;
    const isOk = step3TrapChoice === '2';

    headTitle = 'Режимы q0, q1 и остановка STOP';
    headSub = 'Если бы режим был один, автомат выключился бы сразу на правой пустой клетке λ и не зашёл бы в число — поэтому q0 нужен только для входа внутрь.';

    bodyHtml = `
      <div class="ls-surface-card">
        <div class="ls-card-head">
          <span class="ls-card-title">${answered ? 'Лента после STOP (итог: 13138)' : 'За 1 шаг до остановки (число 2027 стало 3138)'}</span>
          <span class="ls-card-meta">${answered ? 'STOP' : 'Активно: (q1, λ)'}</span>
        </div>

        <div class="ls-mini-tape-strip ls-mt-12 mono">
          <span class="ls-mini-cell ${answered ? 'is-written' : 'is-start'}">${answered ? '1 <sub>STOP</sub>' : 'λ <sub>q1</sub>'}</span>
          <span class="ls-mini-cell is-written">3</span>
          <span class="ls-mini-cell is-written">1</span>
          <span class="ls-mini-cell is-written">3</span>
          <span class="ls-mini-cell is-written">8</span>
          <span class="ls-mini-cell is-lambda">λ</span>
        </div>

        <div class="ls-mode-compare ls-mt-14">
          <div class="ls-mc-item">
            <span class="ls-mc-badge mono">q0, λ → λ, L ←, q1</span>
            <span class="ls-mc-desc">На старте справа: пустая <code>λ</code> запускает головку внутрь числа.</span>
          </div>
          <div class="ls-mc-item is-active">
            <span class="ls-mc-badge mono">q1, λ → 1, S (стоп), STOP</span>
            <span class="ls-mc-desc">На финише слева: та же <code>λ</code>, но в режиме <code>q1</code> — срабатывает стоп.</span>
          </div>
        </div>

        <div class="ls-task-q ls-mt-14">Сколько всего единиц окажется на ленте после остановки?</div>
        <div class="ls-quiz-grid ls-mt-12">
          ${['0', '1', '2', '3'].map(v => {
      const cls = ['ls-quiz-btn'];
      if (answered && v === '2') cls.push('is-correct');
      else if (answered && step3TrapChoice === v && v !== '2') cls.push('is-wrong');
      return `<button type="button" class="${cls.join(' ')}" data-action="ls-step3-trap" data-val="${v}">${v}</button>`;
    }).join('')}
        </div>

        ${answered ? `
          <div class="ls-feedback-card ${isOk ? 'is-ok' : 'is-err'} ls-mt-12${fbAnimCls}">
            <strong>${isOk ? 'Верно — две единицы.' : 'Правильный ответ: 2.'}</strong>
            Команда остановки <code>S</code> сначала записывает <code>1</code> в левую <code>λ</code>, и только потом выключает автомат. Итог: <code>13138</code>.
          </div>
        ` : ''}
      </div>
    `;
  }

  // ==================== L1 STEP 4: READING 2D FIPI MATRIX AS AN ALGORITHM ====================
  else if (currentLessonStep === 4) {
    const activeColIdx = l1Step4ActiveCol === 'q0' ? 0 : 1;
    const picked = lesson1Step4Options.find(o => o.id === l1Step4Choice);

    headTitle = 'Как читать 2D-матрицу ФИПИ глазами';
    headSub = 'На ЕГЭ правила дают не списком, а сеткой: столбец — режим, строка — символ. Ниже та же самая машина из шагов 2–3.';

    bodyHtml = `
      <div class="ls-surface-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Матрица ФИПИ (кликни по режиму ниже, чтобы подсветить столбец)</span>
          <span class="ls-card-meta">столбец = роль режима</span>
        </div>

        <div class="ls-matrix-wrap ls-mt-12">
          <table class="ls-matrix-table mono">
            <thead>
              <tr>
                <th class="ls-mx-corner">символ \\ режим</th>
                ${lesson2027FipiMatrix.cols.map((col, cIdx) => `
                  <th class="${cIdx === activeColIdx ? 'is-target-axis' : ''}">${col}</th>
                `).join('')}
              </tr>
            </thead>
            <tbody>
              ${lesson2027FipiMatrix.rows.map(row => `
                <tr>
                  <th>${row.sym}</th>
                  ${row.cells.map((cell, cIdx) => {
      const isEmpty = cell === '—';
      const isColActive = cIdx === activeColIdx && !isEmpty;
      return `<td class="${isColActive ? 'is-col-focus' : (isEmpty ? 'is-empty-cell' : '')}">${cell}</td>`;
    }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="ls-role-cards ls-mt-14">
          ${lesson1Step4Roles.map(role => {
      const active = role.state === l1Step4ActiveCol;
      return `
              <button type="button" class="ls-role-card ${active ? 'is-active' : ''}" data-action="ls-l1-s4-col" data-col="${role.state}">
                <span class="ls-role-title">${esc(role.title)}</span>
                <span class="ls-role-desc">${esc(role.desc)}</span>
              </button>
            `;
    }).join('')}
        </div>

        <div class="ls-task-q ls-mt-14">Теперь без пошагового прогона: во что эта матрица превратит число <code>207</code>?</div>
        <div class="ls-quiz-grid ls-mt-12">
          ${lesson1Step4Options.map(opt => {
      const cls = ['ls-quiz-btn', 'mono'];
      if (picked && opt.ok) cls.push('is-correct');
      else if (picked && l1Step4Choice === opt.id && !opt.ok) cls.push('is-wrong');
      return `<button type="button" class="${cls.join(' ')}" data-action="ls-l1-s4-ans" data-val="${opt.id}">${opt.label}</button>`;
    }).join('')}
        </div>

        ${picked ? `
          <div class="ls-feedback-card ${picked.ok ? 'is-ok' : 'is-err'} ls-mt-12${fbAnimCls}">
            ${esc(picked.fb)}
          </div>
        ` : ''}
      </div>
    `;
  }

  // ==================== L1 STEP 5: ANALYTICAL INVARIANT ON 1000 SYMBOLS ====================
  else if (currentLessonStep === 5) {
    const preset = lesson1Step5Presets.find(p => p.id === l1Step5PresetId) || lesson1Step5Presets[0];
    const changedSet = new Set(preset.changed);
    const picked = lesson1Step5Options.find(o => o.id === l1Step5Choice);

    headTitle = 'Аналитическое решение на 1000 символах';
    headSub = 'В заданиях с неизвестным порядком символов компьютер не переберёт все варианты — тестируем короткие строки и выводим правило.';

    bodyHtml = `
      <div class="ls-surface-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Новая матрица: посмотри, как она меняет короткую строку</span>
          <span class="ls-card-meta">старт: правая λ в q0</span>
        </div>

        <div class="ls-matrix-wrap ls-mt-12">
          <table class="ls-matrix-table mono">
            <thead>
              <tr>
                <th class="ls-mx-corner">символ \\ режим</th>
                ${lesson1Step5Matrix.cols.map(col => `<th>${col}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${lesson1Step5Matrix.rows.map(row => `
                <tr>
                  <th>${row.sym}</th>
                  ${row.cells.map(cell => `<td class="${cell === '—' ? 'is-empty-cell' : ''}">${cell}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="ls-lab-bar ls-mt-14">
          <span class="ls-lab-label">Тест на 4 символах:</span>
          <div class="ls-lab-presets" role="group" aria-label="Короткие примеры для проверки">
            ${lesson1Step5Presets.map(p => `
              <button type="button" class="ls-lab-preset mono ${p.id === preset.id ? 'is-active' : ''}" data-action="ls-l1-s5-preset" data-preset="${p.id}">${p.label}</button>
            `).join('')}
          </div>
        </div>

        <div class="ls-io-compare ls-mt-12">
          <div class="ls-io-row">
            <span class="ls-io-tag">Вход</span>
            <div class="ls-mini-tape-strip mono">
              ${preset.before.map(ch => `<span class="ls-mini-cell ${ch === 'λ' ? 'is-lambda' : ''}">${ch}</span>`).join('')}
            </div>
            <span class="ls-io-stat mono">единиц: ${preset.onesBefore}</span>
          </div>
          <div class="ls-io-row">
            <span class="ls-io-tag is-out">Выход</span>
            <div class="ls-mini-tape-strip mono">
              ${preset.after.map((ch, idx) => `<span class="ls-mini-cell ${ch === 'λ' ? 'is-lambda' : (changedSet.has(idx) ? 'is-written' : '')}">${ch}</span>`).join('')}
            </div>
            <span class="ls-io-stat is-out mono">единиц: ${preset.onesAfter}</span>
          </div>
        </div>

        <div class="ls-step-caption">${esc(preset.note)}</div>

        <div class="ls-task-q ls-mt-14">
          Шаг 1 · Вывод по примерам: чтобы машина перекрасила максимум нулей в единицы, куда поставить все 600 нулей?
        </div>
        <div class="ls-strat-case-btns ls-mt-12">
          <button type="button" class="ls-quiz-btn ${l1Step5DirChoice === 'left' ? 'is-wrong' : ''}" data-action="ls-l1-s5-dir" data-dir="left">Слева от единиц (00…011…1)</button>
          <button type="button" class="ls-quiz-btn ${l1Step5DirChoice === 'right' ? 'is-correct' : (l1Step5DirChoice === 'left' ? 'is-correct' : '')}" data-action="ls-l1-s5-dir" data-dir="right">Справа от единиц (11…100…0)</button>
        </div>
        ${l1Step5DirChoice ? `
          <div class="ls-feedback-card ${l1Step5DirChoice === 'right' ? 'is-ok' : 'is-err'} ls-mt-12${fbAnimCls}">
            ${l1Step5DirChoice === 'right'
              ? '<strong>Верно.</strong> Головка идёт справа налево и останавливается на первой же единице — значит все 600 нулей ставим справа от единиц.'
              : '<strong>Наоборот — справа.</strong> Головка идёт справа налево: если поставить единицы справа (как в примере <code>0001</code>), машина выключится сразу на первом шаге.'}
          </div>
        ` : ''}

        <div class="ls-task-q ls-mt-14">
          Шаг 2 · Задача ЕГЭ: на ленте <strong>600 нулей и 400 единиц</strong>. Ставим нули справа — сколько единиц останется после остановки?
        </div>

        <div class="ls-quiz-grid ls-mt-12">
          ${lesson1Step5Options.map(opt => {
      const cls = ['ls-quiz-btn', 'mono'];
      if (picked && opt.ok) cls.push('is-correct');
      else if (picked && l1Step5Choice === opt.id && !opt.ok) cls.push('is-wrong');
      return `<button type="button" class="${cls.join(' ')}" data-action="ls-l1-s5-ans" data-val="${opt.id}">${opt.label}</button>`;
    }).join('')}
        </div>

        ${picked ? `
          <div class="ls-feedback-card ${picked.ok ? 'is-ok' : 'is-err'} ls-mt-12${fbAnimCls}">
            ${esc(picked.fb)}
          </div>
        ` : ''}
      </div>
    `;
  }

  // ==================== L1 STEP 6: STRATEGY — LOGIC VS PYTHON ====================
  else if (currentLessonStep === 6) {
    headTitle = 'Когда решать логикой, а когда Python';
    headSub = 'На КЕГЭ сильнее всего работает связка: аналитика для неизвестного порядка и короткий симулятор Python для длинных прогонов и разведки.';
    nextLabel = 'К Уроку 2 · Python →';

    bodyHtml = `
      <div class="ls-strategy-grid">
        <div class="ls-surface-card ls-strat-card">
          <span class="ls-strat-tag is-blue">Логикой (аналитически)</span>
          <ul class="ls-strat-list">
            <li>Порядок символов неизвестен (1000 нулей/единиц, найти <code>min</code> или <code>max</code>)</li>
            <li>1–2 простых прохода, где суть таблицы видна за 30 секунд</li>
            <li>Обратная задача, где формула очевидна после 2–3 коротких примеров</li>
          </ul>
        </div>
        <div class="ls-surface-card ls-strat-card">
          <span class="ls-strat-tag is-emerald">Кодом (симулятор Python)</span>
          <ul class="ls-strat-list">
            <li>Конкретная длинная строка (<code>200 × '104'</code>), нужно точно посчитать итог</li>
            <li>Сложная таблица с откатами вправо/влево и переносами разрядов</li>
            <li>Разведка: прогнать все строки длины 4–5, чтобы увидеть закономерность</li>
          </ul>
        </div>
      </div>

      <div class="ls-surface-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Быстрая проверка: какой способ выбрать?</span>
          <span class="ls-card-meta">2 реальных условия ЕГЭ</span>
        </div>

        <div class="ls-strat-cases ls-mt-12">
          ${lesson1Step6Cases.map((c, idx) => {
      const picked = l1Step6Answers[c.id] || null;
      const isOk = picked === c.correct;
      return `
              <div class="ls-strat-case">
                <div class="ls-strat-case-q"><span class="mono ls-strat-num">0${idx + 1}</span><span>${esc(c.text)}</span></div>
                <div class="ls-strat-case-btns">
                  <button type="button" class="ls-quiz-btn ${picked === 'logic' ? (c.correct === 'logic' ? 'is-correct' : 'is-wrong') : (picked && c.correct === 'logic' ? 'is-correct' : '')}" data-action="ls-l1-s6-pick" data-case="${c.id}" data-val="logic">Решать логикой</button>
                  <button type="button" class="ls-quiz-btn ${picked === 'python' ? (c.correct === 'python' ? 'is-correct' : 'is-wrong') : (picked && c.correct === 'python' ? 'is-correct' : '')}" data-action="ls-l1-s6-pick" data-case="${c.id}" data-val="python">Написать Python</button>
                </div>
                ${picked ? `<div class="ls-strat-case-fb ${isOk ? 'is-ok' : 'is-err'}">${esc(isOk ? c.fbOk : c.fbErr)}</div>` : ''}
              </div>
            `;
    }).join('')}
        </div>
      </div>
    `;
  }

  const totalSteps = LESSON12_CATALOG.l1.totalSteps;
  return `
    <main class="ls-flow-scroll" aria-label="Рабочий поток Урока 1">
      <div class="ls-flow-col${stepAnimCls}">
        <div class="ls-flow-head">
          <h1 class="ls-flow-title">${headTitle}</h1>
          <p class="ls-flow-sub">${headSub}</p>
        </div>
        <div class="ls-flow-body">
          ${bodyHtml}
        </div>
      </div>
    </main>

    <footer class="ls-bottom-bar">
      <div class="ls-bottom-inner">
        <button type="button" class="ws-key ws-key-outline" ${currentLessonStep === 1 ? 'disabled' : ''} data-action="lesson-step" data-step="${Math.max(1, currentLessonStep - 1)}">
          ← Назад
        </button>
        ${currentLessonStep < totalSteps
      ? `<button type="button" class="ws-key ws-key-primary" data-action="lesson-step" data-step="${currentLessonStep + 1}">${nextLabel}</button>`
      : `<button type="button" class="ws-key ws-key-primary" data-action="ls-switch-lesson" data-lesson="l2">${nextLabel}</button>`}
      </div>
    </footer>
  `;
}

// ---------------------------------------------------------------------
// LESSON 2 (l2): GROWING FILE solve_12.py (2027) -> SPLIT IDE (104*200)
// ---------------------------------------------------------------------
function renderLesson2Flow(stepAnimCls, fbAnimCls) {
  let headTitle = '';
  let headSub = '';
  let bodyHtml = '';
  let nextLabel = 'Дальше →';

  // ==================== L2 STEP 1: BLOCK 1/4 — LIST tape (2027) ====================
  if (currentLessonStep === 1) {
    const picked = lesson2Step1DataOptions.find(o => o.id === l2Step1Choice);
    headTitle = 'Блок 1/4: лента tape и старт головки';
    headSub = 'Переведём знакомую задачу 2027 в один скрипт solve_12.py за 4 блока. Строку в Python менять нельзя, поэтому используем список (на ЕГЭ вместо λ часто пишут _ — так быстрее печатать).';

    bodyHtml = `
      ${renderGrowingFileStripHtml(1, l2Step1Solved ? 1 : 0)}

      <div class="ls-surface-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Лента для числа 2027 в памяти Python</span>
          <span class="ls-card-meta">старт: i = len(tape) - 1 = 5</span>
        </div>

        <div class="ls-index-diagram mono ls-mt-12">
          ${['λ', '2', '0', '2', '7', 'λ'].map((ch, idx) => `
            <div class="ls-idx-col ${idx === 5 ? 'is-start' : ''}">
              <span class="ls-idx-box ${ch === 'λ' ? 'is-lambda' : ''}">${ch}</span>
              <span class="ls-idx-label">tape[${idx}]</span>
              ${idx === 5 ? '<span class="ls-idx-pin">↑ i = 5</span>' : '<span class="ls-idx-pin"></span>'}
            </div>
          `).join('')}
        </div>
      </div>

      <div class="ls-task-q">Выбери верный Блок 1 (список tape с пустыми λ и старт на правой λ):</div>

      <div class="ls-code-opts">
        ${lesson2Step1DataOptions.map(opt => {
      const cls = ['ls-code-opt'];
      if (l2Step1Choice === opt.id && opt.ok) cls.push('is-ok');
      else if (l2Step1Choice === opt.id && !opt.ok) cls.push('is-err');
      else if (l2Step1Solved && opt.ok) cls.push('is-ok');
      return `
            <button type="button" class="${cls.join(' ')}" data-action="ls-l2-s1-data" data-opt="${opt.id}">
              <pre class="ls-code-opt-pre">${highlightPythonCode(opt.code)}</pre>
            </button>
          `;
    }).join('')}
      </div>

      ${picked ? `
        <div class="ls-feedback-card ${picked.ok ? 'is-ok' : 'is-err'}${fbAnimCls}">
          ${esc(picked.fb)}
        </div>
      ` : ''}
    `;
  }

  // ==================== L2 STEP 2: BLOCK 2/4 — 2D MATRIX 2027 -> rules ====================
  else if (currentLessonStep === 2) {
    headTitle = 'Блок 2/4: матрица ФИПИ → словарь rules';
    headSub = 'Блок 1 уже лежит вверху файла solve_12.py. Теперь перенесём знакомую матрицу задачи 2027 в словарь rules.';

    bodyHtml = `
      ${renderGrowingFileStripHtml(2, l2Step2RuleSolved ? 2 : 1)}

      <div class="ls-surface-card">
        <div class="ls-matrix-wrap">
          <table class="ls-matrix-table mono">
            <thead>
              <tr>
                <th class="ls-mx-corner">символ \\ режим</th>
                ${lesson2027FipiMatrix.cols.map((col, cIdx) => `<th class="${cIdx === 1 ? 'is-target-axis' : ''}">${col}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${lesson2027FipiMatrix.rows.map(row => `
                <tr>
                  <th class="${row.targetCol !== undefined ? 'is-target-axis' : ''}">${row.sym}</th>
                  ${row.cells.map((cell, cIdx) => {
      const isTarget = row.targetCol === cIdx;
      const isEmpty = cell === '—';
      return `<td class="${isTarget ? 'is-target-cell' : (isEmpty ? 'is-empty-cell' : '')}">${cell}</td>`;
    }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="ls-mx-formula mono ls-mt-12">
          <span class="ls-mx-pill-k">(q1, λ) → ключ ('q1', 'λ')</span>
          <span aria-hidden="true">:</span>
          <span class="ls-mx-pill-v">1, S, STOP → ('1', 'S', 'STOP')</span>
        </div>
        <div class="ls-step-caption ls-mt-12">
          Как читать словарь: слева от <code>:</code> — пара <code>(режим, что под головкой)</code>, справа — три результата <code>(что пишем, куда шаг, новый режим)</code>. Вместо <code>λ</code> можно вводить <code>_</code> или нажать кнопку <code>λ</code>.
        </div>
      </div>

      <div class="ls-ide">
        <div class="ls-ide-head ls-ide-head-compact">
          <span class="ls-ide-filename">solve_12.py · допиши выделенную клетку (q1, λ)</span>
          <div class="ls-ide-actions">
            <button type="button" class="ls-ide-ghost-btn mono" data-action="ls-l2-s2-lambda" title="Вставить символ λ в поле">λ</button>
            <button type="button" class="ls-ide-ghost-btn" data-action="ls-l2-s2-hint">${l2Step2RuleHintOpen ? 'Скрыть' : 'Подсказка'}</button>
            <button type="button" class="ls-ide-ghost-btn" data-action="ls-l2-s2-fill">Пример</button>
          </div>
        </div>
        <div class="ls-collapsed-code mono">
          <span class="ls-cc-badge">✓ Блок 1</span>
          <span class="ls-cc-line">tape = ['λ'] + list('2027') + ['λ']; i, state = len(tape) - 1, 'q0'</span>
        </div>
        <div class="ls-inline-builder-body">
          <pre class="ls-inline-code-pre">${highlightPythonCode(lesson2Step2RuleBuilder.prefixCode)}</pre>
          <div class="ls-inline-input-row">
            <input id="ls-l2-s2-input" type="text" class="ls-answer-input ls-rule-input"
              placeholder="${esc(lesson2Step2RuleBuilder.placeholder)}"
              value="${esc(l2Step2RuleVal)}"
              data-input="ls-l2-s2-rule" />
            <button type="button" class="ws-key ws-key-primary" data-action="ls-l2-s2-check">Проверить</button>
          </div>
          <pre class="ls-inline-code-pre">}</pre>
        </div>
      </div>

      ${l2Step2RuleHintOpen ? `
        <div class="ls-feedback-card is-info fade-in">${esc(lesson2Step2RuleBuilder.hint)}</div>
      ` : ''}

      ${l2Step2RuleSolved ? `
        <div class="ls-feedback-card is-ok${fbAnimCls}">
          <strong>Верно.</strong> Блок 2 готов: все 5 правил матрицы 2027 лежат в словаре <code>rules</code>.
        </div>
      ` : l2Step2RuleErr ? `
        <div class="ls-feedback-card is-err${fbAnimCls}">${esc(l2Step2RuleErr)}</div>
      ` : ''}
    `;
  }

  // ==================== L2 STEP 3: SYNCED TRACE OF solve_12.py ====================
  else if (currentLessonStep === 3) {
    const maxIdx = lesson2Step3TraceFrames.length - 1;
    const frame = lesson2Step3TraceFrames[l2Step3Idx];
    const isHalted = frame.state === 'STOP';
    const writtenSet = new Set(frame.written);
    const activeSet = new Set(frame.activeLines);
    const pred = getActiveL2Step3Prediction();
    const nextBlocked = isL2Step3NextBlocked();

    headTitle = 'Как цикл while работает с tape и rules';
    headSub = 'Перед сборкой цикла посмотри вживую, как наш список tape и словарь rules из шагов 1–2 двигают головку по строкам.';

    let predHtml = '';
    if (pred) {
      const picked = l2Step3PredChoice[l2Step3Idx] || null;
      const isPredSolved = Boolean(l2Step3PredSolved[l2Step3Idx]);
      predHtml = `
        <div class="ls-predict-box ${isPredSolved ? 'is-solved' : ''}${fbAnimCls}">
          <div class="ls-predict-head">
            <span class="ls-predict-badge">${isPredSolved ? '✓ Прогноз пройден' : 'Пауза-прогноз по коду'}</span>
            <span class="mono ls-predict-cnt">${Object.keys(l2Step3PredSolved).filter(k => l2Step3PredSolved[k]).length}/2</span>
          </div>
          <div class="ls-predict-q">${pred.question}</div>
          <div class="ls-predict-opts">
            ${pred.options.map(opt => {
        const cls = ['ls-predict-opt'];
        if (picked === opt.id && opt.ok) cls.push('is-ok');
        else if (picked === opt.id && !opt.ok) cls.push('is-err');
        else if (isPredSolved && opt.ok) cls.push('is-ok');
        return `<button type="button" class="${cls.join(' ')}" data-action="ls-l2-s3-predict" data-frame="${l2Step3Idx}" data-opt="${opt.id}">${esc(opt.text)}</button>`;
      }).join('')}
          </div>
          ${picked ? `
            <div class="ls-predict-fb ${isPredSolved ? 'is-ok' : 'is-err'}">
              ${isPredSolved ? pred.okText : pred.errText}
            </div>
          ` : ''}
        </div>
      `;
    }

    bodyHtml = `
      <div class="ls-surface-card ls-bridge-tape-card">
        <div class="ls-tape-wrap ls-tape-compact">
          <div class="ls-head-carriage" style="transform: translateX(${frame.pos * 100}%);">
            <span class="ls-head-badge ${isHalted ? 'is-stopped' : ''}">${frame.state} · i=${frame.pos}</span>
            <span class="ls-head-stem ${isHalted ? 'is-stopped' : ''}"></span>
          </div>
          <div class="ls-tape-cells">
            ${frame.tape.map((sym, cIdx) => {
      const cls = ['ls-tape-cell', 'is-compact'];
      if (sym === 'λ') cls.push('is-lambda');
      if (writtenSet.has(cIdx)) cls.push('is-written');
      if (cIdx === frame.pos) cls.push(isHalted ? 'is-stopped' : 'is-active');
      return `<div class="${cls.join(' ')}"><span class="ls-cell-sym">${sym}</span><span class="ls-cell-idx">${cIdx}</span></div>`;
    }).join('')}
          </div>
        </div>

        <div class="ls-step-caption">${frame.human}</div>

        <div class="ls-sim-controls">
          <button type="button" class="ws-key ws-key-outline" ${l2Step3Idx === 0 ? 'disabled' : ''} data-action="ls-sim-prev">← Назад</button>
          <button type="button" class="ws-key ws-key-primary" ${l2Step3Idx >= maxIdx || nextBlocked ? 'disabled' : ''} data-action="ls-sim-next">
            ${nextBlocked ? 'Ответь на прогноз ниже ↓' : 'Шаг →'}
          </button>
          <button type="button" class="ws-key ws-key-outline" ${l2Step3Idx === 0 ? 'disabled' : ''} data-action="ls-sim-reset">Сбросить</button>
        </div>
      </div>

      ${predHtml}

      <div class="ls-ide">
        <div class="ls-ide-head ls-ide-head-compact">
          <span class="ls-ide-filename">solve_12.py</span>
          <span class="ls-ide-lang mono">Кадр ${l2Step3Idx}/${maxIdx}</span>
        </div>

        <div class="ls-dict-decoder mono">
          <span class="ls-dd-k">rules[(режим, символ)]</span>
          <span>→</span>
          <span class="ls-dd-v">(запись, сдвиг, новый режим)</span>
        </div>

        <div class="ls-ide-code-list ls-ide-code-compact">
          ${lesson2Step3CodeLines.map(ln => {
      const isExec = activeSet.has(ln.n);
      const vText = frame.inlineVars && frame.inlineVars[ln.n];
      return `
              <div class="ls-ide-line ${isExec ? 'is-exec' : ''} ${ln.isCollapsed ? 'is-collapsed-ln' : ''}">
                <span class="ls-ide-ln">${isExec ? '→' : ln.n}</span>
                <span class="ls-ide-code">${highlightPythonCode(ln.code)}</span>
                ${vText ? `<span class="ls-var-pill">${esc(vText)}</span>` : '<span></span>'}
              </div>
            `;
    }).join('')}
        </div>
      </div>
    `;
  }

  // ==================== L2 STEP 4: BLOCK 3/4 — DRAG-AND-DROP while (NO TERNARY) ====================
  else if (currentLessonStep === 4) {
    const placedSet = new Set(l2Step4Slots.filter(Boolean));
    const trayItems = lesson2Step4Parsons.items.filter(it => !placedSet.has(it.id));
    const filledCount = placedSet.size;
    const gripSvg = `<svg class="ls-dnd-grip" width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="3.5" r="1.2"/><circle cx="10.5" cy="3.5" r="1.2"/><circle cx="5.5" cy="8" r="1.2"/><circle cx="10.5" cy="8" r="1.2"/><circle cx="5.5" cy="12.5" r="1.2"/><circle cx="10.5" cy="12.5" r="1.2"/></svg>`;

    headTitle = 'Блок 3/4: собери цикл while';
    headSub = 'Перетащи 3 блока внутрь цикла while в правильном порядке выполнения (или кликни по блоку).';

    bodyHtml = `
      ${renderGrowingFileStripHtml(3, l2Step4Solved ? 3 : 2)}

      <div class="ls-ide ls-dnd-ide">
        <div class="ls-ide-head ls-ide-head-compact">
          <span class="ls-ide-filename">solve_12.py · цикл while</span>
          <div class="ls-ide-actions">
            <button type="button" class="ls-ide-ghost-btn" ${filledCount === 0 ? 'disabled' : ''} data-action="ls-l2-s4-reset">Сбросить</button>
            <button type="button" class="ls-ide-run-btn" ${filledCount < 3 ? 'disabled' : ''} data-action="ls-l2-s4-check">
              ${ICONS.play}
              <span>Проверить</span>
            </button>
          </div>
        </div>

        <div class="ls-collapsed-code mono">
          <span class="ls-cc-badge">✓ Блоки 1–2</span>
          <span class="ls-cc-line">tape = ['λ', *'2027', 'λ'] · i, state = 5, 'q0' · rules = { 5 правил }</span>
        </div>

        <div class="ls-dnd-editor">
          <div class="ls-dnd-while-line mono">
            <span class="ls-dnd-ln">4</span>
            <span>${highlightPythonCode("while state != 'STOP':")}</span>
          </div>

          <div class="ls-dnd-slots">
            ${l2Step4Slots.map((itemId, sIdx) => {
      const item = itemId ? lesson2Step4Parsons.items.find(it => it.id === itemId) : null;
      const slotCls = ['ls-dnd-slot'];
      if (item) slotCls.push('is-filled');
      if (l2Step4Solved) slotCls.push('is-solved');
      return `
                <div class="${slotCls.join(' ')}" data-dnd-slot="${sIdx}">
                  <span class="ls-dnd-ln mono">${sIdx + 5}</span>
                  ${item ? `
                    <div class="ls-dnd-block is-placed ${l2Step4Solved ? 'is-ok' : ''}" draggable="true" data-dnd-item="${item.id}" data-dnd-from="${sIdx}">
                      <span class="ls-dnd-handle">${gripSvg}</span>
                      <span class="ls-dnd-code mono">${highlightPythonCode(item.code).replace(/\n/g, '<br>')}</span>
                      <span class="ls-dnd-role">${esc(item.label)}</span>
                      <button type="button" class="ls-dnd-remove" aria-label="Убрать блок" data-action="ls-l2-s4-remove" data-slot="${sIdx}">✕</button>
                    </div>
                  ` : `
                    <div class="ls-dnd-empty-hint">Слот ${sIdx + 1} — перетащи блок сюда</div>
                  `}
                </div>
              `;
    }).join('')}
          </div>
        </div>

        <div class="ls-dnd-tray" data-dnd-tray="1">
          <div class="ls-dnd-tray-head">
            <span>Перетащи блоки в слоты выше</span>
            <span class="mono">${filledCount}/3</span>
          </div>
          ${trayItems.length > 0 ? `
            <div class="ls-dnd-tray-list">
              ${trayItems.map(item => `
                <div class="ls-dnd-block is-tray" draggable="true" data-dnd-item="${item.id}" data-dnd-from="tray" data-action="ls-l2-s4-tray-click" data-item="${item.id}">
                  <span class="ls-dnd-handle">${gripSvg}</span>
                  <span class="ls-dnd-code mono">${highlightPythonCode(item.code).replace(/\n/g, '<br>')}</span>
                  <span class="ls-dnd-role">${esc(item.label)}</span>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="ls-dnd-tray-done">Все блоки на месте — нажми «Проверить» или поменяй их местами.</div>
          `}
        </div>

        ${l2Step4Solved ? `
          <div class="ls-ide-console fade-in">
            <div class="ls-ide-console-out is-ok">${esc(lesson2Step4Parsons.previewResult)}</div>
          </div>
        ` : ''}
      </div>

      ${l2Step4Err ? `
        <div class="ls-feedback-card is-err${fbAnimCls}">${esc(l2Step4Err)}</div>
      ` : ''}
    `;
  }

  // ==================== L2 STEP 5: BLOCK 4/4 — PRINT WITHOUT λ (2027 -> 16) ====================
  else if (currentLessonStep === 5) {
    const picked = lesson2Step5PrintOptions.find(o => o.id === l2Step5Choice);
    headTitle = 'Блок 4/4: подсчёт ответа без λ';
    headSub = 'После остановки на правом краю ленты всё ещё лежит пустая клетка λ — попытка вызвать int(\'λ\') уронит программу.';

    bodyHtml = `
      ${renderGrowingFileStripHtml(4, l2Step5Solved ? 4 : 3)}

      <div class="ls-surface-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Итоговая лента задачи 2027 после цикла while</span>
          <span class="ls-card-meta">сумма: 1 + 3 + 1 + 3 + 8 = 16</span>
        </div>
        <div class="ls-mini-tape-strip ls-mt-12 mono">
          <span class="ls-mini-cell is-written">1</span>
          <span class="ls-mini-cell is-written">3</span>
          <span class="ls-mini-cell is-written">1</span>
          <span class="ls-mini-cell is-written">3</span>
          <span class="ls-mini-cell is-written">8</span>
          <span class="ls-mini-cell is-lambda">λ</span>
        </div>
      </div>

      <div class="ls-ide">
        <div class="ls-ide-head ls-ide-head-compact">
          <span class="ls-ide-filename">solve_12.py · ${l2Step5Solved ? '4/4 собрано ✓' : 'осталась последняя строка'}</span>
        </div>
        <div class="ls-collapsed-code mono">
          <span class="ls-cc-badge">✓ Блоки 1–3</span>
          <span class="ls-cc-line">tape (2027) · rules (5 правил) · while state != 'STOP'</span>
        </div>
        <div class="ls-final-line-slot mono ${l2Step5Solved ? 'is-filled' : ''}">
          <span class="ls-dnd-ln">11</span>
          <span>${l2Step5Solved ? highlightPythonCode("print(sum(int(c) for c in tape if c.isdigit()))") : '<span class="ls-cc-placeholder"># выбери строку вывода ниже ↓</span>'}</span>
        </div>
        ${l2Step5Solved ? `
          <div class="ls-ide-console fade-in">
            <div class="ls-ide-console-out is-ok">16   # solve_12.py полностью собран и работает</div>
          </div>
        ` : ''}
      </div>

      <div class="ls-task-q">Какая строка завершит solve_12.py, выведет сумму 16 и не упадёт на λ?</div>

      <div class="ls-code-opts">
        ${lesson2Step5PrintOptions.map(opt => {
      const cls = ['ls-code-opt'];
      if (l2Step5Choice === opt.id && opt.ok) cls.push('is-ok');
      else if (l2Step5Choice === opt.id && !opt.ok) cls.push('is-err');
      else if (l2Step5Solved && opt.ok) cls.push('is-ok');
      return `
            <button type="button" class="${cls.join(' ')}" data-action="ls-l2-s5-print" data-opt="${opt.id}">
              <pre class="ls-code-opt-pre">${highlightPythonCode(opt.code)}</pre>
            </button>
          `;
    }).join('')}
      </div>

      ${picked ? `
        <div class="ls-feedback-card ${picked.ok ? 'is-ok' : 'is-err'}${fbAnimCls}">
          ${esc(picked.fb)}
        </div>
      ` : ''}
    `;
  }

  // ==================== L2 STEP 6: SILENT BUG IN OUR OWN solve_12.py ====================
  else if (currentLessonStep === 6) {
    const bugFixed = l2Step6ShowFix || l2Step6ClickedLine === 10;
    headTitle = 'Найди тихую ошибку в нашем шаблоне';
    headSub = 'В наш же файл solve_12.py закрался баг: программа не падает, но на первом ходу стирает цифру 7 в λ. Кликни по неверной строке.';
    nextLabel = 'К задаче ЕГЭ →';

    const rowsHtml = lesson2Step6BugLines.map(line => {
      if (l2Step6ShowFix && line.insertBeforeFixed) {
        return `
          <div class="ls-ide-line is-diff-add">
            <span class="ls-ide-ln">+</span>
            <span class="ls-ide-code">${highlightPythonCode(line.insertBeforeFixed)}</span>
            <span class="ls-ide-linetag ok">+ до сдвига</span>
          </div>
          <div class="ls-ide-line">
            <span class="ls-ide-ln">${line.n}</span>
            <span class="ls-ide-code">${highlightPythonCode(line.code)}</span>
            <span></span>
          </div>
        `;
      }
      if (l2Step6ShowFix && line.isBug) {
        return `
          <div class="ls-ide-line is-diff-del">
            <span class="ls-ide-ln">−</span>
            <span class="ls-ide-code">${highlightPythonCode(line.code)}</span>
            <span class="ls-ide-linetag err">− ошибка</span>
          </div>
        `;
      }

      const clicked = l2Step6ClickedLine === line.n;
      const cls = ['ls-ide-line', 'is-clickable'];
      if (line.isCollapsed) cls.push('is-collapsed-ln');
      let tag = '';
      if (clicked && line.isBug) {
        cls.push('is-selected-bug');
        tag = '<span class="ls-ide-linetag ok">✓ Ловушка ФИПИ</span>';
      } else if (clicked) {
        cls.push('is-selected-wrong');
        tag = '<span class="ls-ide-linetag err">Здесь всё верно</span>';
      }

      return `
        <button type="button" class="${cls.join(' ')}" data-action="ls-l2-s6-line" data-line="${line.n}">
          <span class="ls-ide-ln">${line.n}</span>
          <span class="ls-ide-code">${highlightPythonCode(line.code)}</span>
          ${tag}
        </button>
      `;
    }).join('');

    bodyHtml = `
      <div class="ls-bug-trace ${bugFixed ? 'is-ok' : 'is-fail'}">
        <div class="ls-bug-trace-head">
          <span class="ls-bug-light" aria-hidden="true"></span>
          <span class="ls-bug-trace-title">
            ${bugFixed ? 'Порядок исправлен: цифра 7 цела' : 'Кадр 1: сдвиг до записи стёр цифру 7'}
          </span>
          <span class="ls-bug-trace-code mono">
            ${bugFixed ? 'tape[5] = λ → i = 4' : 'i: 5 → 4, затем tape[4] = λ'}
          </span>
        </div>
        <div class="ls-bug-cells is-six mono">
          <span class="ls-bug-cell">λ<sub>0</sub></span>
          <span class="ls-bug-cell">2<sub>1</sub></span>
          <span class="ls-bug-cell">0<sub>2</sub></span>
          <span class="ls-bug-cell">2<sub>3</sub></span>
          <span class="ls-bug-cell ${bugFixed ? 'is-ok-step' : 'is-crash'}">${bugFixed ? '7<sub>4</sub>' : '7→λ<sub>4</sub>'}</span>
          <span class="ls-bug-cell is-start">λ<sub>5</sub></span>
        </div>
      </div>

      <div class="ls-ide">
        <div class="ls-ide-head ls-ide-head-compact">
          <span class="ls-ide-filename">solve_12.py · кликни по строке с ошибкой</span>
          <button type="button" class="ls-ide-ghost-btn" data-action="ls-l2-s6-toggle-fix">
            ${l2Step6ShowFix ? 'Скрыть исправление' : 'Показать исправление'}
          </button>
        </div>
        <div class="ls-ide-code-list">
          ${rowsHtml}
        </div>
      </div>

      ${bugFixed ? `
        <div class="ls-feedback-card is-ok${fbAnimCls}">
          <strong>Строка 10.</strong> Из-за сдвига до записи головка переехала на <code>7</code> и записала туда <code>λ</code>. Строка <code>tape[i] = sym</code> должна стоять до <code>if move == 'L'</code>.
        </div>
      ` : ''}
    `;
  }

  // ==================== L2 STEP 8: CLEAN 1-COLUMN MAP «УСЛОВИЕ → КОД» ====================
  else if (currentLessonStep === 8) {
    const refLines = lessonStep10Reference.split('\n');
    const pinnedObj = l2Step8PinnedId ? lessonStep10Map.find(m => m.id === l2Step8PinnedId) : null;
    const activeMapSet = new Set(pinnedObj ? pinnedObj.lines : []);

    headTitle = 'Шпаргалка по №12';
    headSub = 'Наведи на часть условия — подсветятся соответствующие строки шаблона Python.';
    nextLabel = 'К типам задач №12 →';

    bodyHtml = `
      <div class="ls-surface-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Условие → Python 3.12</span>
          <button type="button" class="ws-key ws-key-outline ls-btn-xs" data-action="ls-l2-s8-copy">Скопировать код</button>
        </div>

        <div class="ls-map-grid">
          ${lessonStep10Map.map(m => {
      const isPinned = l2Step8PinnedId === m.id;
      return `
              <button type="button"
                class="ls-map-card ${isPinned ? 'is-pinned' : ''}"
                data-action="ls-l2-s8-pin"
                data-map-id="${m.id}"
                data-ls11-lines="${m.lines.join(',')}">
                <span class="ls-map-num mono">${m.num}</span>
                <span class="ls-map-phrase">${esc(m.phrase)}</span>
                <span class="ls-map-hint">${esc(m.codeHint)}</span>
              </button>
            `;
    }).join('')}
        </div>

        <div class="ls-ide ls-ide-flat">
          <div id="ls-step11-code" class="ls-ide-code-list ls-ide-code-compact">
            ${refLines.map((ln, idx) => {
      const lnNum = idx + 1;
      const isHl = activeMapSet.size > 0 && activeMapSet.has(lnNum);
      const isDim = activeMapSet.size > 0 && !activeMapSet.has(lnNum);
      return `
                <div class="ls-ide-line ${isHl ? 'is-map-hl' : ''} ${isDim ? 'is-map-dim' : ''}" data-ln="${lnNum}">
                  <span class="ls-ide-ln">${lnNum}</span>
                  <span class="ls-ide-code">${highlightPythonCode(ln)}</span>
                  <span></span>
                </div>
              `;
    }).join('')}
          </div>
        </div>

        <div class="ls-cs-rules-grid">
          <div class="ls-cs-rule-box">
            <span class="ls-cs-rule-num">01</span>
            <div class="ls-cs-rule-title">Запись → Сдвиг</div>
            <div class="ls-cs-rule-desc">Сначала <code>tape[i] = sym</code>, затем смена <code>i</code>.</div>
          </div>
          <div class="ls-cs-rule-box">
            <span class="ls-cs-rule-num">02</span>
            <div class="ls-cs-rule-title">Края с λ</div>
            <div class="ls-cs-rule-desc">Окружай число <code>λ</code>, старт <code>len(tape) - 1</code>.</div>
          </div>
          <div class="ls-cs-rule-box">
            <span class="ls-cs-rule-num">03</span>
            <div class="ls-cs-rule-title">Команда S пишет</div>
            <div class="ls-cs-rule-desc">Перед <code>STOP</code> клетка перезаписывается.</div>
          </div>
        </div>
      </div>
    `;
  }

  const totalSteps = LESSON12_CATALOG.l2.totalSteps;
  return `
    <main class="ls-flow-scroll" aria-label="Рабочий поток Урока 2">
      <div class="ls-flow-col${stepAnimCls}">
        <div class="ls-flow-head">
          <h1 class="ls-flow-title">${headTitle}</h1>
          <p class="ls-flow-sub">${headSub}</p>
        </div>
        <div class="ls-flow-body">
          ${bodyHtml}
        </div>
      </div>
    </main>

    <footer class="ls-bottom-bar">
      <div class="ls-bottom-inner">
        <button type="button" class="ws-key ws-key-outline" ${currentLessonStep === 1 ? 'disabled' : ''} data-action="lesson-step" data-step="${Math.max(1, currentLessonStep - 1)}">
          ← Назад
        </button>
        ${currentLessonStep < totalSteps
      ? `<button type="button" class="ws-key ws-key-primary" data-action="lesson-step" data-step="${currentLessonStep + 1}">${nextLabel}</button>`
      : `<button type="button" class="ws-key ws-key-primary" data-action="ls-to-deltas">${nextLabel}</button>`}
      </div>
    </footer>
  `;
}

// ---------------------------------------------------------------------
// MODE B: FULL-HEIGHT 2-COLUMN SPLIT IDE (L2 STEP 7 — FRESH FIPI TASK)
// ---------------------------------------------------------------------
function renderLessonIdeSplit(stepAnimCls, fbAnimCls) {
  const st = inspectLessonStep10Code(l2Step7Code);
  const lineCount = Math.max(20, l2Step7Code.split('\n').length);
  const gutterHtml = Array.from({ length: lineCount }, (_, idx) => idx + 1).join('<br>');
  const outCls = !l2Step7Console.ran ? '' : (l2Step7Console.ok ? 'is-ok' : 'is-err');

  return `
    <div class="ls-ide-split${stepAnimCls}">
      <aside class="ls-ide-left" aria-label="Условие задачи ФИПИ">
        <div class="ls-ide-left-scroll">
          <div class="ls-panel-head">
            <h1 class="ls-panel-title">Задача №12 · Формат ФИПИ</h1>
            <p class="ls-panel-lead">Переведи новую задачу и матрицу в код справа, запусти программу и проверь ответ.</p>
          </div>

          <div class="ls-fipi-card">
            <div class="ls-fipi-head">
              <span class="ls-fipi-tag">Машина Тьюринга</span>
              <span class="mono ls-fipi-meta">600 цифр</span>
            </div>
            <p class="ls-fipi-text">
              На ленте записаны <strong>200</strong> групп <code>104</code> подряд, окружённые пустыми клетками <code>λ</code>. Головка начинает на правой <code>λ</code> в режиме <code>q0</code> и работает по таблице:
            </p>
            <table class="ls-fipi-table ls-fipi-matrix mono">
              <thead>
                <tr>
                  <th>символ \\ режим</th>
                  ${lessonStep10FipiMatrix.cols.map(c => `<th>${c}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${lessonStep10FipiMatrix.rows.map(r => `
                  <tr>
                    <td class="ls-fm-row-h">${r.sym}</td>
                    ${r.cells.map(c => `<td class="${c === '—' ? 'ls-fm-dash' : ''}">${c}</td>`).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <p class="ls-fipi-q">Найдите сумму цифр на ленте после остановки.</p>
          </div>

          <div class="ls-fill-checklist">
            <div id="ls-s10-chk-1" class="ls-fill-chk ${st.tapeOk ? 'is-done' : ''}">
              <span class="ls-fill-dot">${st.tapeOk ? '✓' : '1'}</span>
              <span>Лента <code>tape</code> и старт справа</span>
            </div>
            <div id="ls-s10-chk-2" class="ls-fill-chk ${st.rulesOk ? 'is-done' : ''}">
              <span class="ls-fill-dot">${st.rulesOk ? '✓' : '2'}</span>
              <span>Словарь <code>rules</code></span>
              <span class="ls-s5-rules-cnt mono">${st.rulesCount}/5</span>
            </div>
            <div id="ls-s10-chk-3" class="ls-fill-chk ${st.loopOk ? 'is-done' : ''}">
              <span class="ls-fill-dot">${st.loopOk ? '✓' : '3'}</span>
              <span>Цикл <code>while</code> (запись → сдвиг)</span>
            </div>
            <div id="ls-s10-chk-4" class="ls-fill-chk ${st.printOk ? 'is-done' : ''}">
              <span class="ls-fill-dot">${st.printOk ? '✓' : '4'}</span>
              <span>Сумма цифр без <code>λ</code></span>
            </div>
          </div>

          <div class="ls-step5-tools">
            <button type="button" class="ls-link-btn" data-action="ls-l2-s7-hint">${l2Step7HintOpen ? 'Скрыть подсказку' : 'Подсказка'}</button>
            <button type="button" class="ls-link-btn" data-action="ls-l2-s7-fill-solution">Показать решение</button>
          </div>

          ${l2Step7HintOpen ? `
            <div class="ls-feedback-card is-info fade-in">
              Добавь <code>('q1', '0'): ('2', 'L', 'q1')</code> и <code>('q1', 'λ'): ('2', 'S', 'STOP')</code>, затем <code>tape[i] = sym</code> до сдвига <code>i -= 1</code> и <code>print(sum(int(c) for c in tape if c.isdigit()))</code>.
            </div>
          ` : ''}

          ${l2Step7Checked === 'ok' ? `
            <div class="ls-feedback-card is-ok${fbAnimCls}">
              <strong>✓ Верно${l2Step7SolvedBlank ? ' · с чистого листа' : ''}.</strong> <code>200 × 10 + 2 = 2002</code>.
            </div>
          ` : l2Step7Checked === 'err' ? `
            <div class="ls-feedback-card is-err${fbAnimCls}">
              ${l2Step7ErrHint}
            </div>
          ` : ''}
        </div>

        <div class="ls-panel-foot">
          <button type="button" class="ws-key ws-key-outline" data-action="lesson-step" data-step="6">← Назад</button>
          <button type="button" class="ws-key ws-key-primary" data-action="lesson-step" data-step="8">Шпаргалка →</button>
        </div>
      </aside>

      <section class="ls-ide-right" aria-label="Редактор Python и сдача ответа">
        <div class="ls-ide-head ls-ide-right-head">
          <div class="ls-ide-file-group">
            <span class="ls-ide-filename">task_12.py</span>
            <div class="ls-scaffold-switch" role="group" aria-label="Уровень помощи">
              <button type="button" class="ls-scaffold-btn ${l2Step7ScaffoldMode === 'frame' ? 'is-active' : ''}" data-action="ls-l2-s7-scaffold" data-mode="frame">Каркас</button>
              <button type="button" class="ls-scaffold-btn ${l2Step7ScaffoldMode === 'guided' ? 'is-active' : ''}" data-action="ls-l2-s7-scaffold" data-mode="guided">С подсказкой</button>
              <button type="button" class="ls-scaffold-btn ${l2Step7ScaffoldMode === 'blank' ? 'is-active' : ''}" data-action="ls-l2-s7-scaffold" data-mode="blank">Чистый лист</button>
            </div>
          </div>

          <div class="ls-ide-actions">
            <button type="button" class="ls-ide-ghost-btn mono" data-action="ls-l2-s7-insert-lambda" title="Вставить символ λ в редактор (можно также писать _)">+ λ</button>
            <button type="button" class="ls-ide-ghost-btn" data-action="ls-l2-s7-reset">Сбросить</button>
            <button type="button" class="ls-ide-run-btn" data-action="ls-l2-s7-run">
              ${ICONS.play}
              <span>Запустить</span>
            </button>
          </div>
        </div>

        <div class="ls-ide-editor-wrap ls-ide-editor-flex">
          <div id="ls-step10-gutter" class="ls-ide-gutter" aria-hidden="true">${gutterHtml}</div>
          <div class="ls-ide-edit-area">
            <pre id="ls-step10-highlight" class="ls-ide-highlight" aria-hidden="true">${highlightPythonCode(l2Step7Code)}
</pre>
            <textarea id="ls-step10-textarea" class="ls-ide-textarea" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" aria-label="Редактор task_12.py" data-input="ls-step10-code">${esc(l2Step7Code)}</textarea>
          </div>
        </div>

        <div class="ls-ide-console">
          <div class="ls-ide-console-head">
            <span>Output</span>
            <span class="ls-ide-console-meta">
              ${l2Step7Console.ms ? `<span>${l2Step7Console.ms}</span>` : ''}
              ${l2Step7Console.ran && l2Step7Console.ok ? `<button type="button" class="ls-ide-insert-btn" data-action="ls-l2-s7-insert">Вставить</button>` : ''}
            </span>
          </div>
          <div class="ls-ide-console-out ${outCls}">${esc(l2Step7Console.text)}</div>
        </div>

        <div class="ls-ide-answer-bar">
          <span class="ls-ide-answer-label">Ответ:</span>
          <input id="ls-step10-answer" type="text" class="ls-ide-answer-input" placeholder="Введи число..." value="${esc(l2Step7AnswerVal)}" data-input="ls-step10-answer" />
          <button type="button" class="ws-key ws-key-primary ls-ide-submit-btn" data-action="ls-l2-s7-check">Проверить</button>
        </div>
      </section>
    </div>
  `;
}

// Reusable Bridge Widget: 15 lines vs 100 000 lines (for №24, №26, №27)
let bpTimeoutScale = 'large';

function renderTimeoutLabWidgetHtml(topicKey) {
  const isLarge = bpTimeoutScale === 'large';
  const fileLabel = topicKey === 't27' ? '27_B.txt' : (topicKey === 't26' ? '26_2027.txt' : '24_2027.txt');
  const slowTime = isLarge ? '> 10 сек · Тайм-аут (0 баллов)' : '0.002 сек · Проходит';
  const fastTime = isLarge ? '0.04 сек · Зачтено' : '0.001 сек · Проходит';

  return `
    <div class="bp-tl-widget">
      <div class="bp-tl-head">
        <span class="bp-tl-title">Мост к файлу ${esc(fileLabel)}</span>
        <div class="bp-tl-switch" role="group" aria-label="Размер файла">
          <button type="button" class="bp-tl-btn ${!isLarge ? 'is-active' : ''}" data-action="bp-timeout-scale" data-scale="small">15 строк</button>
          <button type="button" class="bp-tl-btn ${isLarge ? 'is-active' : ''}" data-action="bp-timeout-scale" data-scale="large">100 000 строк</button>
        </div>
      </div>

      <div class="bp-tl-rows">
        <div class="bp-tl-row ${isLarge ? 'is-fail' : 'is-ok'}">
          <span class="mono">O(N²)</span>
          <span class="bp-tl-res">${slowTime}</span>
        </div>
        <div class="bp-tl-row is-ok">
          <span class="mono">O(N)</span>
          <span class="bp-tl-res">${fastTime}</span>
        </div>
      </div>

      <div class="bp-tl-check">
        Чек-лист чтения: <code>open()</code> · <code>.strip()</code>${topicKey === 't27' ? " · <code>replace(',', '.')</code>" : ''}
      </div>
    </div>
  `;
}

// ---------------------------------------------------------------------
// MAIN LESSON PLAYER SHELL (2-LESSON SWITCHER + CLEAN PROGRESS BAR)
// ---------------------------------------------------------------------
function renderLessonPlayer(opts) {
  const root = document.getElementById('lesson-workspace-root');
  if (!root) return;
  const resetScroll = Boolean(opts && opts.resetScroll);
  const prevFlowEl = typeof root.querySelector === 'function' ? root.querySelector('.ls-flow-scroll') : null;
  const prevIdeLeftEl = typeof root.querySelector === 'function' ? root.querySelector('.ls-ide-left-scroll') : null;
  const prevFlowScroll = !resetScroll && prevFlowEl ? prevFlowEl.scrollTop : 0;
  const prevIdeLeftScroll = !resetScroll && prevIdeLeftEl ? prevIdeLeftEl.scrollTop : 0;
  const prevWinScroll = !resetScroll && typeof window !== 'undefined' ? (window.scrollY || 0) : 0;
  const stepAnimCls = opts && opts.animateStep ? ' step-fade' : '';
  const fbAnimCls = opts && opts.animateFeedback ? ' fade-in' : '';

  const catalog = getActiveLessonCatalog(currentLessonModNum);
  const cfg = catalog[currentLessonKey] || catalog.l1;
  if (currentLessonStep > cfg.totalSteps) currentLessonStep = cfg.totalSteps;
  if (currentLessonStep < 1) currentLessonStep = 1;
  const meta = cfg.steps[currentLessonStep - 1] || cfg.steps[0];
  const isIdeMode = meta.mode === 'ide';
  const isMod02 = currentLessonModNum === '02';
  const backRouteLabel = isMod02 ? '← Маршрут №19–21' : '← Маршрут №12';
  const memoTopicKey = isMod02 ? 't19' : 't12';
  updateScrollProgress();

  const contentHtml = isMod02
    ? (isIdeMode
      ? renderLesson19IdeSplit(stepAnimCls, fbAnimCls)
      : (currentLessonKey === 'l2'
        ? renderLesson19L2Flow(stepAnimCls, fbAnimCls)
        : renderLesson19L1Flow(stepAnimCls, fbAnimCls)))
    : (isIdeMode
      ? renderLessonIdeSplit(stepAnimCls, fbAnimCls)
      : (currentLessonKey === 'l2'
        ? renderLesson2Flow(stepAnimCls, fbAnimCls)
        : renderLesson1Flow(stepAnimCls, fbAnimCls)));

  root.innerHTML = `
    <div class="ls-shell ${isIdeMode ? 'is-ide-mode' : 'is-flow-mode'}">
      <header class="ls-topbar">
        <div class="ls-top-left">
          <button type="button" class="ls-back-btn" data-action="ls-back-route">${backRouteLabel}</button>
          <span class="ls-top-sep" aria-hidden="true"></span>
          <div class="ls-lesson-switch" role="tablist" aria-label="Уроки модуля">
            <button type="button" class="ls-lesson-tab ${currentLessonKey === 'l1' ? 'is-active' : ''}" role="tab" aria-selected="${currentLessonKey === 'l1' ? 'true' : 'false'}" data-action="ls-switch-lesson" data-lesson="l1">Урок 1 · Логика</button>
            <button type="button" class="ls-lesson-tab ${currentLessonKey === 'l2' ? 'is-active' : ''}" role="tab" aria-selected="${currentLessonKey === 'l2' ? 'true' : 'false'}" data-action="ls-switch-lesson" data-lesson="l2">Урок 2 · Python</button>
          </div>
        </div>

        <nav class="ls-br-progress" aria-label="Шаги урока">
          <div class="ls-br-bars">
            ${cfg.steps.map(s => {
    const isActive = s.num === currentLessonStep;
    return `
                <button type="button" class="ls-br-seg ${isActive ? 'is-active' : ''}" title="Шаг ${s.num}: ${esc(s.title)}" aria-label="Шаг ${s.num}: ${esc(s.title)}" aria-current="${isActive ? 'step' : 'false'}" data-action="lesson-step" data-step="${s.num}">
                  <span class="ls-br-bar" aria-hidden="true"></span>
                </button>
              `;
  }).join('')}
          </div>
          <div class="ls-br-meta">
            <span class="mono">${meta.num}/${cfg.totalSteps}</span>
            <span>·</span>
            <span>${esc(meta.title)}</span>
          </div>
        </nav>

        <div class="ls-top-right">
          ${currentLessonKey === 'l2' ? `
            <button type="button" class="ls-memo-btn" data-action="open-py-memo" data-topic="${memoTopicKey}">
              <span class="ls-memo-ico">?</span>
              <span>Памятка</span>
            </button>
          ` : ''}
          <button type="button" class="ls-theme-btn" data-action="toggle-theme" title="${isDarkTheme() ? 'Включить светлую тему' : 'Включить тёмную тему'}" aria-label="${isDarkTheme() ? 'Включить светлую тему' : 'Включить тёмную тему'}" aria-pressed="${isDarkTheme() ? 'true' : 'false'}">
            ${getThemeToggleIconSvg()}
          </button>
        </div>
      </header>

      ${contentHtml}
    </div>
  `;

  if (prevFlowScroll > 0 && typeof root.querySelector === 'function') {
    const flowEl = root.querySelector('.ls-flow-scroll');
    if (flowEl) flowEl.scrollTop = prevFlowScroll;
  }
  if (prevIdeLeftScroll > 0 && typeof root.querySelector === 'function') {
    const ideLeftEl = root.querySelector('.ls-ide-left-scroll');
    if (ideLeftEl) ideLeftEl.scrollTop = prevIdeLeftScroll;
  }
  if (prevWinScroll > 0 && typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo(0, prevWinScroll);
  }

  if (isIdeMode) {
    const ta = document.getElementById(isMod02 ? 'ls19-ide-textarea' : 'ls-step10-textarea');
    if (ta) {
      ta.addEventListener('scroll', () => {
        const pre = document.getElementById(isMod02 ? 'ls19-ide-highlight' : 'ls-step10-highlight');
        const gut = document.getElementById(isMod02 ? 'ls19-ide-gutter' : 'ls-step10-gutter');
        if (pre) {
          pre.scrollTop = ta.scrollTop;
          pre.scrollLeft = ta.scrollLeft;
        }
        if (gut) gut.scrollTop = ta.scrollTop;
      });
    }
  }
}
