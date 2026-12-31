'use strict';

// =====================================================================
// MODULE 02 (№19–21) — INTERACTIVE TWO-LESSON PLAYER
// Lesson 1 (6 steps): Game Logic, Positions & any/all (zero Python)
// Lesson 2 (8 steps): Parity m -> Trace -> DnD f(s,m) -> 2 Heaps -> Split IDE
// =====================================================================

// === L1 STATE ===
// Step 1: Play vs Optimal Bot (start S = 11, target >= 25, moves +1 / *2)
let l19S1Stones = 11;
let l19S1Turn = 'petya'; // 'petya' | 'vanya' | 'won' | 'lost'
let l19S1Moves = []; // [{ who: 'petya'|'vanya', op: '+1'|'×2', from, to, end }]
let l19S1WonOnce = false;
let l19S1BotTimer = null;

// Step 2: Find W1 boundary on 10..25 axis
let l19S2Picked = 12; // preview jump on axis; user must click 13 to solve
let l19S2UserClicked = false;
let l19S2Solved = false;

// Step 3: Compare 12 vs 11 vs 7 tree + №19 bad move quiz (7)
let l19S3InspectS = 12; // 12 | 11 | 7
let l19S3Choice = null;

// Step 4: №20 (find 6 and 11 on 5..11 strip + why not 13)
let l19S4PreviewS = 8;
let l19S4Found = new Set(); // tracks discovered hits (6 and 11) without punishing exploration
let l19S4TrapChoice = null;

// Step 5: №21 live tree from 10 (and contrast 5)
let l19S5Root = 10; // 10 | 5
let l19S5Branch = 'plus'; // 'plus' | 'mul'

// Step 6: Quantifier classifier (any / all)
const l19S6Answers = {};

// === L2 STATE ===
// Step 1: Parity strip + order of base cases
let l19L2S1Who = 'petya'; // 'petya' | 'vanya'
let l19L2S1Choice = null;
let l19L2S1Solved = false;

// Step 2: Live Recursion Trace of f(12, 2) & f(11, 2)
let l19L2S2Idx = 0;
const l19L2S2PredSolved = {};
const l19L2S2PredChoice = {};

// Step 3: Drag-and-Drop 4 lines of f(s, m)
let l19L2S3Slots = [null, null, null, null];
let l19L2S3Err = '';
let l19L2S3Solved = false;
let l19L2S3DragItemId = null;
let l19L2S3DragFromSlot = null;

// Step 4: Match filters for №19, №20, №21
let l19L2S4Assigned = { n19: null, n20: null, n21: null };
let l19L2S4Checked = null; // null | 'ok' | 'err'

// Step 5: 1 heap -> 2 heaps interactive pillars + quiz
let l19L2S5A = 10;
let l19L2S5B = 17;
let l19L2S5LastBranch = null; // 'a+1' | 'b+1' | 'a*2' | 'b*2'
let l19L2S5Choice = null;
let l19L2S5Solved = false;

// Step 6: Silent Bug in 2-heap solve_19.py
let l19L2S6ClickedLine = null;
let l19L2S6ShowFix = false;

// Step 7: Battle Split IDE (2 heaps: 10, S; +1, *2; >= 77)
let l19L2S7ScaffoldMode = 'frame';
let l19L2S7Code = l19IdeScaffolds.frame;
let l19L2S7Console = {
  ran: false,
  ok: true,
  text: 'Нажми «Запустить», чтобы выполнить f(a, b, m)...',
  ms: ''
};
let l19L2S7Ans19 = '';
let l19L2S7Ans20 = '';
let l19L2S7Ans21 = '';
let l19L2S7Checked = null; // null | 'ok' | 'err'
let l19L2S7ErrHint = '';
let l19L2S7HintOpen = false;

// Step 8: Interactive Condition -> Code Map
let l19L2S8PinnedId = null;

function clearL19BotTimer() {
  if (l19S1BotTimer) {
    clearTimeout(l19S1BotTimer);
    l19S1BotTimer = null;
  }
}

function resetL19Step1Game() {
  clearL19BotTimer();
  l19S1Stones = 11;
  l19S1Turn = 'petya';
  l19S1Moves = [];
}

function renderL19HistoryHtml() {
  if (!l19S1Moves.length) {
    return `<div class="l19-hist-empty">Сделай первый ход за Петю — здесь появится цепочка партии.</div>`;
  }
  return l19S1Moves.map((mv, idx) => {
    const isMe = mv.who === 'petya';
    const rowCls = ['l19-hist-row', 'fade-in'];
    if (mv.end === 'won') rowCls.push('is-win');
    else if (mv.end === 'lost') rowCls.push('is-lose');
    return `
      <div class="${rowCls.join(' ')}">
        <span class="l19-hist-n mono">${String(idx + 1).padStart(2, '0')}</span>
        <span class="l19-who-tag ${isMe ? 'is-me' : 'is-bot'}">${isMe ? 'Ты' : 'Бот'}</span>
        <span class="l19-hist-vals mono">${mv.from} <span class="l19-op-chip">${mv.op}</span> → <strong>${mv.to}</strong></span>
        ${mv.end === 'won' ? '<span class="l19-hist-mark is-win">✓</span>' : (mv.end === 'lost' ? '<span class="l19-hist-mark is-lose">✕</span>' : '')}
      </div>
    `;
  }).join('');
}

function getL19Step1TipText() {
  if (l19S1Turn === 'won') return 'Ход 11 → 12 загнал бота в ловушку: на любой его ответ ты добил до ≥ 25.';
  if (l19S1Turn === 'lost') return 'На 22 бот сразу умножил на 2 и набрал 44. Нажми «Ещё раз» и проверь ход +1.';
  if (l19S1Turn === 'vanya') {
    return l19S1Stones === 12
      ? 'Ты поставил бота на 12 — до 25 ему не дотянуться даже ходом ×2...'
      : `Бот Ваня смотрит на позицию ${l19S1Stones} и выбирает ответ...`;
  }
  if (l19S1Stones === 11) return 'Если пойти ×2 (22), бот сразу добьёт до 44. Попробуй другой первый ход.';
  return `Бот отдал тебе ${l19S1Stones} — ходом ×2 ты сразу наберёшь ${l19S1Stones * 2} ≥ 25.`;
}

function getL19PillarHeightPct(stones) {
  // Visual scale: 0..30 where target 25 sits at 83% (so overflow visibly crosses the dashed 25 line!)
  return Math.min(100, Math.max(18, Math.round((stones / 30) * 100)));
}

function setL19Step1Ghost(op) {
  const ghost = document.getElementById('l19-s1-ghost');
  const lbl = document.getElementById('l19-s1-ghost-lbl');
  if (!ghost) return;
  if (!op || l19S1Turn !== 'petya') {
    ghost.classList.remove('is-visible');
    return;
  }
  const targetVal = op === 'mul' ? l19S1Stones * 2 : l19S1Stones + 1;
  const hPct = getL19PillarHeightPct(targetVal);
  ghost.style.height = `${hPct}%`;
  ghost.classList.toggle('is-danger', targetVal >= 13 && targetVal < 25);
  ghost.classList.toggle('is-win-preview', targetVal >= 25);
  if (lbl) lbl.textContent = `${op === 'mul' ? '×2' : '+1'} → ${targetVal}`;
  ghost.classList.add('is-visible');
}

function updateL19Step1DOM() {
  const pillar = document.getElementById('l19-s1-pillar');
  if (!pillar) {
    renderLessonPlayer();
    return;
  }
  const target = 25;
  const stones = l19S1Stones;
  const hPct = getL19PillarHeightPct(stones);
  const tone = l19S1Turn === 'won' ? 'is-win' : (l19S1Turn === 'lost' ? 'is-lose' : (l19S1Turn === 'vanya' ? 'is-bot' : 'is-a'));
  const rem = Math.max(0, target - stones);

  setL19Step1Ghost(null);
  pillar.style.height = `${hPct}%`;
  pillar.textContent = String(stones);
  pillar.className = `l19-heap-pillar ${tone} mono`;

  const plusBtn = document.getElementById('l19-s1-btn-plus');
  const mulBtn = document.getElementById('l19-s1-btn-mul');
  const replayBtn = document.getElementById('l19-s1-btn-replay');
  const canAct = l19S1Turn === 'petya';
  if (plusBtn) {
    plusBtn.disabled = !canAct;
    plusBtn.textContent = `+1 → ${stones + 1}`;
  }
  if (mulBtn) {
    mulBtn.disabled = !canAct;
    mulBtn.textContent = `×2 → ${stones * 2}`;
  }
  if (replayBtn) {
    replayBtn.classList.toggle('hidden', l19S1Turn === 'petya' || l19S1Turn === 'vanya');
  }

  const badgeEl = document.getElementById('l19-s1-badge');
  if (badgeEl) {
    badgeEl.className = `l19-tel-badge ${l19S1Turn === 'won' ? 'is-win' : (l19S1Turn === 'lost' ? 'is-lose' : (l19S1Turn === 'vanya' ? 'is-thinking' : ''))}`;
    badgeEl.textContent = l19S1Turn === 'won'
      ? 'Победа ✓'
      : (l19S1Turn === 'lost' ? 'Поражение' : (l19S1Turn === 'vanya' ? 'Ходит бот…' : 'Твой ход'));
  }

  const remEl = document.getElementById('l19-s1-rem');
  if (remEl) remEl.textContent = rem === 0 ? '≥ 25 ✓' : `${rem} камн.`;

  const maxEl = document.getElementById('l19-s1-max');
  if (maxEl) maxEl.textContent = `+${stones} (×2)`;

  const tipEl = document.getElementById('l19-s1-tip');
  if (tipEl) tipEl.textContent = getL19Step1TipText();

  const histEl = document.getElementById('l19-s1-hist');
  if (histEl) histEl.innerHTML = renderL19HistoryHtml();
}

function playL19Step1Move(op) {
  if (l19S1Turn !== 'petya') return;
  clearL19BotTimer();
  const prev = l19S1Stones;
  const next = op === 'mul' ? prev * 2 : prev + 1;
  const opTxt = op === 'mul' ? '×2' : '+1';
  l19S1Stones = next;

  if (next >= 25) {
    l19S1Turn = 'won';
    l19S1WonOnce = true;
    l19S1Moves.push({ who: 'petya', op: opTxt, from: prev, to: next, end: 'won' });
    updateL19Step1DOM();
    return;
  }

  l19S1Turn = 'vanya';
  l19S1Moves.push({ who: 'petya', op: opTxt, from: prev, to: next, end: null });
  updateL19Step1DOM();

  // Delayed bot move so student clearly sees their move and then the bot's animated response
  l19S1BotTimer = setTimeout(() => {
    l19S1BotTimer = null;
    if (currentLessonModNum !== '02' || currentLessonKey !== 'l1' || currentLessonStep !== 1) return;
    if (l19S1Turn !== 'vanya') return;

    const cur = l19S1Stones;
    if (cur * 2 >= 25) {
      const vNext = cur * 2;
      l19S1Stones = vNext;
      l19S1Turn = 'lost';
      l19S1Moves.push({ who: 'vanya', op: '×2', from: cur, to: vNext, end: 'lost' });
    } else {
      const vNext = cur + 1;
      l19S1Stones = vNext;
      l19S1Turn = 'petya';
      l19S1Moves.push({ who: 'vanya', op: '+1', from: cur, to: vNext, end: null });
    }
    updateL19Step1DOM();
  }, 680);
}

