'use strict';

// ---------------------------------------------------------------------
// 6. X-RAY TRAP WIDGET (DARK IDE SECTION)
// ---------------------------------------------------------------------
const xrayCatalog = {
  t24: {
    practiceFilter: '№24',
    practiceId: 'task24',
    badge: 'Задание №24 (Демо 2027)',
    title: 'Знак перед нулем (-0 и *0)',
    badNote: '<strong>Почему теряют балл:</strong> по условию число 0 не имеет знака — подстроки <code>-0</code> и <code>*0</code> в начале числа запрещены (хотя <code>6-0</code> допустимо). В строке 5 цепочка не обрывается после <code>-0</code>.',
    goodNote: '<strong>Как исправлено:</strong> проверка <code>cur.endswith((\'-0\', \'*0\'))</code> сразу обрывает некорректную последовательность и начинает новую с текущей цифры.',
    lines: [
      { n: 1, bad: "s = open('24_demo.txt').read().strip()" },
      { n: 2, bad: "ans, cur = 0, ''" },
      { n: 3, bad: "for ch in s:" },
      { n: 4, bad: "    if ch in '06789':" },
      {
        n: 5,
        bad: "        if cur == '0': cur = ch",
        good: "        if cur == '0' or cur.endswith(('-0', '*0')): cur = ch",
        target: true
      },
      { n: 6, bad: "        else: cur += ch; ans = max(ans, len(cur))" }
    ]
  },
  t12: {
    practiceFilter: '№12',
    practiceId: 'task12',
    badge: 'Задание №12 (Новинка 2027)',
    title: 'Сдвиг головки до записи символа',
    badNote: '<strong>Почему теряют балл:</strong> на каждом шаге Машина Тьюринга сначала перезаписывает текущую ячейку, и только потом сдвигается. В строке 5 указатель <code>pos</code> меняется раньше записи.',
    goodNote: '<strong>Как исправлено:</strong> сначала записывается <code>sym</code> в текущую ячейку (включая команду остановки <code>S</code>), и только затем головка делает шаг.',
    lines: [
      { n: 1, bad: "tape = ['λ', '2', '0', '2', '7', 'λ']" },
      { n: 2, bad: "pos, state = len(tape) - 1, 'q0'" },
      { n: 3, bad: "while state != 'STOP':" },
      { n: 4, bad: "    sym, move, state = rules[(state, tape[pos])]" },
      {
        n: 5,
        bad: "    pos += {'L': -1, 'R': 1}.get(move, 0)",
        good: "    tape[pos] = sym  # Сначала запись в текущую ячейку",
        target: true
      },
      {
        n: 6,
        bad: "    tape[pos] = sym",
        good: "    pos += {'L': -1, 'R': 1}.get(move, 0)",
        target: true
      }
    ]
  },
  t26: {
    practiceFilter: '№26',
    practiceId: 'task26',
    badge: 'Задание №26 (2 первичных балла)',
    title: 'Граничная секунда 11:59:59',
    badNote: '<strong>Почему теряют балл:</strong> условие «не позднее 11:59:59» требует нестрогого сравнения. Строгий знак <code>&lt;</code> в строке 4 выбрасывает копии, созданные ровно в <code>43199</code>-ю секунду.',
    goodNote: '<strong>Как исправлено:</strong> оператор <code>&lt;=</code> учитывает последнюю секунду <code>11:59:59</code> включительно и сохраняет оба первичных балла.',
    lines: [
      { n: 1, bad: "logs.sort(key=lambda item: item[0])" },
      { n: 2, bad: "deadline = 11 * 3600 + 59 * 60 + 59" },
      { n: 3, bad: "for created_at, client_id, size in logs:" },
      {
        n: 4,
        bad: "    if created_at < deadline:",
        good: "    if created_at <= deadline:  # Включительно",
        target: true
      },
      { n: 5, bad: "        valid_backups.append((size, client_id))" }
    ]
  },
  t27: {
    practiceFilter: '№27',
    practiceId: 'task27',
    badge: 'Задание №27 (2 первичных балла)',
    title: 'Десятичная запятая и округление int()',
    badNote: '<strong>Почему теряют балл:</strong> в файлах ФИПИ координаты точек записаны через запятую (<code>12,45</code>), а в ответ нужно записать целую часть произведения на <code>10 000</code> через <code>int()</code>, а не <code>round()</code>.',
    goodNote: '<strong>Как исправлено:</strong> замена <code>replace(\',\', \'.\')</code> при чтении файла и отбрасывание дробной части через <code>int(px * 10000)</code> сохраняют оба первичных балла.',
    lines: [
      { n: 1, bad: "pts = [tuple(map(float, line.split())) for line in open('27_A.txt')]" },
      {
        n: 2,
        bad: "print(round(px * 10000), round(py * 10000))",
        good: "pts = [tuple(map(float, line.replace(',', '.').split())) for line in open('27_A.txt')]",
        target: true
      },
      {
        n: 3,
        bad: "# ValueError на запятой и неверное округление round()",
        good: "print(int(px * 10000), int(py * 10000))  # Целая часть по условию ФИПИ",
        target: true
      }
    ]
  }
};

