'use strict';

function executePythonPreview(code, task) {
  const trimmed = code.trim();
  if (!trimmed) {
    return { ok: false, out: 'SyntaxError: пустой файл solution.py' };
  }

  let parens = 0, brackets = 0;
  for (const ch of trimmed) {
    if (ch === '(') parens++;
    else if (ch === ')') parens--;
    else if (ch === '[') brackets++;
    else if (ch === ']') brackets--;
    if (parens < 0 || brackets < 0) {
      return { ok: false, out: 'SyntaxError: unmatched closing bracket' };
    }
  }
  if (parens !== 0 || brackets !== 0) {
    return { ok: false, out: 'SyntaxError: unexpected EOF while parsing' };
  }

  if (trimmed === task.starterCode.trim()) {
    return { ok: true, out: task.defaultOutput };
  }

  if (task.id === 'task24' && !trimmed.includes('-0') && !trimmed.includes('*0')) {
    return { ok: true, out: task.sampleMistake || '152' };
  }

  if (task.id === 'task12') {
    const assignMatch = trimmed.match(/tape\[pos\]\s*=\s*['"]([^'"]+)['"]/);
    if (assignMatch && trimmed.includes('print(tape[0])')) {
      return { ok: true, out: assignMatch[1] };
    }
  }

  if (task.id === 'task19') {
    const targetMatch = trimmed.match(/>=\s*(\d+)/);
    if (targetMatch) {
      const target = Number(targetMatch[1]);
      for (let s = 1; s < target; s++) {
        if (17 + s * 4 >= target || 17 * 4 + s >= target) {
          return { ok: true, out: String(s) };
        }
      }
    }
  }

  function safeEvalMath(expr) {
    const tokens = expr.replace(/\s+/g, '').match(/(\d+\.\d+|\d+|\/\/|\*\*|[+\-*/()])/g);
    if (!tokens || tokens.join('') !== expr.replace(/\s+/g, '')) {
      throw new Error('Invalid tokens');
    }
    let idx = 0;
    function parseExpr() {
      let left = parseTerm();
      while (idx < tokens.length && (tokens[idx] === '+' || tokens[idx] === '-')) {
        const op = tokens[idx++];
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }
    function parseTerm() {
      let left = parsePower();
      while (idx < tokens.length && (tokens[idx] === '*' || tokens[idx] === '/' || tokens[idx] === '//')) {
        const op = tokens[idx++];
        const right = parsePower();
        if ((op === '/' || op === '//') && right === 0) throw new Error('ZeroDivision');
        if (op === '*') left = left * right;
        else if (op === '//') left = Math.floor(left / right);
        else left = left / right;
      }
      return left;
    }
    function parsePower() {
      let base = parseUnary();
      if (idx < tokens.length && tokens[idx] === '**') {
        idx++;
        const exp = parsePower();
        base = Math.pow(base, exp);
      }
      return base;
    }
    function parseUnary() {
      if (tokens[idx] === '+') { idx++; return parseUnary(); }
      if (tokens[idx] === '-') { idx++; return -parseUnary(); }
      return parsePrimary();
    }
    function parsePrimary() {
      const tok = tokens[idx++];
      if (tok === '(') {
        const v = parseExpr();
        if (tokens[idx++] !== ')') throw new Error('Unmatched paren');
        return v;
      }
      const num = Number(tok);
      if (Number.isNaN(num)) throw new Error('NaN');
      return num;
    }
    const res = parseExpr();
    if (idx !== tokens.length) throw new Error('Trailing tokens');
    return res;
  }

  const printLines = [...trimmed.matchAll(/^print\((.+)\)\s*$/gm)];
  if (printLines.length > 0) {
    const outputs = [];
    for (const m of printLines) {
      const inner = m[1].trim();
      if (/^[0-9+\-*/().\s,]+$/.test(inner)) {
        try {
          const parts = inner.split(',').map(part => {
            const val = safeEvalMath(part);
            return typeof val === 'number' ? Math.floor(val) : val;
          });
          outputs.push(parts.join(' '));
        } catch (e) {
          return { ok: false, out: 'SyntaxError: check expression in print()' };
        }
      } else {
        const strLit = inner.match(/^['"]([^'"]*)['"]$/);
        if (strLit) outputs.push(strLit[1]);
        else outputs.push(task.defaultOutput);
      }
    }
    return { ok: true, out: outputs.join('\n') };
  }

  return { ok: true, out: task.defaultOutput };
}


function syncPyEditorView() {
  const shell = document.getElementById('py-editor-shell');
  const gutter = document.getElementById('py-line-numbers');
  const pre = document.getElementById('py-code-highlight');
  const ta = document.getElementById('py-code-input');
  const syntaxTag = document.getElementById('py-exam-syntax-tag');
  if (!shell || !pre || !ta) return;

  shell.classList.toggle('exam-no-syntax', examActive);
  if (syntaxTag) syntaxTag.classList.toggle('hidden', !examActive);

  const val = ta.value || '';
  if (gutter) {
    const lineCount = Math.max(1, val.split('\n').length);
    const nums = [];
    for (let i = 1; i <= lineCount; i++) nums.push(i);
    gutter.textContent = nums.join('\n');
    gutter.scrollTop = ta.scrollTop;
  }

  pre.innerHTML = examActive ? esc(val) + (val.endsWith('\n') ? ' ' : '') : highlightPythonCode(val);
  pre.scrollTop = ta.scrollTop;
  pre.scrollLeft = 0;
}

function buildSampleTxtContent(task) {
  if (task.topic === 't24') {
    return '678*90-67*89-0*789+67*8-90*76+89*7-60*89-007*689*76-8*90\n';
  }
  if (task.topic === 't26') {
    return '12 500\n36010 101 120\n36420 104 240\n37115 208 180\n39800 315 310\n41250 412 490\n43199 412 480\n43205 509 350\n';
  }
  return '1,2451 4,8120\n1,3104 4,7905\n1,1988 4,9012\n6,8421 2,1540\n6,9102 2,0891\n6,7845 2,2130\n';
}

function downloadSampleTaskFile(task) {
  if (!task || !task.fileName) return;
  const payload = buildSampleTxtContent(task);
  try {
    const blob = new Blob([payload], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = task.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (e) {}
  showToast(`Файл ${task.fileName} скачан (он также уже подключен в редакторе справа)`);
}

function getVisualFramesForTask(task, isSolved) {
  const cleanDesc = task.trapHint.replace(/<[^>]+>/g, '');
  if (task.topic === 't12') {
    return [
      {
        step: 'Кадр 1 · Старт',
        title: 'Позиция на пустой ячейке λ',
        viz: '[λ][2][0][2][7][λ▲ q0]',
        desc: 'Головка начинает с пустой ячейки λ справа от числа и первым шагом переходит на крайнюю цифру.'
      },
      {
        step: 'Кадр 2 · Порядок шага',
        title: 'Сначала запись, потом сдвиг',
        viz: 'tape[pos] = sym\npos += -1  # только после записи',
        desc: 'Нарушение порядка сдвигает запись в соседнюю ячейку и ломает ответ.'
      },
      {
        step: 'Кадр 3 · Момент сбоя',
        title: task.trapTitle,
        viz: isSolved ? `STOP → ответ: ${task.correctAnswer}` : '[λ▲ STOP] → проверь запись при стопе',
        desc: cleanDesc,
        isFailurePoint: true
      }
    ];
  }
  if (task.topic === 't19') {
    return [
      {
        step: 'Кадр 1 · Дерево ходов',
        title: 'Ветки Пети и Вани',
        viz: 'S ──(+4 / ×2)──► ход Пети\n  └──► ответ Вани ≥ цель',
        desc: 'Раскладываем дерево на 2–4 полухода от стартового числа S.'
      },
      {
        step: 'Кадр 2 · any() vs all()',
        title: 'Выбор квантора игрока',
        viz: 'Ход победителя → any(h)\nХод соперника  → all(h)',
        desc: 'В №19 на неудачном ходе Пети оба уровня берут any(), в №20–21 — строгое чередование.'
      },
      {
        step: 'Кадр 3 · Момент сбоя',
        title: task.trapTitle,
        viz: isSolved ? `Проверка → ответ: ${task.correctAnswer}` : 'Ветка отбора → проверь граничное условие',
        desc: cleanDesc,
        isFailurePoint: true
      }
    ];
  }
  if (task.topic === 't24') {
    return [
      {
        step: 'Кадр 1 · Чтение строки',
        title: 'Очистка хвоста .strip()',
        viz: `s = open('${task.fileName || '24.txt'}').read().strip()`,
        desc: 'Убираем невидимый символ переноса строки \\n, чтобы длина не сбилась на +1.'
      },
      {
        step: 'Кадр 2 · Скользящее окно',
        title: 'Сброс на запрещённой паре',
        viz: '67*8-9 │ -0 ✕ сброс\n       ▲ обновляем max здесь',
        desc: 'Фиксируем максимальную длину только когда текущая подстрока строго валидна.'
      },
      {
        step: 'Кадр 3 · Момент сбоя',
        title: task.trapTitle,
        viz: isSolved ? `Итог → ответ: ${task.correctAnswer}` : 'Стык окна → проверь краевой символ',
        desc: cleanDesc,
        isFailurePoint: true
      }
    ];
  }
  if (task.topic === 't26') {
    return [
      {
        step: 'Кадр 1 · Сортировка',
        title: 'Хронология событий',
        viz: 'logs.sort(key=lambda x: x[0])\n# int, не строки!',
        desc: 'Сначала переводим все записи из файла в числа и сортируем по ключу времени.'
      },
      {
        step: 'Кадр 2 · Моделирование',
        title: 'Границы и переполнение',
        viz: '[██████░░] буфер K\n  ▲ граница <= включительно',
        desc: 'Следим за нестрогим сравнением граничного времени и обновлением слота.'
      },
      {
        step: 'Кадр 3 · Момент сбоя',
        title: task.trapTitle,
        viz: isSolved ? `Итог → ответ: ${task.correctAnswer}` : 'Граница слота → проверь условие <= и хвост',
        desc: cleanDesc,
        isFailurePoint: true
      }
    ];
  }
  return [
    {
      step: 'Кадр 1 · Парсинг файла',
      title: 'Запятая во float',
      viz: "line.replace(',', '.').split()",
      desc: 'Файлы ФИПИ часто хранят дробные координаты через запятую — меняем на точку до float().'
    },
    {
      step: 'Кадр 2 · Кластеры',
      title: 'Отсеивание шума и центроид',
      viz: '(● ● ●)  vs  (○ шум)\n  ▲ min sum(dist)',
      desc: 'Отбрасываем аномалии и ищем реальную точку с минимальной суммой расстояний.'
    },
    {
      step: 'Кадр 3 · Момент сбоя',
      title: task.trapTitle,
      viz: isSolved ? `int(px * 10000) → ${task.correctAnswer}` : 'int(px * 10000) → проверь формат вывода',
      desc: cleanDesc,
      isFailurePoint: true
    }
  ];
}

function getReferenceCodeForTask(task) {
  const commentHead = `# Эталонное решение · ${task.title} (Задача #${task.num})\n# Ловушка ФИПИ: ${task.trapTitle}\n`;
  return `${commentHead}${task.starterCode}\n# Ожидаемый ответ: ${task.correctAnswer}`;
}



// ---------------------------------------------------------------------
// LIVE INTERACTIVE TURING MACHINE SIMULATOR FOR PRACTICE BANK (№12)
// ---------------------------------------------------------------------
const PRACTICE_TM_SPECS = {
  task12: {
    word: '2027',
    presets: ['2027', '405'],
    note: '',
    rules: [
      { state: 'q0', read: 'λ', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: '*', write: '*', move: 'L', next: 'q1', readLabel: '0..9', writeLabel: 'без изм.' },
      { state: 'q1', read: 'λ', write: '9', move: 'S', next: 'STOP' }
    ]
  },
  task12_2: {
    word: '2027',
    presets: ['2027', '707'],
    note: '',
    rules: [
      { state: 'q0', read: 'λ', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: '7', write: '8', move: 'L', next: 'q1' },
      { state: 'q1', read: '*', write: '*', move: 'L', next: 'q1', readLabel: 'прочие', writeLabel: 'без изм.' },
      { state: 'q1', read: 'λ', write: 'λ', move: 'S', next: 'STOP' }
    ]
  },
  task12_3: {
    word: '2027',
    presets: ['2027', '207'],
    note: '',
    rules: [
      { state: 'q0', read: 'λ', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: '7', write: '8', move: 'L', next: 'q1' },
      { state: 'q1', read: '2', write: '3', move: 'L', next: 'q1' },
      { state: 'q1', read: '0', write: '1', move: 'L', next: 'q1' },
      { state: 'q1', read: 'λ', write: '1', move: 'S', next: 'STOP' }
    ]
  },
  task12_4: {
    word: '10110',
    presets: ['10110', '1001'],
    note: '',
    rules: [
      { state: 'q0', read: 'λ', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: '0', write: '1', move: 'L', next: 'q1' },
      { state: 'q1', read: '1', write: '0', move: 'L', next: 'q1' },
      { state: 'q1', read: 'λ', write: 'λ', move: 'S', next: 'STOP' }
    ]
  },
  task12_5: {
    word: '2027',
    presets: ['2027', '20272027'],
    note: 'Мини-пример (в задаче 250 групп «2027» подряд)',
    rules: [
      { state: 'q0', read: 'λ', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: '7', write: '8', move: 'L', next: 'q1' },
      { state: 'q1', read: '*', write: '*', move: 'L', next: 'q1', readLabel: '0, 2', writeLabel: 'без изм.' },
      { state: 'q1', read: 'λ', write: '1', move: 'S', next: 'STOP' }
    ]
  },
  task12_6: {
    word: '3030',
    presets: ['3030', '303030'],
    note: 'Двойной проход: q1 идёт влево с заменой, q2 возвращается вправо',
    rules: [
      { state: 'q0', read: 'λ', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: '0', write: '3', move: 'L', next: 'q1' },
      { state: 'q1', read: '3', write: '0', move: 'L', next: 'q1' },
      { state: 'q1', read: 'λ', write: 'λ', move: 'R', next: 'q2' },
      { state: 'q2', read: '*', write: '*', move: 'R', next: 'q2', readLabel: '0, 3', writeLabel: 'без изм.' },
      { state: 'q2', read: 'λ', write: 'λ', move: 'S', next: 'STOP' }
    ]
  },
  task12_7: {
    word: '10111',
    presets: ['10111', '1111'],
    note: '',
    rules: [
      { state: 'q0', read: 'λ', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: '1', write: '0', move: 'L', next: 'q1' },
      { state: 'q1', read: '0', write: '1', move: 'S', next: 'STOP' },
      { state: 'q1', read: 'λ', write: '1', move: 'S', next: 'STOP' }
    ]
  },
  task12_8: {
    word: '45078',
    presets: ['45078', '3205'],
    note: '',
    rules: [
      { state: 'q0', read: 'λ', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: '0', write: '1', move: 'S', next: 'STOP' },
      { state: 'q1', read: '*', write: '+1', move: 'L', next: 'q1', readLabel: '1..8', writeLabel: 'd + 1' },
      { state: 'q1', read: 'λ', write: 'λ', move: 'S', next: 'STOP' }
    ]
  },
  task12_9: {
    word: '13524',
    presets: ['13524', '1234'],
    note: '',
    rules: [
      { state: 'q0', read: 'λ', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: 'odd', write: '+1', move: 'L', next: 'q1', readLabel: 'нечёт.', writeLabel: 'd + 1' },
      { state: 'q1', read: 'even', write: '*', move: 'L', next: 'q1', readLabel: 'чёт.', writeLabel: 'без изм.' },
      { state: 'q1', read: 'λ', write: 'λ', move: 'S', next: 'STOP' }
    ]
  },
  task12_10: {
    word: '42000',
    presets: ['42000', '70500'],
    note: '',
    rules: [
      { state: 'q0', read: 'λ', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: '0', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: '*', write: '*', move: 'S', next: 'STOP', readLabel: '1..9', writeLabel: 'без изм.' },
      { state: 'q1', read: 'λ', write: 'λ', move: 'S', next: 'STOP' }
    ]
  },
  task12_11: {
    word: '111111',
    presets: ['111111', '1111'],
    note: '',
    rules: [
      { state: 'q0', read: 'λ', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: '1', write: '1', move: 'L', next: 'q2' },
      { state: 'q2', read: '1', write: '0', move: 'L', next: 'q1' },
      { state: 'q1', read: 'λ', write: 'λ', move: 'S', next: 'STOP' },
      { state: 'q2', read: 'λ', write: 'λ', move: 'S', next: 'STOP' }
    ]
  },
  task12_12: {
    word: '9999',
    presets: ['9999', '199'],
    note: '',
    rules: [
      { state: 'q0', read: 'λ', write: 'λ', move: 'L', next: 'q1' },
      { state: 'q1', read: '9', write: '0', move: 'L', next: 'q1' },
      { state: 'q1', read: '*', write: '+1', move: 'S', next: 'STOP', readLabel: '0..8', writeLabel: 'd + 1' },
      { state: 'q1', read: 'λ', write: '1', move: 'S', next: 'STOP' }
    ]
  }
};

function matchPracticeTmRule(rule, state, sym) {
  if (rule.state !== state) return false;
  if (rule.read === sym) return true;
  const isDigit = sym >= '0' && sym <= '9';
  if (rule.read === '*' && isDigit) return true;
  if (rule.read === 'odd' && isDigit && Number(sym) % 2 === 1) return true;
  if (rule.read === 'even' && isDigit && Number(sym) % 2 === 0) return true;
  return false;
}

function buildPracticeTmFrames(spec, wordStr) {
  const tape = ['λ', ...String(wordStr || spec.word).split(''), 'λ'];
  let pos = tape.length - 1;
  let state = 'q0';
  const written = new Set();

  const findRuleIdx = (st, ch) => spec.rules.findIndex(r => matchPracticeTmRule(r, st, ch));
  const moveText = mv => (mv === 'L' ? 'влево ←' : (mv === 'R' ? 'вправо →' : 'на месте (S)'));

  const firstRuleIdx = findRuleIdx(state, tape[pos]);
  const frames = [{
    tape: tape.slice(),
    pos,
    state,
    written: [],
    ruleIdx: firstRuleIdx,
    desc: `Старт: головка в <code>${state}</code> на правой <code>λ</code> (<code>tape[${pos}]</code>). Нажми «Шаг →».`
  }];

  let guard = 0;
  while (state !== 'STOP' && guard++ < 48) {
    const rIdx = findRuleIdx(state, tape[pos]);
    if (rIdx === -1) break;
    const rule = spec.rules[rIdx];
    const prevSym = tape[pos];
    let nextSym = rule.write;
    if (rule.write === '*') nextSym = prevSym;
    else if (rule.write === '+1' && prevSym >= '0' && prevSym <= '9') {
      nextSym = String((Number(prevSym) + 1) % 10);
    }

    const writePos = pos;
    const didChange = nextSym !== prevSym;
    tape[writePos] = nextSym;
    if (didChange) written.add(writePos);

    if (rule.move === 'L' && pos > 0) pos -= 1;
    else if (rule.move === 'R' && pos < tape.length - 1) pos += 1;
    state = rule.next;

    const nextRuleIdx = state === 'STOP' ? -1 : findRuleIdx(state, tape[pos]);
    let desc = '';
    if (state === 'STOP') {
      desc = didChange
        ? `Остановка <code>STOP</code>: команда <code>S</code> записала <code>${nextSym}</code> в <code>tape[${writePos}]</code> и выключила автомат.`
        : `Остановка <code>STOP</code> на <code>tape[${writePos}]</code> (символ <code>${nextSym}</code> не изменился).`;
    } else {
      desc = didChange
        ? `<code>tape[${writePos}]</code>: <code>${prevSym} → ${nextSym}</code>, сдвиг ${moveText(rule.move)}, режим <code>${state}</code>.`
        : `Символ <code>${prevSym}</code> без изменений, сдвиг ${moveText(rule.move)}, режим <code>${state}</code>.`;
    }

    frames.push({
      tape: tape.slice(),
      pos,
      state,
      written: Array.from(written),
      ruleIdx: nextRuleIdx,
      firedRuleIdx: rIdx,
      desc
    });
  }

  return frames;
}

const prTmSimState = {
  taskId: null,
  word: '',
  frames: [],
  stepIdx: 0,
  playing: false,
  timerId: null
};

function stopPracticeTmAutoplay() {
  if (prTmSimState.timerId) {
    clearInterval(prTmSimState.timerId);
    prTmSimState.timerId = null;
  }
  prTmSimState.playing = false;
}

function ensurePracticeTmSim(taskId, customWord) {
  const spec = PRACTICE_TM_SPECS[taskId] || PRACTICE_TM_SPECS.task12;
  const targetWord = customWord || (prTmSimState.taskId === taskId && prTmSimState.word ? prTmSimState.word : spec.word);
  if (prTmSimState.taskId !== taskId || prTmSimState.word !== targetWord || prTmSimState.frames.length === 0) {
    stopPracticeTmAutoplay();
    prTmSimState.taskId = taskId;
    prTmSimState.word = targetWord;
    prTmSimState.frames = buildPracticeTmFrames(spec, targetWord);
    prTmSimState.stepIdx = 0;
  }
  return spec;
}