function updateL19L2Step5DOM() {
  const pilA = document.getElementById('l19-s5-pillar-a');
  const pilB = document.getElementById('l19-s5-pillar-b');
  if (!pilA || !pilB) {
    renderLessonPlayer();
    return;
  }
  const target = 77;
  const a = l19L2S5A;
  const b = l19L2S5B;
  const sum = a + b;
  const rem = Math.max(0, target - sum);
  const maxAdd = Math.max(a, b);
  const pctSum = Math.min(100, Math.round((sum / target) * 100));
  const hA = Math.min(100, Math.max(22, Math.round((a / target) * 145)));
  const hB = Math.min(100, Math.max(22, Math.round((b / target) * 145)));
  const reached = sum >= target;

  pilA.style.height = `${hA}%`;
  pilA.textContent = String(a);
  pilB.style.height = `${hB}%`;
  pilB.textContent = String(b);

  const sumEl = document.getElementById('l19-s5-sum');
  if (sumEl) {
    sumEl.className = `mono ${reached ? 'is-ok' : ''}`;
    sumEl.innerHTML = `<strong>${sum}</strong> / ${target}`;
  }
  const fillEl = document.getElementById('l19-s5-fill');
  if (fillEl) {
    fillEl.style.width = `${pctSum}%`;
    fillEl.className = `l19-pile-fill ${reached ? 'is-win' : ''}`;
  }
  const badgeEl = document.getElementById('l19-s5-badge');
  if (badgeEl) {
    badgeEl.className = `l19-tel-badge mono ${reached ? 'is-win' : ''}`;
    badgeEl.textContent = reached ? 'Сумма ≥ 77 ✓' : `(${a}, ${b})`;
  }
  const remEl = document.getElementById('l19-s5-rem');
  if (remEl) remEl.textContent = rem === 0 ? 'Готово' : `${rem} камн.`;
  const maxEl = document.getElementById('l19-s5-max');
  if (maxEl) maxEl.textContent = `+${maxAdd}`;

  document.querySelectorAll('[data-action="l19-l2-s5-move"]').forEach(btn => {
    btn.disabled = reached;
  });
  document.querySelectorAll('#l19-s5-hlist .l19-h-row').forEach(row => {
    row.classList.toggle('is-hit', row.dataset.br === l19L2S5LastBranch);
  });
}