let currentXrayKey = 't24';
let showSafeCode = false;
let currentShowcaseMode = 'ide'; // 'ide' | 'blitz' | 'cheatsheet'
let showcaseBlitzPicked = null;
let showcaseIdeRan = false;
let showcaseCsAdaptOpen = true;

const showcaseIdeCodeLines = [
  "s = open('24_2027.txt').read().strip()",
  "best = left = cnt = 0",
  "for right, ch in enumerate(s):",
  "    if ch == 'B': cnt += 1",
  "    while cnt > 2:",
  "        if s[left] == 'B': cnt -= 1",
  "        left += 1",
  "    best = max(best, right - left + 1)",
  "print(best)"
];

const showcaseCsPreviewLines = [
  { text: "tape = ['λ'] + list('2027') + ['λ']", adapt: { label: 'Входная лента', hint: 'Подставь стартовую строку из условия задачи' } },
  { text: "pos, state = len(tape) - 1, 'q0'" },
  { text: "while state != 'STOP':" },
  { text: "    sym, move, state = rules[(state, tape[pos])]", adapt: { label: 'Таблица правил', hint: 'Заполни словарь rules парами (состояние, символ)' } },
  { text: "    tape[pos] = sym  # Сначала запись в ячейку" },
  { text: "    pos += {'L': -1, 'R': 1}.get(move, 0)" },
  { text: "print(tape.count('1'))" }
];

const showcaseDiff27Lines = [
  { type: 'ctx', text: "pts = [tuple(map(float, l.replace(',', '.').split())) for l in open('27_B.txt')]" },
  { type: 'del', text: "for p in pts:  # Наивный перебор O(N²): 100 000² = 10¹⁰ операций" },
  { type: 'del', text: "    near = [q for q in pts if dist(p, q) <= R]" },
  { type: 'add', text: "grid = defaultdict(list)  # Сетка шагом R за O(N)" },
  { type: 'add', text: "for x, y in pts: grid[(int(x // R), int(y // R))].append((x, y))" },
  { type: 'ctx', text: "print(int(px * 10000), int(py * 10000))" }
];

const showcaseBlitzMini = {
  code: `tape = ['λ', '2', '0', '2', '7', 'λ']
pos, state = len(tape) - 1, 'q0'
while state != 'STOP':
    sym, move, state = rules[(state, tape[pos])]
    pos += -1 if move == 'L' else (1 if move == 'R' else 0)
    tape[pos] = sym`,
  options: [
    'Сдвиг головки происходит до записи символа',
    'Код отработает верно',
    'Неверная стартовая позиция головки'
  ],
  correctIdx: 0,
  explain: 'На каждом шаге Машина Тьюринга сначала записывает sym в текущую ячейку tape[pos], и только потом сдвигает pos. Иначе при команде S символ попадёт не туда.'
};