// ---------------------------------------------------------------------
// L2 STEP 7: REAL STRUCTURAL EVALUATOR FOR 2-HEAP f(a, b, m)
// ---------------------------------------------------------------------
function inspectLesson19IdeCode(codeStr) {
  const src = String(codeStr || '');
  const noComments = src.replace(/#.*$/gm, '');
  const lines = noComments.split(/\r?\n/);

  let winLine = -1;
  let zeroLine = -1;
  for (let idx = 0; idx < lines.length; idx++) {
    const ln = lines[idx];
    if (winLine === -1 && /if\s+.*a\s*\+\s*b\s*>=\s*77/.test(ln)) winLine = idx;
    if (zeroLine === -1 && /if\s+m\s*==\s*0/.test(ln)) zeroLine = idx;
  }
  const hasWinParity = /m\s*%\s*2\s*==\s*0/.test(noComments);
  const winOk = winLine !== -1 && zeroLine !== -1 && winLine < zeroLine && hasWinParity;

  const hasA1 = /f\s*\(\s*a\s*\+\s*1\s*,\s*b\s*,\s*m\s*-\s*1\s*\)/.test(noComments);
  const hasB1 = /f\s*\(\s*a\s*,\s*b\s*\+\s*1\s*,\s*m\s*-\s*1\s*\)/.test(noComments);
  const hasA2 = /f\s*\(\s*a\s*\*\s*2\s*,\s*b\s*,\s*m\s*-\s*1\s*\)/.test(noComments);
  const hasB2 = /f\s*\(\s*a\s*,\s*b\s*\*\s*2\s*,\s*m\s*-\s*1\s*\)/.test(noComments);
  const movesCount = [hasA1, hasB1, hasA2, hasB2].filter(Boolean).length;
  const movesOk = movesCount === 4;

  const hasAny = /any\s*\(\s*h\s*\)/.test(noComments);
  const usesAnyForOpp = /else\s+any\s*\(\s*h\s*\)/.test(noComments);
  const usesAllForOpp = /else\s+all\s*\(\s*h\s*\)/.test(noComments);
  const quantOk = hasAny && (usesAnyForOpp || usesAllForOpp);

  const hasPrint = /print\s*\(/.test(noComments);
  const hasRange = /range\s*\(/.test(noComments);
  const printOk = hasPrint && hasRange;

  return {
    winOk,
    winLine,
    zeroLine,
    hasWinParity,
    movesCount,
    movesOk,
    quantOk,
    usesAnyForOpp,
    usesAllForOpp,
    printOk
  };
}

function solveTwoHeapGameExact(a0, target, mult, anyForOpp) {
  const memo = new Map();
  function f(a, b, m) {
    if (a + b >= target) return m % 2 === 0;
    if (m === 0) return false;
    const key = `${a},${b},${m}`;
    if (memo.has(key)) return memo.get(key);
    const h = [
      f(a + 1, b, m - 1),
      f(a, b + 1, m - 1),
      f(a * mult, b, m - 1),
      f(a, b * mult, m - 1)
    ];
    const res = (m - 1) % 2 === 0
      ? h.some(Boolean)
      : (anyForOpp ? h.some(Boolean) : h.every(Boolean));
    memo.set(key, res);
    return res;
  }
  const r19 = [], r20 = [], r21 = [];
  for (let s = 1; s < target - a0; s++) {
    if (f(a0, s, 2)) r19.push(s);
    if (!f(a0, s, 1) && f(a0, s, 3)) r20.push(s);
    if (!f(a0, s, 2) && f(a0, s, 4)) r21.push(s);
  }
  return { r19, r20, r21 };
}

function evaluateLesson19IdeCode(codeStr) {
  if (!String(codeStr || '').trim()) {
    return { ok: false, text: 'SyntaxError: файл solve_19.py пуст.', ms: '0.001 сек' };
  }
  const chk = inspectLesson19IdeCode(codeStr);
  if (chk.winLine === -1) {
    return { ok: false, text: 'Добавь условие победы: if a + b >= 77: return m % 2 == 0', ms: '0.001 сек' };
  }
  if (chk.zeroLine === -1) {
    return { ok: false, text: 'Добавь выход при нуле ходов: if m == 0: return 0', ms: '0.001 сек' };
  }
  if (chk.zeroLine < chk.winLine) {
    return { ok: true, text: '19: []\n20: []\n21: []\n# Подсказка: if m == 0 стоит РАНЬШЕ if a + b >= 77!', ms: '0.004 сек' };
  }
  if (!chk.hasWinParity) {
    return { ok: false, text: 'Проверь условие победы: нужно return m % 2 == 0', ms: '0.002 сек' };
  }
  if (!chk.movesOk) {
    return { ok: false, text: `В списке h найдено ${chk.movesCount} из 4 ходов: нужны a+1, b+1, a*2, b*2 с m-1.`, ms: '0.002 сек' };
  }
  if (!chk.quantOk) {
    return { ok: false, text: 'Допиши возврат: return any(h) if (m - 1) % 2 == 0 else all(h)', ms: '0.002 сек' };
  }

  const res = solveTwoHeapGameExact(10, 77, 2, chk.usesAnyForOpp && !chk.usesAllForOpp);
  if (chk.usesAnyForOpp && !chk.usesAllForOpp) {
    const firstFew = res.r19.slice(0, 6).join(', ') + (res.r19.length > 6 ? ', ...' : '');
    return {
      ok: true,
      text: `19 (неудачный ход, else any): [${firstFew}]  → min = ${res.r19[0]}\n# Теперь верни else all(h), чтобы получить точные ответы для №20 и №21`,
      ms: '0.018 сек'
    };
  }
  return {
    ok: true,
    text: `19 (else all): [${res.r19.join(', ')}]   # для «неудачного хода» замени else all на else any\n20: [${res.r20.join(', ')}]\n21: [${res.r21.join(', ')}]`,
    ms: '0.021 сек'
  };
}

function syncLesson19IdeEditor() {
  const ta = document.getElementById('ls19-ide-textarea');
  const pre = document.getElementById('ls19-ide-highlight');
  const gut = document.getElementById('ls19-ide-gutter');
  if (!ta || !pre) return;
  const val = ta.value;
  pre.innerHTML = highlightPythonCode(val) + '\n';
  if (gut) {
    const cnt = Math.max(18, val.split('\n').length);
    gut.innerHTML = Array.from({ length: cnt }, (_, idx) => idx + 1).join('<br>');
    gut.scrollTop = ta.scrollTop;
  }
  pre.scrollTop = ta.scrollTop;
  pre.scrollLeft = ta.scrollLeft;

  const chk = inspectLesson19IdeCode(val);
  const map = [
    { id: 'l19-chk-1', ok: chk.winOk },
    { id: 'l19-chk-2', ok: chk.movesOk, badge: `${chk.movesCount}/4` },
    { id: 'l19-chk-3', ok: chk.quantOk },
    { id: 'l19-chk-4', ok: chk.printOk }
  ];
  map.forEach((item, idx) => {
    const row = document.getElementById(item.id);
    if (!row) return;
    row.classList.toggle('is-done', item.ok);
    const dot = row.querySelector('.ls-fill-dot');
    if (dot) dot.textContent = item.ok ? '✓' : String(idx + 1);
    if (item.badge) {
      const b = row.querySelector('.ls-s5-rules-cnt');
      if (b) b.textContent = item.badge;
    }
  });
}

function renderL19GrowingStripHtml(activeBlock, doneCount) {
  const blocks = [
    { num: 1, name: '1. Выход и m' },
    { num: 2, name: '2. Функция f(s, m)' },
    { num: 3, name: '3. Отбор №19–21' },
    { num: 4, name: '4. Две кучи + кэш' }
  ];
  return `
    <div class="ls-grow-strip" aria-label="Сборка файла solve_19.py">
      <span class="ls-grow-file mono">solve_19.py</span>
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

function renderL19SinglePillarHtml(stones, turn) {
  const hPct = getL19PillarHeightPct(stones);
  const tone = turn === 'won' ? 'is-win' : (turn === 'lost' ? 'is-lose' : (turn === 'vanya' ? 'is-bot' : 'is-a'));
  const goalLineBottom = Math.round((25 / 30) * 100); // 83%

  return `
    <div class="l19-stage-well">
      <div class="l19-goal-line" style="bottom: ${goalLineBottom}%;">
        <span class="l19-goal-line-lbl mono">25 · победа</span>
      </div>
      <div id="l19-s1-ghost" class="l19-pillar-ghost" style="height: ${hPct}%;">
        <span id="l19-s1-ghost-lbl" class="l19-ghost-lbl mono"></span>
      </div>
      <div id="l19-s1-pillar" class="l19-heap-pillar ${tone} mono" style="height: ${hPct}%;">${stones}</div>
    </div>
  `;
}

function renderL19Step2AxisSvg(pickedNum, solved) {
  const n = pickedNum || 12;
  const landed = n * 2;
  const isWin = landed >= 25;
  // Map number 10..28 onto x = 36..524
  const mapX = (v) => 36 + ((Math.min(28, Math.max(10, v)) - 10) / 18) * 488;
  const xStart = mapX(n);
  const xEnd = mapX(Math.min(28, landed));
  const x25 = mapX(25);
  const x13 = mapX(13);
  const x24 = mapX(24);
  const midX = (xStart + xEnd) / 2;
  const arcY = 20;

  return `
    <svg class="l19-svg-axis" viewBox="0 0 560 116" role="img" aria-label="Числовая ось прыжка ${n} × 2 = ${landed}">
      <!-- Shaded W1 zone once solved -->
      ${solved ? `<rect x="${x13 - 6}" y="70" width="${x24 - x13 + 12}" height="24" rx="5" class="l19-axis-w1-band" />` : ''}

      <!-- Finish zone >= 25 -->
      <rect x="${x25}" y="12" width="${560 - x25 - 12}" height="82" rx="6" class="l19-axis-goal-zone" />
      <line x1="${x25}" y1="12" x2="${x25}" y2="94" class="l19-axis-goal-line" />
      <text x="${x25 + 6}" y="25" class="l19-axis-goal-txt">≥ 25 · победа</text>

      <!-- Baseline -->
      <line x1="28" y1="82" x2="538" y2="82" class="l19-axis-base" />

      <!-- Key ticks -->
      ${[10, 12, 13, 16, 20, 24, 25].map(t => {
    const tx = mapX(t);
    return `
          <line x1="${tx}" y1="77" x2="${tx}" y2="87" class="l19-axis-tick" />
          <text x="${tx}" y="104" text-anchor="middle" class="l19-axis-tick-txt ${t === 25 ? 'is-goal' : ''}">${t}</text>
        `;
  }).join('')}

      <!-- Jump arc n -> n*2 -->
      <path d="M ${xStart} 76 Q ${midX} ${arcY}, ${xEnd} 76" class="l19-axis-arc ${isWin ? 'is-win' : 'is-lose'}" />
      <rect x="${midX - 38}" y="${arcY + 12}" width="76" height="20" rx="5" class="l19-svg-edge-bg ${isWin ? 'is-win-chip' : 'is-lose-chip'}" />
      <text x="${midX}" y="${arcY + 26}" text-anchor="middle" class="l19-svg-edge-txt ${isWin ? 'is-win-chip' : 'is-lose-chip'}">×2 = ${landed}</text>

      <!-- Start & landing dots -->
      <circle cx="${xStart}" cy="82" r="6" class="l19-axis-dot is-start" />
      <circle cx="${xEnd}" cy="82" r="7" class="l19-axis-dot ${isWin ? 'is-win' : 'is-lose'}" />
    </svg>
  `;
}

function renderL19BundleStripHtml(activeNum, mode, diffNote) {
  const isCode = mode === 'code';
  const items = [
    { num: 19, tag: '№19', who: 'Ваня · 1-й ход', meta: isCode ? 'f(s, 2)' : '7 (неуд.) / 12 (люб.)' },
    { num: 20, tag: '№20', who: 'Петя · 2-й ход', meta: isCode ? 'not f(s,1) & f(s,3)' : '6 и 11 (не 1-м)' },
    { num: 21, tag: '№21', who: 'Ваня · 1–2 ход', meta: isCode ? 'not f(s,2) & f(s,4)' : '10 (не гар. 1-м)' }
  ];
  return `
    <div class="l19-bundle-wrap">
      <div class="l19-bundle-strip" aria-label="Связка заданий №19, №20, №21">
        ${items.map(it => {
    const isActive = it.num === activeNum;
    const isDone = activeNum > it.num;
    const cls = ['l19-b-step'];
    if (isActive) cls.push('is-active');
    else if (isDone) cls.push('is-done');
    return `
            <div class="${cls.join(' ')}">
              <div class="l19-b-top">
                <span class="l19-b-num mono">${isDone ? '✓ ' : ''}${it.tag}</span>
                <span class="l19-b-who">${it.who}</span>
              </div>
              <span class="l19-b-meta mono">${isDone || isActive || isCode ? it.meta : 'дальше в уроке'}</span>
            </div>
          `;
  }).join('')}
      </div>
      ${diffNote ? `<div class="l19-diff-note">${diffNote}</div>` : ''}
    </div>
  `;
}

function renderL19Step3TreeSvg(sVal) {
  const b1 = sVal + 1;
  const b2 = sVal * 2;
  const b1Win = b1 >= 13;
  const b2Win = b2 >= 13;
  const verdict = b1Win && b2Win
    ? 'Обе ветки ✓ → Ваня выигрывает при любом ходе Пети (all)'
    : (b1Win || b2Win
      ? (sVal === 7
        ? 'Правая ветка ✓ (7 → 14 → 28) → при неудачном ходе Пети работает any!'
        : 'Левая ветка ✕ → гарантии при любой игре (all) нет, но при ошибке Пети Ваня добьёт')
      : 'Обе ветки ✕ → Ваня не успеет добить за 1 ход');
  return `
    <svg class="l19-svg-tree" viewBox="0 0 540 198" role="img" aria-label="Дерево ходов из позиции ${sVal}">
      <!-- Smooth Bezier edges -->
      <path d="M 270 54 C 270 86, 155 74, 155 106" class="l19-svg-edge-path ${b1Win ? 'is-win' : 'is-lose'}" />
      <path d="M 270 54 C 270 86, 385 74, 385 106" class="l19-svg-edge-path ${b2Win ? 'is-win' : 'is-lose'}" />

      <!-- Edge chips -->
      <rect x="184" y="64" width="32" height="20" rx="5" class="l19-svg-edge-bg" />
      <text x="200" y="78" text-anchor="middle" class="l19-svg-edge-txt">+1</text>

      <rect x="324" y="64" width="32" height="20" rx="5" class="l19-svg-edge-bg" />
      <text x="340" y="78" text-anchor="middle" class="l19-svg-edge-txt">×2</text>

      <!-- Root circular token -->
      <text x="270" y="13" text-anchor="middle" class="l19-svg-node-sub">Ход Пети</text>
      <circle cx="270" cy="40" r="22" class="l19-svg-circle is-root" />
      <text x="270" y="45" text-anchor="middle" class="l19-svg-circle-val">${sVal}</text>

      <!-- Left child circular token + outside caption -->
      <circle cx="155" cy="126" r="21" class="l19-svg-circle ${b1Win ? 'is-win' : 'is-lose'}" />
      <text x="155" y="131" text-anchor="middle" class="l19-svg-circle-val ${b1Win ? 'is-win' : 'is-lose'}">${b1}</text>
      <text x="155" y="164" text-anchor="middle" class="l19-svg-node-sub ${b1Win ? 'is-win' : 'is-lose'}">${b1Win ? `Ваня ×2 → ${b1 * 2} ≥ 25 ✓` : `макс. ${b1 * 2} < 25 ✕`}</text>

      <!-- Right child circular token + outside caption -->
      <circle cx="385" cy="126" r="21" class="l19-svg-circle ${b2Win ? 'is-win' : 'is-lose'}" />
      <text x="385" y="131" text-anchor="middle" class="l19-svg-circle-val ${b2Win ? 'is-win' : 'is-lose'}">${b2}</text>
      <text x="385" y="164" text-anchor="middle" class="l19-svg-node-sub ${b2Win ? 'is-win' : 'is-lose'}">${b2Win ? `Ваня ×2 → ${b2 * 2} ≥ 25 ✓` : `макс. ${b2 * 2} < 25 ✕`}</text>

      <!-- Clean bottom verdict -->
      <text x="270" y="190" text-anchor="middle" class="l19-svg-verdict-txt ${b1Win && b2Win ? 'is-win' : (sVal === 7 ? 'is-win' : 'is-lose')}">
        ${verdict}
      </text>
    </svg>
  `;
}

function renderL19Step4TargetSvg(previewS) {
  const plusRes = previewS + 1;
  const mulRes = previewS * 2;
  const plusHit = plusRes === 12;
  const mulHit = mulRes === 12;
  const anyHit = plusHit || mulHit;

  return `
    <svg class="l19-svg-tree is-compact" viewBox="0 0 560 132" role="img" aria-label="Ходы из ${previewS} к мишени 12">
      <!-- Top arc (+1) -->
      <path d="M 110 56 Q 270 8, ${plusHit ? 430 : 310} ${plusHit ? 56 : 36}" class="l19-svg-edge-path ${plusHit ? 'is-win' : 'is-dim'}" />
      <rect x="210" y="16" width="66" height="20" rx="5" class="l19-svg-edge-bg ${plusHit ? 'is-win-chip' : ''}" />
      <text x="243" y="30" text-anchor="middle" class="l19-svg-edge-txt ${plusHit ? 'is-win-chip' : ''}">+1 → ${plusRes}</text>

      <!-- Bottom arc (×2) -->
      <path d="M 110 76 Q 270 124, ${mulHit ? 430 : 310} ${mulHit ? 76 : 96}" class="l19-svg-edge-path ${mulHit ? 'is-win' : 'is-dim'}" />
      <rect x="210" y="96" width="66" height="20" rx="5" class="l19-svg-edge-bg ${mulHit ? 'is-win-chip' : ''}" />
      <text x="243" y="110" text-anchor="middle" class="l19-svg-edge-txt ${mulHit ? 'is-win-chip' : ''}">×2 → ${mulRes}</text>

      <!-- Source node S -->
      <circle cx="88" cy="66" r="24" class="l19-svg-circle is-focus" />
      <text x="88" y="71" text-anchor="middle" class="l19-svg-circle-val">${previewS}</text>
      <text x="88" y="106" text-anchor="middle" class="l19-svg-node-sub">Ход Пети</text>

      <!-- Miss dots if neither hits on that arc -->
      ${!plusHit ? `<circle cx="316" cy="36" r="13" class="l19-svg-circle is-dim" /><text x="316" y="40" text-anchor="middle" class="l19-svg-mini-val">${plusRes}</text>` : ''}
      ${!mulHit ? `<circle cx="316" cy="96" r="13" class="l19-svg-circle is-dim" /><text x="316" y="100" text-anchor="middle" class="l19-svg-mini-val">${mulRes}</text>` : ''}

      <!-- Target Trap 12 -->
      <circle cx="456" cy="66" r="28" class="l19-svg-circle ${anyHit ? 'is-win' : 'is-lose'}" />
      <text x="456" y="71" text-anchor="middle" class="l19-svg-circle-val ${anyHit ? 'is-win' : 'is-lose'}">12</text>
      <text x="456" y="109" text-anchor="middle" class="l19-svg-node-sub ${anyHit ? 'is-win' : 'is-lose'}">${anyHit ? 'Попадание в 12 ✓' : 'Ловушка (цель)'}</text>
    </svg>
  `;
}

function renderL19Step5TreeSvg(rootVal, activeBranch) {
  const isTen = rootVal === 10;
  const isPlus = activeBranch === 'plus';
  const leftMid = rootVal + 1;
  const rightMid = rootVal * 2;

  const leftLeafEdge = isTen ? '+1' : '×2';
  const rightLeafEdge = isTen ? '×2' : '+1 / ×2';
  const rightLeafWin = isTen;

  return `
    <svg class="l19-svg-tree is-tall" viewBox="0 0 560 242" role="img" aria-label="Трёхуровневое дерево ходов из ${rootVal}">
      <!-- Level 0 -> Level 1 -->
      <path d="M 280 50 C 280 78, 160 66, 160 96" class="l19-svg-edge-path ${isPlus ? 'is-active' : 'is-dim'}" />
      <path d="M 280 50 C 280 78, 400 66, 400 96" class="l19-svg-edge-path ${!isPlus ? 'is-active' : 'is-dim'}" />

      <rect x="190" y="60" width="32" height="19" rx="5" class="l19-svg-edge-bg ${isPlus ? 'is-active' : ''}" />
      <text x="206" y="73" text-anchor="middle" class="l19-svg-edge-txt ${isPlus ? 'is-active' : ''}">+1</text>

      <rect x="338" y="60" width="32" height="19" rx="5" class="l19-svg-edge-bg ${!isPlus ? 'is-active' : ''}" />
      <text x="354" y="73" text-anchor="middle" class="l19-svg-edge-txt ${!isPlus ? 'is-active' : ''}">×2</text>

      <!-- Level 1 -> Level 2 -->
      <line x1="160" y1="138" x2="160" y2="174" class="l19-svg-edge-path ${isPlus ? 'is-win' : 'is-dim'}" />
      <line x1="400" y1="138" x2="400" y2="174" class="l19-svg-edge-path ${!isPlus ? (rightLeafWin ? 'is-win' : 'is-lose') : 'is-dim'}" />

      <rect x="142" y="146" width="36" height="18" rx="5" class="l19-svg-edge-bg ${isPlus ? 'is-win-chip' : ''}" />
      <text x="160" y="159" text-anchor="middle" class="l19-svg-edge-txt ${isPlus ? 'is-win-chip' : ''}">${leftLeafEdge}</text>

      <rect x="372" y="146" width="56" height="18" rx="5" class="l19-svg-edge-bg ${!isPlus ? (rightLeafWin ? 'is-win-chip' : 'is-lose-chip') : ''}" />
      <text x="400" y="159" text-anchor="middle" class="l19-svg-edge-txt ${!isPlus ? (rightLeafWin ? 'is-win-chip' : 'is-lose-chip') : ''}">${rightLeafEdge}</text>

      <!-- Root Circle -->
      <text x="280" y="12" text-anchor="middle" class="l19-svg-node-sub">Ход Пети</text>
      <circle cx="280" cy="34" r="20" class="l19-svg-circle is-root" />
      <text x="280" y="39" text-anchor="middle" class="l19-svg-circle-val">${rootVal}</text>

      <!-- Clickable Mid Circles (Petya's move -> Vanya's turn) -->
      <g class="l19-svg-clickable" data-action="l19-s5-branch" data-br="plus">
        <circle cx="160" cy="116" r="21" class="l19-svg-circle ${isPlus ? 'is-focus' : 'is-dim'}" />
        <text x="160" y="121" text-anchor="middle" class="l19-svg-circle-val">${leftMid}</text>
        <text x="116" y="120" text-anchor="end" class="l19-svg-node-sub">Ваня:</text>
      </g>

      <g class="l19-svg-clickable" data-action="l19-s5-branch" data-br="mul">
        <circle cx="400" cy="116" r="21" class="l19-svg-circle ${!isPlus ? 'is-focus' : 'is-dim'}" />
        <text x="400" y="121" text-anchor="middle" class="l19-svg-circle-val">${rightMid}</text>
        <text x="444" y="120" text-anchor="start" class="l19-svg-node-sub">:Ваня</text>
      </g>

      <!-- Leaf Circles + Outside Captions -->
      <circle cx="160" cy="196" r="21" class="l19-svg-circle is-win ${isPlus ? '' : 'is-dim'}" />
      <text x="160" y="201" text-anchor="middle" class="l19-svg-circle-val is-win">12</text>
      <text x="160" y="233" text-anchor="middle" class="l19-svg-node-sub ${isPlus ? 'is-win' : ''}">Ловушка → победа Вани 2-м ✓</text>

      <circle cx="400" cy="196" r="21" class="l19-svg-circle ${rightLeafWin ? 'is-win' : 'is-lose'} ${!isPlus ? '' : 'is-dim'}" />
      <text x="400" y="201" text-anchor="middle" class="l19-svg-circle-val ${rightLeafWin ? 'is-win' : 'is-lose'}">${isTen ? '40' : '✕'}</text>
      <text x="400" y="233" text-anchor="middle" class="l19-svg-node-sub ${!isPlus ? (rightLeafWin ? 'is-win' : 'is-lose') : ''}">${isTen ? '≥ 25 → победа Вани 1-м ✓' : '11 или 20 → победит Петя ✕'}</text>
    </svg>
  `;
}

function renderL19QuantMiniSvg(type) {
  const isAny = type === 'any';
  return `
    <svg class="l19-quant-svg" viewBox="0 0 180 76" aria-hidden="true">
      <path d="M 90 22 C 90 42, 46 36, 46 54" class="l19-svg-edge-path is-win" />
      <path d="M 90 22 C 90 42, 134 36, 134 54" class="l19-svg-edge-path ${isAny ? 'is-dim' : 'is-win'}" />
      <circle cx="90" cy="16" r="13" class="l19-svg-circle is-win" />
      <text x="90" y="20" text-anchor="middle" class="l19-svg-mini-val is-win">✓</text>
      <circle cx="46" cy="58" r="13" class="l19-svg-circle is-win" />
      <text x="46" y="62" text-anchor="middle" class="l19-svg-mini-val is-win">✓</text>
      <circle cx="134" cy="58" r="13" class="l19-svg-circle ${isAny ? 'is-dim' : 'is-win'}" />
      <text x="134" y="62" text-anchor="middle" class="l19-svg-mini-val ${isAny ? '' : 'is-win'}">${isAny ? '✕' : '✓'}</text>
    </svg>
  `;
}

function renderL19L2TraceSvg(frame) {
  const lCls = frame.left.state === 'ok' ? 'is-win' : (frame.left.state === 'err' ? 'is-lose' : 'is-dim');
  const rCls = frame.right.state === 'ok' ? 'is-win' : (frame.right.state === 'err' ? 'is-lose' : 'is-dim');
  const rootCls = frame.rootVal === 'True' ? 'is-win' : (frame.rootVal === 'False' ? 'is-lose' : 'is-root');
  const hKnown = frame.left.val !== '?' && frame.right.val !== '?';
  return `
    <svg class="l19-svg-tree" viewBox="0 0 540 202" role="img" aria-label="Дерево рекурсии ${esc(frame.rootLabel)}">
      <path d="M 270 54 C 270 86, 155 74, 155 106" class="l19-svg-edge-path ${lCls}" />
      <path d="M 270 54 C 270 86, 385 74, 385 106" class="l19-svg-edge-path ${rCls}" />

      <rect x="166" y="64" width="60" height="19" rx="5" class="l19-svg-edge-bg" />
      <text x="196" y="77" text-anchor="middle" class="l19-svg-edge-txt">s+1, m-1</text>

      <rect x="314" y="64" width="60" height="19" rx="5" class="l19-svg-edge-bg" />
      <text x="344" y="77" text-anchor="middle" class="l19-svg-edge-txt">s*2, m-1</text>

      <!-- Root token -->
      <text x="270" y="13" text-anchor="middle" class="l19-svg-node-sub">${esc(frame.rootLabel)}</text>
      <circle cx="270" cy="40" r="21" class="l19-svg-circle ${rootCls}" />
      <text x="270" y="45" text-anchor="middle" class="l19-svg-circle-val ${rootCls}">${frame.rootVal === '?' ? 'f' : (frame.rootVal === 'True' ? 'T' : 'F')}</text>

      <!-- Left child token + outside labels -->
      <circle cx="155" cy="126" r="21" class="l19-svg-circle ${lCls}" />
      <text x="155" y="131" text-anchor="middle" class="l19-svg-circle-val ${lCls}">${frame.left.val === '?' ? '?' : (frame.left.val === 'True' ? '✓' : '✕')}</text>
      <text x="155" y="160" text-anchor="middle" class="l19-svg-mini-val ${lCls}">${esc(frame.left.call)} = ${esc(frame.left.val)}</text>
      <text x="155" y="174" text-anchor="middle" class="l19-svg-node-sub ${lCls}">${esc(frame.left.sub || 'ожидает расчёта...')}</text>

      <!-- Right child token + outside labels -->
      <circle cx="385" cy="126" r="21" class="l19-svg-circle ${rCls}" />
      <text x="385" y="131" text-anchor="middle" class="l19-svg-circle-val ${rCls}">${frame.right.val === '?' ? '?' : (frame.right.val === 'True' ? '✓' : '✕')}</text>
      <text x="385" y="160" text-anchor="middle" class="l19-svg-mini-val ${rCls}">${esc(frame.right.call)} = ${esc(frame.right.val)}</text>
      <text x="385" y="174" text-anchor="middle" class="l19-svg-node-sub ${rCls}">${esc(frame.right.sub || 'ожидает расчёта...')}</text>

      <text x="270" y="196" text-anchor="middle" class="l19-svg-verdict-txt ${hKnown ? (frame.rootVal === 'False' ? 'is-lose' : 'is-win') : ''}">
        ${hKnown ? `h = [${frame.left.val}, ${frame.right.val}] → all(h) = ${frame.rootVal === '?' ? '...' : frame.rootVal}` : `h = [${frame.left.val}, ${frame.right.val}]`}
      </text>
    </svg>
  `;
}

function renderL19TwoHeapsLabHtml() {
  const target = 77;
  const a = l19L2S5A;
  const b = l19L2S5B;
  const sum = a + b;
  const rem = Math.max(0, target - sum);
  const maxAdd = Math.max(a, b);
  const pctSum = Math.min(100, Math.round((sum / target) * 100));
  const hA = Math.min(100, Math.max(18, Math.round((a / target) * 145)));
  const hB = Math.min(100, Math.max(18, Math.round((b / target) * 145)));
  const reached = sum >= target;
  const branches = [
    { key: 'a+1', code: 'f(a + 1, b, m - 1)', desc: '+1 в первую' },
    { key: 'b+1', code: 'f(a, b + 1, m - 1)', desc: '+1 во вторую' },
    { key: 'a*2', code: 'f(a * 2, b, m - 1)', desc: '×2 первую' },
    { key: 'b*2', code: 'f(a, b * 2, m - 1)', desc: '×2 вторую' }
  ];

  return `
    <div class="ls-surface-card">
      <div class="ls-card-head">
        <span class="ls-card-title">Попробуй 4 хода на двух кучах (цель: сумма ≥ 77)</span>
        <button type="button" class="ls-tour-replay" data-action="l19-l2-s5-reset">Сбросить (10, 17)</button>
      </div>

      <div class="l19-sum-bar-wrap ls-mt-12">
        <div class="l19-sum-meta">
          <span>Сумма двух куч <code>a + b</code></span>
          <span id="l19-s5-sum" class="mono ${reached ? 'is-ok' : ''}"><strong>${sum}</strong> / ${target}</span>
        </div>
        <div class="l19-pile-bar" aria-hidden="true">
          <div id="l19-s5-fill" class="l19-pile-fill ${reached ? 'is-win' : ''}" style="width: ${pctSum}%;"></div>
        </div>
      </div>

      <div class="l19-sim-split ls-mt-14">
        <div class="l19-sim-left">
          <div class="l19-heaps-grid">
            <div class="l19-heap-card">
              <span class="l19-heap-lbl">Куча a</span>
              <div class="l19-heap-well">
                <div id="l19-s5-pillar-a" class="l19-heap-pillar is-a mono" style="height: ${hA}%;">${a}</div>
              </div>
            </div>
            <div class="l19-heap-card">
              <span class="l19-heap-lbl">Куча b</span>
              <div class="l19-heap-well">
                <div id="l19-s5-pillar-b" class="l19-heap-pillar is-b mono" style="height: ${hB}%;">${b}</div>
              </div>
            </div>
          </div>

          <div class="l19-moves-4">
            <button type="button" class="ws-key ws-key-outline l19-mv-btn" ${reached ? 'disabled' : ''} data-action="l19-l2-s5-move" data-mv="a+1">+1 в a</button>
            <button type="button" class="ws-key ws-key-outline l19-mv-btn" ${reached ? 'disabled' : ''} data-action="l19-l2-s5-move" data-mv="b+1">+1 в b</button>
            <button type="button" class="ws-key ws-key-outline l19-mv-btn is-a" ${reached ? 'disabled' : ''} data-action="l19-l2-s5-move" data-mv="a*2">×2 кучу a</button>
            <button type="button" class="ws-key ws-key-outline l19-mv-btn is-b" ${reached ? 'disabled' : ''} data-action="l19-l2-s5-move" data-mv="b*2">×2 кучу b</button>
          </div>
        </div>

        <div class="l19-sim-right">
          <div class="l19-telemetry">
            <div class="l19-tel-head">
              <span class="l19-tel-title">Анализ позиции</span>
              <span id="l19-s5-badge" class="l19-tel-badge mono ${reached ? 'is-win' : ''}">${reached ? 'Сумма ≥ 77 ✓' : `(${a}, ${b})`}</span>
            </div>
            <div class="l19-stats-2">
              <div class="l19-stat-box">
                <span class="l19-stat-lbl">До победы</span>
                <strong id="l19-s5-rem" class="mono">${rem === 0 ? 'Готово' : `${rem} камн.`}</strong>
              </div>
              <div class="l19-stat-box">
                <span class="l19-stat-lbl">Макс. ход (×2)</span>
                <strong id="l19-s5-max" class="mono is-ok">+${maxAdd}</strong>
              </div>
            </div>
          </div>

          <div class="l19-h-trace">
            <div class="l19-h-trace-lbl">Какая ветка списка <code>h</code> сработала:</div>
            <div id="l19-s5-hlist" class="l19-h-list mono">
              ${branches.map(br => `
                <div class="l19-h-row ${l19L2S5LastBranch === br.key ? 'is-hit' : ''}" data-br="${br.key}">
                  <span>${br.code}</span>
                  <span class="l19-h-desc">${br.desc}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ---------------------------------------------------------------------
// LESSON 1 (l1): GAME LOGIC, POSITIONS & ANY/ALL (6 STEPS, ZERO PYTHON)
// ---------------------------------------------------------------------
function renderLesson19L1Flow(stepAnimCls, fbAnimCls) {
  let headTitle = '';
  let headSub = '';
  let bodyHtml = '';
  let nextLabel = 'Дальше →';

  // ==================== STEP 1: PLAY AGAINST BOT (CLEAN BRILLIANT STAGE) ====================
  if (currentLessonStep === 1) {
    const remS1 = Math.max(0, 25 - l19S1Stones);

    headTitle = 'Сыграй партию против бота';
    headSub = 'В куче 11 камней. За ход можно добавить +1 или умножить на ×2. Побеждает тот, кто первым перешагнёт черту 25.';

    bodyHtml = `
      <div class="ls-surface-card l19-clean-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Партия против бота Вани · Цель ≥ 25</span>
          <button type="button" class="ls-tour-replay" data-action="l19-s1-reset">Начать заново</button>
        </div>

        <div class="l19-sim-split ls-mt-14">
          <div class="l19-sim-left">
            ${renderL19SinglePillarHtml(l19S1Stones, l19S1Turn)}

            <div class="ls-sim-controls">
              <button id="l19-s1-btn-plus" type="button" class="ws-key ws-key-primary" ${l19S1Turn !== 'petya' ? 'disabled' : ''} data-action="l19-s1-move" data-op="plus" data-l19-hover="plus">
                +1 → ${l19S1Stones + 1}
              </button>
              <button id="l19-s1-btn-mul" type="button" class="ws-key ws-key-primary" ${l19S1Turn !== 'petya' ? 'disabled' : ''} data-action="l19-s1-move" data-op="mul" data-l19-hover="mul">
                ×2 → ${l19S1Stones * 2}
              </button>
              <button id="l19-s1-btn-replay" type="button" class="ws-key ws-key-outline ${l19S1Turn === 'petya' || l19S1Turn === 'vanya' ? 'hidden' : ''}" data-action="l19-s1-reset">Ещё раз</button>
            </div>
          </div>

          <div class="l19-sim-right">
            <div class="l19-tel-flat">
              <div class="l19-tel-head">
                <span class="l19-tel-title">Позиция</span>
                <span id="l19-s1-badge" class="l19-tel-badge ${l19S1Turn === 'won' ? 'is-win' : (l19S1Turn === 'lost' ? 'is-lose' : (l19S1Turn === 'vanya' ? 'is-thinking' : ''))}">
                  ${l19S1Turn === 'won' ? 'Победа ✓' : (l19S1Turn === 'lost' ? 'Поражение' : (l19S1Turn === 'vanya' ? 'Ходит бот…' : 'Твой ход'))}
                </span>
              </div>
              <div class="l19-inline-metrics">
                <div class="l19-metric-item">
                  <span class="l19-stat-lbl">До 25</span>
                  <strong id="l19-s1-rem" class="mono">${remS1 === 0 ? '≥ 25 ✓' : `${remS1} камн.`}</strong>
                </div>
                <span class="l19-metric-sep" aria-hidden="true"></span>
                <div class="l19-metric-item">
                  <span class="l19-stat-lbl">Макс. ход</span>
                  <strong id="l19-s1-max" class="mono is-ok">+${l19S1Stones} (×2)</strong>
                </div>
              </div>
              <div id="l19-s1-tip" class="l19-tel-tip">${getL19Step1TipText()}</div>
            </div>

            <div class="l19-history-box">
              <div class="l19-history-head">Ходы партии</div>
              <div id="l19-s1-hist" class="l19-history-list">
                ${renderL19HistoryHtml()}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== STEP 2: NUMBER AXIS JUMP TO 25 ====================
  else if (currentLessonStep === 2) {
    const nums = [10, 11, 12, 13, 14, 15, 16, 18, 20, 24];
    headTitle = 'Думаем с конца: зона победы за 1 ход';
    headSub = 'Кликай по числам ниже, чтобы увидеть прыжок ×2 на числовой оси. Найди минимальное число, перелетающее черту 25.';

    bodyHtml = `
      <div class="ls-surface-card l19-clean-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Прыжок ×2 к финишу 25</span>
          <span class="ls-card-meta">${l19S2Solved ? 'Граница найдена: 13..24 ✓' : 'Найди минимальное число с победой за 1 ход'}</span>
        </div>

        <div class="ls-mt-12">
          ${renderL19Step2AxisSvg(l19S2Picked, l19S2Solved)}
        </div>

        <div class="l19-pill-row ls-mt-12 mono">
          ${nums.map(n => {
      const isActive = l19S2Picked === n;
      const isW1 = l19S2Solved && n >= 13;
      const isTrap = l19S2Solved && n === 12;
      const isWrong = l19S2UserClicked && isActive && n !== 13;
      const cls = ['l19-axis-btn'];
      if (isW1) cls.push('is-win');
      else if (isTrap) cls.push('is-lose');
      else if (isWrong) cls.push('is-wrong');
      if (isActive) cls.push('is-active');
      return `<button type="button" class="${cls.join(' ')}" data-action="l19-s2-pick" data-num="${n}">${n}</button>`;
    }).join('')}
        </div>

        ${l19S2UserClicked ? `
          <div class="ls-feedback-card ${l19S2Solved ? 'is-ok' : 'is-err'} ls-mt-14${fbAnimCls}">
            ${l19S2Solved
              ? '<strong>Верно — 13.</strong> Любое число от <code>13</code> до <code>24</code> перелетает черту <code>25</code> за один ход <code>×2</code>. А <code>12</code> — последняя клетка до границы (<code>12 × 2 = 24</code>).'
              : (l19S2Picked < 13
                ? `<code>${l19S2Picked} × 2 = ${l19S2Picked * 2}</code> — не долетает до черты <code>25</code>. Попробуй число правее.`
                : `<code>${l19S2Picked} × 2 = ${l19S2Picked * 2} ≥ 25</code> — победа есть, но ищем <strong>минимальное</strong> такое число. Проверь левее!`)}
          </div>
        ` : ''}
      </div>
    `;
  }

  // ==================== STEP 3: №19 — TRAP 12 (ALL) VS BAD MOVE 7 (ANY) ====================
  else if (currentLessonStep === 3) {
    const sVal = l19S3InspectS;
    const picked = l19S3BadMoveOpts.find(o => o.id === l19S3Choice);

    headTitle = '№19: победа Вани его 1-м ходом';
    headSub = 'Одна игра на ЕГЭ даёт сразу 3 задания: №19, №20 и №21. Начинаем с №19 — здесь выигрывает Ваня своим 1-м ходом, но бывают две разные формулировки.';

    bodyHtml = `
      ${renderL19BundleStripHtml(19, 'logic', '<strong>Условие №19:</strong> победа Вани за 1 ход. Если сказано «при любой игре Пети» — ищем <code>all</code> (<code>12</code>). Если «после неудачного хода Пети» — ищем <code>any</code> (<code>7</code>).')}

      <div class="ls-surface-card l19-clean-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Дерево первых ходов Пети</span>
          <div class="ls-lab-presets">
            <button type="button" class="ls-lab-preset mono ${sVal === 12 ? 'is-active' : ''}" data-action="l19-s3-root" data-val="12">12 (all)</button>
            <button type="button" class="ls-lab-preset mono ${sVal === 11 ? 'is-active' : ''}" data-action="l19-s3-root" data-val="11">11</button>
            <button type="button" class="ls-lab-preset mono ${sVal === 7 ? 'is-active' : ''}" data-action="l19-s3-root" data-val="7">7 (неуд.)</button>
          </div>
        </div>

        <div class="ls-mt-12">
          ${renderL19Step3TreeSvg(sVal)}
        </div>

        <div class="ls-step-caption ls-mt-12">
          ${sVal === 12
            ? 'Из <code>12</code> <strong>КАЖДЫЙ</strong> ход Пети (<code>all</code>) отдаёт Ване победу за 1 ход → <code>12</code> — ответ №19 «при любой игре Пети».'
            : (sVal === 7
              ? 'Из <code>7</code> достаточно <strong>ОДНОГО</strong> неудачного хода Пети (<code>×2 → 14</code>), и Ваня сразу добьёт <code>×2 → 28 ≥ 25</code>.'
              : 'Из <code>11</code> левая ветка (<code>+1 → 12</code>) не даёт Ване победу за 1 ход — значит при умной игре Пети <code>11</code> не подходит.')}
        </div>

        <div class="ls-task-q ls-mt-14">
          Проверь себя по №19 (неудачный ход): какое <strong>минимальное S</strong> позволит Ване добить за 1 ход, если Петя ошибётся ходом <code>×2</code> (то есть <code>S × 2 × 2 ≥ 25</code>)?
        </div>
        <div class="ls-quiz-grid ls-mt-12">
          ${l19S3BadMoveOpts.map(opt => {
      const cls = ['ls-quiz-btn', 'mono'];
      if (picked && opt.ok) cls.push('is-correct');
      else if (picked && l19S3Choice === opt.id && !opt.ok) cls.push('is-wrong');
      return `<button type="button" class="${cls.join(' ')}" data-action="l19-s3-ans" data-val="${opt.id}">${opt.label}</button>`;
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

  // ==================== STEP 4: №20 — FIND 6 AND 11 (HITTING TRAP 12) ====================
  else if (currentLessonStep === 4) {
    const candidates = [5, 6, 7, 8, 9, 10, 11];
    const has6 = l19S4Found.has(6);
    const has11 = l19S4Found.has(11);
    const allFound = has6 && has11;
    const trapPicked = l19S4TrapOpts.find(o => o.id === l19S4TrapChoice);

    headTitle = '№20: победа Пети его 2-м ходом';
    headSub = 'Та же самая игра, но теперь ищем победу Пети (а не Вани) на 1 ход глубже. Покликай числа ниже, чтобы найти 2 хода прямо в ловушку 12.';

    bodyHtml = `
      ${renderL19BundleStripHtml(20, 'logic', '<strong>Что поменялось от №19 к №20:</strong> теперь выигрывает <strong>Петя</strong> (а не Ваня), нужен его <strong>2-й ход</strong>, и добавлен запрет — Петя <em>не может</em> выиграть 1-м ходом.')}

      <div class="ls-surface-card l19-clean-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Покликай числа и найди 2 прямых попадания в ловушку 12</span>
          <span class="ls-card-meta mono">Найдено: ${(has6 ? 1 : 0) + (has11 ? 1 : 0)} / 2</span>
        </div>

        <div class="ls-mt-12">
          ${renderL19Step4TargetSvg(l19S4PreviewS)}
        </div>

        <div class="l19-pill-row is-seven ls-mt-12 mono">
          ${candidates.map(n => {
      const isHit = l19S4Found.has(n);
      const cls = ['l19-axis-btn'];
      if (isHit) cls.push('is-win');
      if (l19S4PreviewS === n) cls.push('is-active');
      return `<button type="button" class="${cls.join(' ')}" data-action="l19-s4-pick" data-num="${n}">${isHit ? `${n} ✓` : n}</button>`;
    }).join('')}
        </div>

        ${allFound ? `
          <div class="ls-feedback-card is-ok ls-mt-12${fbAnimCls}">
            <strong>Точно — 6 и 11.</strong> Из <code>6</code> Петя ходит <code>×2 → 12</code>, из <code>11</code> — <code>+1 → 12</code>. Оба ответа №20 найдены.
          </div>
        ` : ''}

        <div class="ls-task-q ls-mt-14">Ловушка №20: подходит ли число <code>13</code> в ответ задания №20?</div>
        <div class="ls-strat-case-btns ls-mt-12">
          ${l19S4TrapOpts.map(opt => {
      const cls = ['ls-quiz-btn'];
      if (trapPicked && opt.ok) cls.push('is-correct');
      else if (trapPicked && l19S4TrapChoice === opt.id && !opt.ok) cls.push('is-wrong');
      return `<button type="button" class="${cls.join(' ')}" data-action="l19-s4-trap" data-val="${opt.id}">${esc(opt.label)}</button>`;
    }).join('')}
        </div>

        ${trapPicked ? `
          <div class="ls-feedback-card ${trapPicked.ok ? 'is-ok' : 'is-err'} ls-mt-12${fbAnimCls}">
            ${esc(trapPicked.fb)}
          </div>
        ` : ''}
      </div>
    `;
  }

  // ==================== STEP 5: №21 — LIVE TREE FROM 10 VS 5 ====================
  else if (currentLessonStep === 5) {
    const isTen = l19S5Root === 10;
    const isPlus = l19S5Branch === 'plus';

    headTitle = '№21: победа Вани 1-м или 2-м ходом';
    headSub = 'Последний номер связки: снова выигрывает Ваня, но игра ещё на 1 ход глубже. Прокликай оба хода Пети из 10 и сравни с 5.';

    bodyHtml = `
      ${renderL19BundleStripHtml(21, 'logic', '<strong>Что поменялось от №20 к №21:</strong> снова побеждает <strong>Ваня</strong>, теперь за свой <strong>1-й или 2-й ход</strong> при любой игре Пети — но у Вани <em>нет</em> гарантированной победы 1-м ходом (как в №19).')}

      <div class="ls-surface-card l19-clean-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Проверь оба ответа Вани</span>
          <div class="ls-lab-presets">
            <button type="button" class="ls-lab-preset mono ${isTen ? 'is-active' : ''}" data-action="l19-s5-root" data-val="10">Число 10 (ответ №21)</button>
            <button type="button" class="ls-lab-preset mono ${!isTen ? 'is-active' : ''}" data-action="l19-s5-root" data-val="5">Число 5 (не подходит)</button>
          </div>
        </div>

        <div class="ls-sim-controls ls-mt-12">
          <button type="button" class="ws-key ${isPlus ? 'ws-key-primary' : 'ws-key-outline'}" data-action="l19-s5-branch" data-br="plus">
            Петя ходит +1 (→ ${l19S5Root + 1})
          </button>
          <button type="button" class="ws-key ${!isPlus ? 'ws-key-primary' : 'ws-key-outline'}" data-action="l19-s5-branch" data-br="mul">
            Петя ходит ×2 (→ ${l19S5Root * 2})
          </button>
        </div>

        <div class="ls-mt-12">
          ${renderL19Step5TreeSvg(l19S5Root, l19S5Branch)}
        </div>

        <div class="ls-step-caption ls-mt-14">
          ${isTen
            ? 'Из <code>10</code> Ваня выигрывает на <strong>оба</strong> хода Пети (на <code>×2</code> — 1-м ходом, на <code>+1</code> — 2-м), но 1-м ходом гарантировать победу не может → <strong>10 — точный ответ №21</strong>.'
            : 'Из <code>5</code> Петя просто пойдёт <code>×2 → 10</code>, и Ваня сам окажется в проигрышной позиции. Одной удачной ветки мало — нужно перекрыть <strong>каждый</strong> ход Пети (<code>all</code>).'}
        </div>
      </div>
    `;
  }

  // ==================== STEP 6: QUANTIFIER RULE (ANY VS ALL) ====================
  else if (currentLessonStep === 6) {
    headTitle = 'Главное правило: any или all';
    headSub = 'Вся Теория игр в Python держится на одном выборе: проверяем «хотя бы один ход» (any) или «каждый ход» (all).';
    nextLabel = 'К Уроку 2 · Python →';

    bodyHtml = `
      <div class="ls-strategy-grid">
        <div class="ls-surface-card l19-quant-card">
          <div class="l19-quant-head">
            <span class="ls-strat-tag is-blue mono">any</span>
            <span class="l19-quant-sub">достаточно 1 удачной ветки</span>
          </div>
          ${renderL19QuantMiniSvg('any')}
          <div class="l19-quant-desc">Ходит <strong>наш игрок</strong> — или Петя делает <strong>неудачный ход</strong> в №19.</div>
        </div>
        <div class="ls-surface-card l19-quant-card">
          <div class="l19-quant-head">
            <span class="ls-strat-tag is-emerald mono">all</span>
            <span class="l19-quant-sub">обязаны сработать все ветки</span>
          </div>
          ${renderL19QuantMiniSvg('all')}
          <div class="l19-quant-desc">Ходит <strong>соперник</strong> при обычной игре — перекрываем каждый его ответ.</div>
        </div>
      </div>

      <div class="ls-surface-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Сравнение всех 3 номеров связки (одна игра → 3 вопроса)</span>
          <span class="ls-card-meta">что меняется</span>
        </div>
        <div class="l19-cmp-wrap ls-mt-10">
          <table class="l19-cmp-table">
            <thead>
              <tr>
                <th>Номер</th>
                <th>Кто побеждает</th>
                <th>Главное ограничение</th>
                <th>Ход соперника</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="mono"><strong>№19</strong></td>
                <td>Ваня · 1-м ходом</td>
                <td>«Неудачный ход» или «при любой игре»</td>
                <td class="mono">any / all</td>
              </tr>
              <tr>
                <td class="mono"><strong>№20</strong></td>
                <td>Петя · 2-м ходом</td>
                <td>Не может выиграть 1-м ходом</td>
                <td class="mono">all</td>
              </tr>
              <tr>
                <td class="mono"><strong>№21</strong></td>
                <td>Ваня · 1-м или 2-м</td>
                <td>Нет гарантированной победы 1-м</td>
                <td class="mono">all</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="ls-surface-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Закрепи на 3 ситуациях ЕГЭ</span>
          <span class="ls-card-meta">мост к коду Python</span>
        </div>

        <div class="ls-strat-cases ls-mt-12">
          ${l19S6Cases.map((c, idx) => {
      const picked = l19S6Answers[c.id] || null;
      const isOk = picked === c.correct;
      return `
              <div class="ls-strat-case">
                <div class="ls-strat-case-q"><span class="mono ls-strat-num">0${idx + 1}</span><span>${esc(c.text)}</span></div>
                <div class="ls-strat-case-btns">
                  <button type="button" class="ls-quiz-btn mono ${picked === 'any' ? (c.correct === 'any' ? 'is-correct' : 'is-wrong') : (picked && c.correct === 'any' ? 'is-correct' : '')}" data-action="l19-s6-pick" data-case="${c.id}" data-val="any">any (хотя бы один)</button>
                  <button type="button" class="ls-quiz-btn mono ${picked === 'all' ? (c.correct === 'all' ? 'is-correct' : 'is-wrong') : (picked && c.correct === 'all' ? 'is-correct' : '')}" data-action="l19-s6-pick" data-case="${c.id}" data-val="all">all (каждый ход)</button>
                </div>
                ${picked ? `<div class="ls-strat-case-fb ${isOk ? 'is-ok' : 'is-err'}">${esc(isOk ? c.fbOk : c.fbErr)}</div>` : ''}
              </div>
            `;
    }).join('')}
        </div>
      </div>
    `;
  }

  const totalSteps = LESSON19_CATALOG.l1.totalSteps;
  return `
    <main class="ls-flow-scroll" aria-label="Рабочий поток Урока 1 (№19–21)">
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
// LESSON 2 (l2): RECURSION f(s, m) -> 2 HEAPS -> SPLIT IDE (8 STEPS)
// ---------------------------------------------------------------------
function renderLesson19L2Flow(stepAnimCls, fbAnimCls) {
  let headTitle = '';
  let headSub = '';
  let bodyHtml = '';
  let nextLabel = 'Дальше →';

  // ==================== STEP 1: PARITY STRIP m + BASE CASES ====================
  if (currentLessonStep === 1) {
    const pData = l19L2S1ParityData[l19L2S1Who] || l19L2S1ParityData.petya;
    const picked = l19L2S1Options.find(o => o.id === l19L2S1Choice);

    headTitle = 'Блок 1/4: почему m % 2 == 0 работает всегда';
    headSub = 'm — это сколько полуходов осталось до цели. Переключи игрока и посмотри: ноль (и все чётные остатки) всегда попадают ровно на ход нашего игрока.';

    bodyHtml = `
      ${renderL19GrowingStripHtml(1, l19L2S1Solved ? 1 : 0)}

      <div class="ls-surface-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Шкала обратного отсчёта ходов m</span>
          <div class="ls-lab-presets">
            <button type="button" class="ls-lab-preset ${l19L2S1Who === 'petya' ? 'is-active' : ''}" data-action="l19-l2-s1-who" data-who="petya">Победа Пети (m = 3)</button>
            <button type="button" class="ls-lab-preset ${l19L2S1Who === 'vanya' ? 'is-active' : ''}" data-action="l19-l2-s1-who" data-who="vanya">Победа Вани (m = 4)</button>
          </div>
        </div>

        <div class="l19-parity-strip ls-mt-12">
          ${pData.steps.map(st => `
            <div class="l19-parity-cell ${st.isWinner ? 'is-winner' : ''}">
              <span class="l19-p-m mono">m = ${st.m}</span>
              <span class="l19-p-actor">${esc(st.actor)}</span>
              <span class="l19-p-note">${st.isWinner ? '✓ наш игрок (True)' : esc(st.note)}</span>
            </div>
          `).join('')}
        </div>

        <div class="ls-step-caption ls-mt-12">
          Итог без зубрёжки: если уже <code>s &gt;= 25</code>, возвращаем <code>m % 2 == 0</code> (добил наш игрок → <code>True</code>, добил соперник → <code>False</code>). А перед ходом проверяем <code>(m - 1) % 2 == 0</code> — чей ход станет чётным после шага.
        </div>
      </div>

      <div class="ls-task-q">Выбери верный Блок 1 (порядок двух проверок выхода из функции):</div>
      <div class="ls-code-opts">
        ${l19L2S1Options.map(opt => {
      const cls = ['ls-code-opt'];
      if (l19L2S1Choice === opt.id && opt.ok) cls.push('is-ok');
      else if (l19L2S1Choice === opt.id && !opt.ok) cls.push('is-err');
      else if (l19L2S1Solved && opt.ok) cls.push('is-ok');
      return `
            <button type="button" class="${cls.join(' ')}" data-action="l19-l2-s1-opt" data-opt="${opt.id}">
              <pre class="ls-code-opt-pre">${highlightPythonCode(opt.code)}</pre>
            </button>
          `;
    }).join('')}
      </div>

      ${picked ? `<div class="ls-feedback-card ${picked.ok ? 'is-ok' : 'is-err'}${fbAnimCls}">${esc(picked.fb)}</div>` : ''}
    `;
  }

  // ==================== STEP 2: LIVE RECURSION TRACE f(12, 2) & f(11, 2) ====================
  else if (currentLessonStep === 2) {
    const maxIdx = l19L2S2Frames.length - 1;
    const frame = l19L2S2Frames[l19L2S2Idx] || l19L2S2Frames[0];
    const activeSet = new Set(frame.activeLines);
    const pred = l19L2S2Predictions[l19L2S2Idx] || null;
    const predBlocked = Boolean(pred && !l19L2S2PredSolved[l19L2S2Idx]);

    headTitle = 'Как рекурсия f(s, m) обходит дерево';
    headSub = 'Перед сборкой кода прошагай вживую, как функция вызывает саму себя для f(12, 2) и складывает результаты веток в список h.';

    let predHtml = '';
    if (pred) {
      const picked = l19L2S2PredChoice[l19L2S2Idx] || null;
      const solved = Boolean(l19L2S2PredSolved[l19L2S2Idx]);
      predHtml = `
        <div class="ls-predict-box ${solved ? 'is-solved' : ''}${fbAnimCls}">
          <div class="ls-predict-head">
            <span class="ls-predict-badge">${solved ? '✓ Прогноз пройден' : 'Пауза-прогноз по коду'}</span>
            <span class="mono ls-predict-cnt">${Object.keys(l19L2S2PredSolved).filter(k => l19L2S2PredSolved[k]).length}/2</span>
          </div>
          <div class="ls-predict-q">${pred.question}</div>
          <div class="ls-predict-opts">
            ${pred.options.map(opt => {
        const cls = ['ls-predict-opt'];
        if (picked === opt.id && opt.ok) cls.push('is-ok');
        else if (picked === opt.id && !opt.ok) cls.push('is-err');
        else if (solved && opt.ok) cls.push('is-ok');
        return `<button type="button" class="${cls.join(' ')}" data-action="l19-l2-s2-predict" data-frame="${l19L2S2Idx}" data-opt="${opt.id}">${esc(opt.text)}</button>`;
      }).join('')}
          </div>
          ${picked ? `<div class="ls-predict-fb ${solved ? 'is-ok' : 'is-err'}">${solved ? pred.okText : pred.errText}</div>` : ''}
        </div>
      `;
    }

    bodyHtml = `
      <div class="ls-surface-card">
        ${renderL19L2TraceSvg(frame)}

        <div class="ls-step-caption ls-mt-12">${frame.human}</div>

        <div class="ls-sim-controls ls-mt-12">
          <button type="button" class="ws-key ws-key-outline" ${l19L2S2Idx === 0 ? 'disabled' : ''} data-action="l19-l2-s2-prev">← Назад</button>
          <button type="button" class="ws-key ws-key-primary" ${l19L2S2Idx >= maxIdx || predBlocked ? 'disabled' : ''} data-action="l19-l2-s2-next">
            ${predBlocked ? 'Ответь на прогноз ниже ↓' : 'Шаг →'}
          </button>
          <button type="button" class="ws-key ws-key-outline" ${l19L2S2Idx === 0 ? 'disabled' : ''} data-action="l19-l2-s2-reset">Сбросить</button>
        </div>
      </div>

      ${predHtml}

      <div class="ls-ide">
        <div class="ls-ide-head ls-ide-head-compact">
          <span class="ls-ide-filename">solve_19.py</span>
          <span class="ls-ide-lang mono">Кадр ${l19L2S2Idx}/${maxIdx}</span>
        </div>
        <div class="ls-ide-code-list ls-ide-code-compact">
          ${l19L2S2CodeLines.map(ln => {
      const isExec = activeSet.has(ln.n);
      const vText = frame.inlineVars && frame.inlineVars[ln.n];
      return `
              <div class="ls-ide-line ${isExec ? 'is-exec' : ''}">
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

  // ==================== STEP 3: DRAG-AND-DROP BUILDER OF f(s, m) ====================
  else if (currentLessonStep === 3) {
    const placedSet = new Set(l19L2S3Slots.filter(Boolean));
    const trayItems = l19L2S3Parsons.items.filter(it => !placedSet.has(it.id));
    const filledCount = placedSet.size;
    const gripSvg = `<svg class="ls-dnd-grip" width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="3.5" r="1.2"/><circle cx="10.5" cy="3.5" r="1.2"/><circle cx="5.5" cy="8" r="1.2"/><circle cx="10.5" cy="8" r="1.2"/><circle cx="5.5" cy="12.5" r="1.2"/><circle cx="10.5" cy="12.5" r="1.2"/></svg>`;

    headTitle = 'Блок 2/4: собери функцию f(s, m)';
    headSub = 'Перетащи 4 строчки внутрь функции в правильном порядке (или кликни по блоку внизу).';

    bodyHtml = `
      ${renderL19GrowingStripHtml(2, l19L2S3Solved ? 2 : 1)}

      <div class="ls-ide ls-dnd-ide">
        <div class="ls-ide-head ls-ide-head-compact">
          <span class="ls-ide-filename">solve_19.py · функция f(s, m)</span>
          <div class="ls-ide-actions">
            <button type="button" class="ls-ide-ghost-btn" ${filledCount === 0 ? 'disabled' : ''} data-action="l19-l2-s3-reset">Сбросить</button>
            <button type="button" class="ls-ide-run-btn" ${filledCount < 4 ? 'disabled' : ''} data-action="l19-l2-s3-check">
              ${ICONS.play}
              <span>Проверить</span>
            </button>
          </div>
        </div>

        <div class="ls-dnd-editor">
          <div class="ls-dnd-while-line mono">
            <span class="ls-dnd-ln">1</span>
            <span>${highlightPythonCode('def f(s, m):')}</span>
          </div>

          <div class="ls-dnd-slots">
            ${l19L2S3Slots.map((itemId, sIdx) => {
      const item = itemId ? l19L2S3Parsons.items.find(it => it.id === itemId) : null;
      const slotCls = ['ls-dnd-slot'];
      if (item) slotCls.push('is-filled');
      if (l19L2S3Solved) slotCls.push('is-solved');
      return `
                <div class="${slotCls.join(' ')}" data-l19-slot="${sIdx}">
                  <span class="ls-dnd-ln mono">${sIdx + 2}</span>
                  ${item ? `
                    <div class="ls-dnd-block is-placed ${l19L2S3Solved ? 'is-ok' : ''}" draggable="true" data-l19-item="${item.id}" data-l19-from="${sIdx}">
                      <span class="ls-dnd-handle">${gripSvg}</span>
                      <span class="ls-dnd-code mono">${highlightPythonCode(item.code)}</span>
                      <span class="ls-dnd-role">${esc(item.label)}</span>
                      <button type="button" class="ls-dnd-remove" aria-label="Убрать блок" data-action="l19-l2-s3-remove" data-slot="${sIdx}">✕</button>
                    </div>
                  ` : `<div class="ls-dnd-empty-hint">Строка ${sIdx + 1} — перетащи сюда</div>`}
                </div>
              `;
    }).join('')}
          </div>
        </div>

        <div class="ls-dnd-tray" data-l19-tray="1">
          <div class="ls-dnd-tray-head">
            <span>Строки функции f(s, m)</span>
            <span class="mono">${filledCount}/4</span>
          </div>
          ${trayItems.length > 0 ? `
            <div class="ls-dnd-tray-list">
              ${trayItems.map(item => `
                <div class="ls-dnd-block is-tray" draggable="true" data-l19-item="${item.id}" data-l19-from="tray" data-action="l19-l2-s3-tray-click" data-item="${item.id}">
                  <span class="ls-dnd-handle">${gripSvg}</span>
                  <span class="ls-dnd-code mono">${highlightPythonCode(item.code)}</span>
                  <span class="ls-dnd-role">${esc(item.label)}</span>
                </div>
              `).join('')}
            </div>
          ` : `<div class="ls-dnd-tray-done">Все 4 строки на месте — нажми «Проверить».</div>`}
        </div>

        ${l19L2S3Solved ? `
          <div class="ls-ide-console fade-in">
            <div class="ls-ide-console-out is-ok">${esc(l19L2S3Parsons.previewResult)}</div>
          </div>
        ` : ''}
      </div>

      ${l19L2S3Err ? `<div class="ls-feedback-card is-err${fbAnimCls}">${esc(l19L2S3Err)}</div>` : ''}
    `;
  }

  // ==================== STEP 4: MATCH FILTERS FOR №19, №20, №21 ====================
  else if (currentLessonStep === 4) {
    const slots = [
      { key: 'n19', num: '№19', desc: 'Ваня выигрывает 1-м ходом (любая игра Пети)', expected: 'f19', out: '[12]' },
      { key: 'n20', num: '№20', desc: 'Петя не выигрывает 1-м, но выигрывает 2-м ходом', expected: 'f20', out: '[6, 11]' },
      { key: 'n21', num: '№21', desc: 'Ваня 1-м или 2-м, но не гарантированно 1-м', expected: 'f21', out: '[10]' }
    ];
    const allSelected = Boolean(l19L2S4Assigned.n19 && l19L2S4Assigned.n20 && l19L2S4Assigned.n21);

    headTitle = 'Блок 3/4: три строчки вывода для №19, №20 и №21';
    headSub = 'Сопоставь условия отбора к номерам заданий и убедись, что код выдаёт ровно те числа, которые ты нашёл руками в Уроке 1.';

    bodyHtml = `
      ${renderL19GrowingStripHtml(3, l19L2S4Checked === 'ok' ? 3 : 2)}
      ${renderL19BundleStripHtml(21, 'code', '<strong>Что меняется в коде:</strong> функция <code>f(s, m)</code> одна на все 3 задания — меняется только глубина <code>m</code> (<code>2 → 3 → 4</code>) и запрет ранней победы через <code>not f(...)</code>.')}

      <div class="ls-surface-card">
        <div class="l19-match-rows">
          ${slots.map(sl => `
            <div class="l19-match-row">
              <div class="l19-match-left">
                <span class="l19-match-num mono">${sl.num}</span>
                <span class="l19-match-desc">${esc(sl.desc)}</span>
              </div>
              <div class="l19-match-btns">
                ${l19L2S4Filters.map(flt => {
      const active = l19L2S4Assigned[sl.key] === flt.id;
      const isRight = l19L2S4Checked && active && flt.id === sl.expected;
      const isWrong = l19L2S4Checked && active && flt.id !== sl.expected;
      return `
                    <button type="button" class="l19-flt-chip mono ${active ? 'is-active' : ''} ${isRight ? 'is-ok' : ''} ${isWrong ? 'is-err' : ''}" data-action="l19-l2-s4-assign" data-slot="${sl.key}" data-flt="${flt.id}">
                      ${esc(flt.code)}
                    </button>
                  `;
    }).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="ls-sim-controls ls-mt-14">
          <button type="button" class="ws-key ws-key-primary" ${!allSelected ? 'disabled' : ''} data-action="l19-l2-s4-check">Запустить перебор S</button>
        </div>

        ${l19L2S4Checked === 'ok' ? `
          <div class="ls-ide ls-mt-14 fade-in">
            <div class="ls-ide-head ls-ide-head-compact">
              <span class="ls-ide-filename">Output · solve_19.py (игра +1, ×2, ≥ 25)</span>
            </div>
            <div class="ls-ide-console">
              <div class="ls-ide-console-out is-ok">19: [12]    # а при else any(h) для неудачного хода → min = 7
20: [6, 11]
21: [10]</div>
            </div>
          </div>
          <div class="ls-feedback-card is-ok ls-mt-12${fbAnimCls}">
            <strong>Совпало 1 в 1 с Уроком 1.</strong> Код из 8 строк за 0.002 сек выдал ровно те же <code>12</code>, <code>6 11</code> и <code>10</code>.
          </div>
        ` : (l19L2S4Checked === 'err' ? `
          <div class="ls-feedback-card is-err ls-mt-12${fbAnimCls}">
            Проверь соответствие полуходов: <code>1</code> = П1, <code>2</code> = В1, <code>3</code> = П2, <code>4</code> = В2.
          </div>
        ` : '')}
      </div>
    `;
  }

  // ==================== STEP 5: 1 HEAP -> 2 HEAPS + @lru_cache ====================
  else if (currentLessonStep === 5) {
    const picked = l19L2S5Quiz.find(o => o.id === l19L2S5Choice);
    headTitle = 'Блок 4/4: расширение на 2 кучи за 3 правки';
    headSub = 'На реальном ЕГЭ часто дают две кучи (a, b). Шаблон почти не меняется — добавляем второй аргумент, сумму a + b и кэш @lru_cache(None).';

    bodyHtml = `
      ${renderL19GrowingStripHtml(4, l19L2S5Solved ? 4 : 3)}

      ${renderL19TwoHeapsLabHtml()}

      <div class="ls-ide">
        <div class="ls-ide-head ls-ide-head-compact">
          <span class="ls-ide-filename">Diff: 1 куча → 2 кучи (solve_19.py)</span>
        </div>
        <div class="ls-ide-code-list ls-ide-code-compact">
          <div class="ls-ide-line is-diff-add"><span class="ls-ide-ln">+</span><span class="ls-ide-code">${highlightPythonCode('from functools import lru_cache')}</span><span class="ls-ide-linetag ok">ускорение кэшем</span></div>
          <div class="ls-ide-line is-diff-add"><span class="ls-ide-ln">+</span><span class="ls-ide-code">${highlightPythonCode('@lru_cache(None)')}</span><span></span></div>
          <div class="ls-ide-line is-diff-del"><span class="ls-ide-ln">−</span><span class="ls-ide-code">${highlightPythonCode('def f(s, m):')}</span><span></span></div>
          <div class="ls-ide-line is-diff-add"><span class="ls-ide-ln">+</span><span class="ls-ide-code">${highlightPythonCode('def f(a, b, m):')}</span><span class="ls-ide-linetag ok">2 кучи</span></div>
          <div class="ls-ide-line is-diff-del"><span class="ls-ide-ln">−</span><span class="ls-ide-code">${highlightPythonCode('    if s >= 25: return m % 2 == 0')}</span><span></span></div>
          <div class="ls-ide-line is-diff-add"><span class="ls-ide-ln">+</span><span class="ls-ide-code">${highlightPythonCode('    if a + b >= 77: return m % 2 == 0')}</span><span class="ls-ide-linetag ok">сумма куч</span></div>
        </div>
      </div>

      <div class="ls-task-q">Как правильно записать список ходов h для двух куч (ходы +1 и ×2 в любую одну кучу)?</div>
      <div class="ls-code-opts">
        ${l19L2S5Quiz.map(opt => {
      const cls = ['ls-code-opt'];
      if (l19L2S5Choice === opt.id && opt.ok) cls.push('is-ok');
      else if (l19L2S5Choice === opt.id && !opt.ok) cls.push('is-err');
      else if (l19L2S5Solved && opt.ok) cls.push('is-ok');
      return `
            <button type="button" class="${cls.join(' ')}" data-action="l19-l2-s5-opt" data-opt="${opt.id}">
              <pre class="ls-code-opt-pre">${highlightPythonCode(opt.code)}</pre>
            </button>
          `;
    }).join('')}
      </div>

      ${picked ? `<div class="ls-feedback-card ${picked.ok ? 'is-ok' : 'is-err'}${fbAnimCls}">${esc(picked.fb)}</div>` : ''}
    `;
  }

  // ==================== STEP 6: SILENT BUG IN 2-HEAP solve_19.py ====================
  else if (currentLessonStep === 6) {
    const bugFixed = l19L2S6ShowFix || l19L2S6ClickedLine === 4;
    headTitle = 'Найди тихую ошибку в шаблоне';
    headSub = 'Программа не падает, но выводит пустой список 20: []. Кликни по строке, из-за которой потерялись все ответы.';
    nextLabel = 'К задаче ЕГЭ →';

    const rowsHtml = l19L2S6BugLines.map(line => {
      if (l19L2S6ShowFix && line.isBug) {
        return `<div class="ls-ide-line is-diff-del"><span class="ls-ide-ln">−</span><span class="ls-ide-code">${highlightPythonCode(line.code)}</span><span class="ls-ide-linetag err">− слишком рано</span></div>`;
      }
      if (l19L2S6ShowFix && line.insertAfterFixed) {
        return `
          <div class="ls-ide-line"><span class="ls-ide-ln">${line.n}</span><span class="ls-ide-code">${highlightPythonCode(line.code)}</span><span></span></div>
          <div class="ls-ide-line is-diff-add"><span class="ls-ide-ln">+</span><span class="ls-ide-code">${highlightPythonCode(line.insertAfterFixed)}</span><span class="ls-ide-linetag ok">+ строго после победы</span></div>
        `;
      }
      const clicked = l19L2S6ClickedLine === line.n;
      const cls = ['ls-ide-line', 'is-clickable'];
      let tag = '';
      if (clicked && line.isBug) {
        cls.push('is-selected-bug');
        tag = '<span class="ls-ide-linetag ok">✓ Найдено</span>';
      } else if (clicked) {
        cls.push('is-selected-wrong');
        tag = '<span class="ls-ide-linetag err">Здесь всё верно</span>';
      }
      return `<button type="button" class="${cls.join(' ')}" data-action="l19-l2-s6-line" data-line="${line.n}"><span class="ls-ide-ln">${line.n}</span><span class="ls-ide-code">${highlightPythonCode(line.code)}</span>${tag}</button>`;
    }).join('');

    bodyHtml = `
      <div class="ls-ide">
        <div class="ls-ide-head ls-ide-head-compact">
          <span class="ls-ide-filename">solve_19.py · кликни по строке с ошибкой</span>
          <button type="button" class="ls-ide-ghost-btn" data-action="l19-l2-s6-toggle-fix">
            ${l19L2S6ShowFix ? 'Скрыть исправление' : 'Показать исправление'}
          </button>
        </div>
        <div class="ls-ide-code-list">${rowsHtml}</div>
        <div class="ls-ide-console">
          <div class="ls-ide-console-out ${bugFixed ? 'is-ok' : 'is-err'}">${bugFixed ? '20: [28, 32]' : '20: []'}</div>
        </div>
      </div>

      ${bugFixed ? `
        <div class="ls-feedback-card is-ok${fbAnimCls}">
          <strong>Строка 4.</strong> Когда игрок добивает ≥ 77 последним ходом, <code>m</code> уже равно 0 — строка <code>if m == 0: return 0</code> обрывала проверку раньше <code>if a + b >= 77</code>.
        </div>
      ` : ''}
    `;
  }

  // ==================== STEP 8: INTERACTIVE CHEATSHEET MAP ====================
  else if (currentLessonStep === 8) {
    const refLines = l19Step8Reference.split('\n');
    const pinnedObj = l19L2S8PinnedId ? l19Step8Map.find(m => m.id === l19L2S8PinnedId) : null;
    const activeMapSet = new Set(pinnedObj ? pinnedObj.lines : []);

    headTitle = 'Шпаргалка по №19–21';
    headSub = 'Наведи на часть условия — подсветятся соответствующие строки универсального шаблона Python.';
    nextLabel = 'К типам задач №19–21 →';

    bodyHtml = `
      <div class="ls-surface-card">
        <div class="ls-card-head">
          <span class="ls-card-title">Условие → Python 3.12</span>
          <button type="button" class="ws-key ws-key-outline ls-btn-xs" data-action="l19-l2-s8-copy">Скопировать код</button>
        </div>

        <div class="ls-map-grid">
          ${l19Step8Map.map(m => {
      const isPinned = l19L2S8PinnedId === m.id;
      return `
              <button type="button" class="ls-map-card ${isPinned ? 'is-pinned' : ''}" data-action="l19-l2-s8-pin" data-map-id="${m.id}" data-ls11-lines="${m.lines.join(',')}">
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
      return `<div class="ls-ide-line ${isHl ? 'is-map-hl' : ''} ${isDim ? 'is-map-dim' : ''}" data-ln="${lnNum}"><span class="ls-ide-ln">${lnNum}</span><span class="ls-ide-code">${highlightPythonCode(ln)}</span><span></span></div>`;
    }).join('')}
          </div>
        </div>

        <div class="ls-cs-rules-grid">
          <div class="ls-cs-rule-box">
            <span class="ls-cs-rule-num">01</span>
            <div class="ls-cs-rule-title">Победа до m == 0</div>
            <div class="ls-cs-rule-desc"><code>if a + b >= N</code> всегда строго выше <code>if m == 0</code>.</div>
          </div>
          <div class="ls-cs-rule-box">
            <span class="ls-cs-rule-num">02</span>
            <div class="ls-cs-rule-title">Неудачный ход №19</div>
            <div class="ls-cs-rule-desc">Замени <code>else all(h)</code> на <code>else any(h)</code>.</div>
          </div>
          <div class="ls-cs-rule-box">
            <span class="ls-cs-rule-num">03</span>
            <div class="ls-cs-rule-title">Исключай раннюю победу</div>
            <div class="ls-cs-rule-desc"><code>not f(..., 1)</code> в №20 и <code>not f(..., 2)</code> в №21.</div>
          </div>
        </div>
      </div>
    `;
  }

  const totalSteps = LESSON19_CATALOG.l2.totalSteps;
  return `
    <main class="ls-flow-scroll" aria-label="Рабочий поток Урока 2 (№19–21)">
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
// MODE B: FULL-HEIGHT SPLIT IDE (L2 STEP 7 — FULL №19-21 BUNDLE, +3 PTS)
// ---------------------------------------------------------------------
function renderLesson19IdeSplit(stepAnimCls, fbAnimCls) {
  const chk = inspectLesson19IdeCode(l19L2S7Code);
  const lineCount = Math.max(18, l19L2S7Code.split('\n').length);
  const gutterHtml = Array.from({ length: lineCount }, (_, idx) => idx + 1).join('<br>');
  const outCls = !l19L2S7Console.ran ? '' : (l19L2S7Console.ok ? 'is-ok' : 'is-err');

  return `
    <div class="ls-ide-split${stepAnimCls}">
      <aside class="ls-ide-left" aria-label="Условие связки №19–21">
        <div class="ls-ide-left-scroll">
          <div class="ls-panel-head">
            <h1 class="ls-panel-title">Связка №19–21 · Формат ФИПИ</h1>
            <p class="ls-panel-lead">Допиши 4 хода в редакторе, получи все 3 ответа (для №19 временно поменяй <code>else all(h)</code> на <code>else any(h)</code>) и проверь.</p>
          </div>

          <div class="ls-fipi-card">
            <div class="ls-fipi-head">
              <span class="ls-fipi-tag">Две кучи камней</span>
              <span class="mono ls-fipi-meta">+3 балла</span>
            </div>
            <p class="ls-fipi-text">
              В первой куче <strong>10</strong> камней, во второй — <code>S</code> (<code>1 ≤ S ≤ 66</code>). За ход можно добавить <code>+1</code> или умножить на <code>×2</code> любую одну кучу. Игра завершается при сумме <code>≥ 77</code>.
            </p>
            <ul class="l19-fipi-qs">
              <li><strong>№19:</strong> минимальное <code>S</code> для победы Вани 1-м ходом после <em>неудачного</em> хода Пети.</li>
              <li><strong>№20:</strong> два значения <code>S</code> для победы Пети 2-м ходом (через пробел).</li>
              <li><strong>№21:</strong> минимальное <code>S</code> для победы Вани 1-м или 2-м ходом (но не гарантированно 1-м).</li>
            </ul>
          </div>

          <div class="ls-fill-checklist">
            <div id="l19-chk-1" class="ls-fill-chk ${chk.winOk ? 'is-done' : ''}">
              <span class="ls-fill-dot">${chk.winOk ? '✓' : '1'}</span>
              <span><code>a + b >= 77</code> строго до <code>m == 0</code></span>
            </div>
            <div id="l19-chk-2" class="ls-fill-chk ${chk.movesOk ? 'is-done' : ''}">
              <span class="ls-fill-dot">${chk.movesOk ? '✓' : '2'}</span>
              <span>4 хода в списке <code>h</code></span>
              <span class="ls-s5-rules-cnt mono">${chk.movesCount}/4</span>
            </div>
            <div id="l19-chk-3" class="ls-fill-chk ${chk.quantOk ? 'is-done' : ''}">
              <span class="ls-fill-dot">${chk.quantOk ? '✓' : '3'}</span>
              <span><code>any(h) / all(h)</code> по чётности</span>
            </div>
            <div id="l19-chk-4" class="ls-fill-chk ${chk.printOk ? 'is-done' : ''}">
              <span class="ls-fill-dot">${chk.printOk ? '✓' : '4'}</span>
              <span>Перебор <code>S</code> в <code>print()</code></span>
            </div>
          </div>

          <div class="ls-step5-tools">
            <button type="button" class="ls-link-btn" data-action="l19-l2-s7-hint">${l19L2S7HintOpen ? 'Скрыть подсказку' : 'Подсказка'}</button>
            <button type="button" class="ls-link-btn" data-action="l19-l2-s7-fill-solution">Показать решение</button>
          </div>

          ${l19L2S7HintOpen ? `
            <div class="ls-feedback-card is-info fade-in">
              В <code>h</code> запиши 4 вызова: <code>f(a+1, b, m-1)</code>, <code>f(a, b+1, m-1)</code>, <code>f(a*2, b, m-1)</code>, <code>f(a, b*2, m-1)</code>. Запусти с <code>else any(h)</code> → получишь №19 (<code>17</code>), затем верни <code>else all(h)</code> → получишь №20 и №21.
            </div>
          ` : ''}

          ${l19L2S7Checked === 'ok' ? `
            <div class="ls-feedback-card is-ok${fbAnimCls}">
              <strong>✓ Вся связка верна.</strong> №19: <code>17</code> · №20: <code>28 32</code> · №21: <code>27</code>.
            </div>
          ` : (l19L2S7Checked === 'err' ? `
            <div class="ls-feedback-card is-err${fbAnimCls}">${l19L2S7ErrHint}</div>
          ` : '')}
        </div>

        <div class="ls-panel-foot">
          <button type="button" class="ws-key ws-key-outline" data-action="lesson-step" data-step="6">← Назад</button>
          <button type="button" class="ws-key ws-key-primary" data-action="lesson-step" data-step="8">Шпаргалка →</button>
        </div>
      </aside>

      <section class="ls-ide-right" aria-label="Редактор Python и сдача ответов №19–21">
        <div class="ls-ide-head ls-ide-right-head">
          <div class="ls-ide-file-group">
            <span class="ls-ide-filename">solve_19.py</span>
            <div class="ls-scaffold-switch" role="group" aria-label="Уровень помощи">
              <button type="button" class="ls-scaffold-btn ${l19L2S7ScaffoldMode === 'frame' ? 'is-active' : ''}" data-action="l19-l2-s7-scaffold" data-mode="frame">Каркас</button>
              <button type="button" class="ls-scaffold-btn ${l19L2S7ScaffoldMode === 'guided' ? 'is-active' : ''}" data-action="l19-l2-s7-scaffold" data-mode="guided">С подсказкой</button>
              <button type="button" class="ls-scaffold-btn ${l19L2S7ScaffoldMode === 'blank' ? 'is-active' : ''}" data-action="l19-l2-s7-scaffold" data-mode="blank">Чистый лист</button>
            </div>
          </div>

          <div class="ls-ide-actions">
            <button type="button" class="ls-ide-ghost-btn" data-action="l19-l2-s7-reset">Сбросить</button>
            <button type="button" class="ls-ide-run-btn" data-action="l19-l2-s7-run">
              ${ICONS.play}
              <span>Запустить</span>
            </button>
          </div>
        </div>

        <div class="ls-ide-editor-wrap ls-ide-editor-flex">
          <div id="ls19-ide-gutter" class="ls-ide-gutter" aria-hidden="true">${gutterHtml}</div>
          <div class="ls-ide-edit-area">
            <pre id="ls19-ide-highlight" class="ls-ide-highlight" aria-hidden="true">${highlightPythonCode(l19L2S7Code)}
</pre>
            <textarea id="ls19-ide-textarea" class="ls-ide-textarea" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" aria-label="Редактор solve_19.py" data-input="l19-ide-code">${esc(l19L2S7Code)}</textarea>
          </div>
        </div>

        <div class="ls-ide-console">
          <div class="ls-ide-console-head">
            <span>Output</span>
            <span class="ls-ide-console-meta">${l19L2S7Console.ms ? `<span>${l19L2S7Console.ms}</span>` : ''}</span>
          </div>
          <div class="ls-ide-console-out ${outCls}">${esc(l19L2S7Console.text)}</div>
        </div>

        <div class="ls-ide-answer-bar l19-triple-answer">
          <label class="l19-ans-pair"><span>№19</span><input id="l19-ans-19" type="text" class="ls-ide-answer-input" placeholder="17" value="${esc(l19L2S7Ans19)}" data-input="l19-ans-19" /></label>
          <label class="l19-ans-pair"><span>№20</span><input id="l19-ans-20" type="text" class="ls-ide-answer-input" placeholder="28 32" value="${esc(l19L2S7Ans20)}" data-input="l19-ans-20" /></label>
          <label class="l19-ans-pair"><span>№21</span><input id="l19-ans-21" type="text" class="ls-ide-answer-input" placeholder="27" value="${esc(l19L2S7Ans21)}" data-input="l19-ans-21" /></label>
          <button type="button" class="ws-key ws-key-primary ls-ide-submit-btn" data-action="l19-l2-s7-check">Проверить</button>
        </div>
      </section>
    </div>
  `;
}