function renderDarkShowcase(opts) {
  const animateCsAdapt = Boolean(opts && opts.animateCsAdapt);
  const animateBlitzFb = Boolean(opts && opts.animateBlitzFb);
  document.querySelectorAll('[data-action="showcase-mode"]').forEach(btn => {
    const active = btn.dataset.smode === currentShowcaseMode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  const pIde = document.getElementById('showcase-panel-ide');
  const pBlitz = document.getElementById('showcase-panel-blitz');
  const pCs = document.getElementById('showcase-panel-cheatsheet');
  if (pIde) pIde.classList.toggle('hidden', currentShowcaseMode !== 'ide');
  if (pBlitz) pBlitz.classList.toggle('hidden', currentShowcaseMode !== 'blitz');
  if (pCs) pCs.classList.toggle('hidden', currentShowcaseMode !== 'cheatsheet');

  const ideCodeEl = document.getElementById('showcase-ide-code');
  if (ideCodeEl) {
    ideCodeEl.innerHTML = showcaseIdeCodeLines.map((line, i) => `
      <div class="blitz-code-ln">
        <span class="blitz-code-ln-no">${i + 1}</span>
        <span class="blitz-code-ln-src">${highlightPythonCode(line)}</span>
      </div>
    `).join('');
  }

  const ideOutEl = document.getElementById('showcase-ide-out');
  if (ideOutEl) {
    ideOutEl.innerHTML = showcaseIdeRan
      ? `<span class="ds-ide-out-val">418</span><span class="ds-ide-out-meta">Выполнено за 0.03 сек · ответ совпал с эталоном ФИПИ</span>`
      : `<span class="ds-ide-out-muted">Нажми «Запустить», чтобы выполнить код на файле 24_2027.txt</span>`;
  }

  const csCodeEl = document.getElementById('showcase-cs-code');
  const csToggleBtn = document.getElementById('showcase-cs-toggle-btn');
  if (csToggleBtn) {
    csToggleBtn.classList.toggle('is-active', showcaseCsAdaptOpen);
    csToggleBtn.setAttribute('aria-pressed', showcaseCsAdaptOpen ? 'true' : 'false');
  }
  if (csCodeEl) {
    csCodeEl.innerHTML = showcaseCsPreviewLines.map((row, i) => {
      const hasAdapt = Boolean(row.adapt);
      const cls = ['blitz-code-ln'];
      if (hasAdapt) cls.push(showcaseCsAdaptOpen ? 'is-ds-adapt-on' : 'is-ds-adapt-mark');
      const noteHtml = hasAdapt && showcaseCsAdaptOpen
        ? `<div class="ds-cs-note${animateCsAdapt ? ' fade-in' : ''}"><span class="ds-cs-note-arrow">↳</span><span><strong>${esc(row.adapt.label)}:</strong> ${esc(row.adapt.hint)}</span></div>`
        : '';
      return `
        <div class="${cls.join(' ')}" data-ds-line="${i + 1}">
          <span class="blitz-code-ln-no">${i + 1}</span>
          <span class="blitz-code-ln-src">${highlightPythonCode(row.text)}</span>
        </div>
        ${noteHtml}
      `;
    }).join('');
  }

  const blitzCodeEl = document.getElementById('showcase-blitz-code');
  if (blitzCodeEl) {
    blitzCodeEl.innerHTML = showcaseBlitzMini.code.split('\n').map((line, i) => `
      <div class="blitz-code-ln">
        <span class="blitz-code-ln-no">${i + 1}</span>
        <span class="blitz-code-ln-src">${line ? highlightPythonCode(line) : '&nbsp;'}</span>
      </div>
    `).join('');
  }

  const blitzOptsEl = document.getElementById('showcase-blitz-options');
  const blitzFbEl = document.getElementById('showcase-blitz-feedback');
  const blitzStatusEl = document.getElementById('showcase-blitz-status');
  if (blitzOptsEl) {
    const answered = showcaseBlitzPicked !== null;
    const isCorrect = answered && showcaseBlitzPicked === showcaseBlitzMini.correctIdx;

    blitzOptsEl.innerHTML = showcaseBlitzMini.options.map((text, idx) => {
      const cls = ['dark-blitz-opt'];
      let mark = '';
      if (answered) {
        if (idx === showcaseBlitzMini.correctIdx) {
          cls.push('is-correct');
          mark = '<span style="font-size: 11.5px; font-weight: 700; flex-shrink: 0;">✓ Верно</span>';
        } else if (idx === showcaseBlitzPicked) {
          cls.push('is-wrong');
          mark = '<span style="font-size: 11.5px; font-weight: 700; flex-shrink: 0;">✕ Ошибка</span>';
        } else {
          cls.push('is-dimmed');
        }
      }
      return `
        <button type="button" class="${cls.join(' ')}" ${answered ? 'disabled' : ''} data-action="showcase-blitz-opt" data-opt="${idx}">
          <span style="display: inline-flex; align-items: center; gap: 9px; min-width: 0;">
            <span class="dark-blitz-key">${idx + 1}</span>
            <span>${esc(text)}</span>
          </span>
          ${mark}
        </button>
      `;
    }).join('');

    if (blitzStatusEl) {
      if (!answered) {
        blitzStatusEl.textContent = 'Выбери диагноз';
        blitzStatusEl.style.color = '#94A3B8';
      } else if (isCorrect) {
        blitzStatusEl.textContent = '✓ Точно в цель';
        blitzStatusEl.style.color = '#6EE7B7';
      } else {
        blitzStatusEl.textContent = '✕ Ловушка сработала';
        blitzStatusEl.style.color = '#FDA4AF';
      }
    }

    if (blitzFbEl) {
      if (answered) {
        blitzFbEl.classList.remove('hidden');
        const baseCls = isCorrect ? 'dark-callout-ok' : 'dark-callout-err';
        blitzFbEl.className = animateBlitzFb ? `${baseCls} fade-in` : baseCls;
        blitzFbEl.innerHTML = `<strong>${isCorrect ? 'Верно!' : 'Ловушка сработала:'}</strong> ${esc(showcaseBlitzMini.explain)}`;
      } else {
        blitzFbEl.classList.add('hidden');
      }
    }
  }
}

function setShowcaseCsHover(linesCsv, tone) {
  const root = document.getElementById('showcase-cs-code');
  if (!root) return;
  const targetSet = new Set(
    String(linesCsv || '')
      .split(',')
      .map(s => Number(s.trim()))
      .filter(n => Number.isFinite(n) && n > 0)
  );
  const hoverCls = tone && ['init', 'lookup', 'mutate', 'stop'].includes(tone)
    ? `is-ds-hover-${tone}`
    : '';
  root.querySelectorAll('.blitz-code-ln[data-ds-line]').forEach(row => {
    row.classList.remove('is-ds-hover-init', 'is-ds-hover-lookup', 'is-ds-hover-mutate', 'is-ds-hover-stop');
    const ln = Number(row.dataset.dsLine);
    if (hoverCls && targetSet.has(ln)) {
      row.classList.add(hoverCls);
    }
  });
}

function renderXray() {
  const item = xrayCatalog[currentXrayKey];
  document.querySelectorAll('[data-action="xray-tab"]').forEach(t => {
    t.classList.toggle('active', t.dataset.xray === currentXrayKey);
  });

  const pill = document.getElementById('xray-pill');
  const codeBox = document.getElementById('xray-code-container');
  const badge = document.getElementById('xray-badge');
  const title = document.getElementById('xray-title');
  const callout = document.getElementById('xray-callout');
  const toggleBtn = document.getElementById('xray-toggle-btn');

  if (!pill || !codeBox) return;

  badge.textContent = item.badge;
  title.textContent = item.title;

  if (!showSafeCode) {
    pill.className = 'tag tag-err';
    pill.textContent = 'Найдена ловушка ФИПИ';
    callout.className = 'dark-callout-err';
    callout.innerHTML = item.badNote;
    toggleBtn.className = 'btn btn-accent';
    toggleBtn.innerHTML = `${ICONS.check}<span>Показать исправленный код</span>`;
  } else {
    pill.className = 'tag tag-ok';
    pill.textContent = 'Исправленное решение';
    callout.className = 'dark-callout-ok';
    callout.innerHTML = item.goodNote;
    toggleBtn.className = 'btn btn-flagship-ghost';
    toggleBtn.innerHTML = `${ICONS.code}<span>Вернуть код с ошибкой</span>`;
  }

  codeBox.innerHTML = item.lines.map(line => {
    const text = showSafeCode && line.good ? line.good : line.bad;
    let cls = 'code-line';
    let tag = '';
    if (line.target && !showSafeCode) {
      cls += ' highlight-coral';
      tag = '<span class="line-tag coral">−1 балл</span>';
    } else if (line.target && showSafeCode) {
      cls += ' highlight-emerald';
      tag = '<span class="line-tag emerald">Верно</span>';
    }
    return `
      <div class="${cls}">
        <span class="code-line-num">${line.n}</span>
        <span class="code-line-text">${esc(text)}</span>
        ${tag}
      </div>
    `;
  }).join('');
}

let fileScaleMode = 'large';

function renderTimeoutLab() {
  document.querySelectorAll('[data-action="file-scale"]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.scale === fileScaleMode);
  });

  const perfContainer = document.getElementById('timeout-perf-container');
  if (!perfContainer) return;

  if (fileScaleMode === 'small') {
    perfContainer.innerHTML = `
      <div class="perf-card pass">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 13px; font-weight: 700; color: #FAFAFA;">Вложенный цикл O(N²)</span>
          <span class="tag tag-ok mono">0.001 сек, ок</span>
        </div>
        <div class="progress-track" style="margin-top: 10px; background: #27272A;">
          <div class="progress-fill done" style="width: 12%;"></div>
        </div>
        <p style="font-size: 12.5px; color: #A1A1AA; margin-top: 8px;">
          На 15 строках из условия даже двойной цикл срабатывает мгновенно — из-за этого ученик думает, что решение готово.
        </p>
      </div>
      <div class="perf-card pass">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 13px; font-weight: 700; color: #FAFAFA;">Один проход O(N)</span>
          <span class="tag tag-ok mono">0.0002 сек, ок</span>
        </div>
        <div class="progress-track" style="margin-top: 10px; background: #27272A;">
          <div class="progress-fill done" style="width: 5%;"></div>
        </div>
        <p style="font-size: 12.5px; color: #A1A1AA; margin-top: 8px;">
          Линейный проход или частичные суммы выдают тот же ответ и готовы к реальному файлу экзамена.
        </p>
      </div>
    `;
  } else {
    perfContainer.innerHTML = `
      <div class="perf-card fail">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
          <span style="font-size: 13px; font-weight: 700; color: #FAFAFA;">Вложенный цикл O(N²)</span>
          <span class="tag tag-err mono" style="white-space: nowrap;">&gt; 10 сек (0 баллов)</span>
        </div>
        <div class="progress-track" style="margin-top: 10px; background: #27272A;">
          <div class="progress-fill" style="width: 100%; background: #EF4444;"></div>
        </div>
        <p style="font-size: 12.5px; color: #A1A1AA; margin-top: 8px;">
          100 000² = 10¹⁰ операций: Python на экзамене зависнет на несколько минут, и ты потеряешь 2 первичных балла в №26/№27.
        </p>
      </div>
      <div class="perf-card pass">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
          <span style="font-size: 13px; font-weight: 700; color: #FAFAFA;">Один проход O(N)</span>
          <span class="tag tag-ok mono" style="white-space: nowrap;">0.04 сек, зачтено</span>
        </div>
        <div class="progress-track" style="margin-top: 10px; background: #27272A;">
          <div class="progress-fill done" style="width: 8%;"></div>
        </div>
        <p style="font-size: 12.5px; color: #A1A1AA; margin-top: 8px;">
          100 000 операций выполняются за 40 миллисекунд — мгновенный ответ на файле B прямо во время экзамена.
        </p>
      </div>
    `;
  }

}

