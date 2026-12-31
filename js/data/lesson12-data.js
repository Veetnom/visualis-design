'use strict';

// ---------------------------------------------------------------------
// 9. TAB 2: MODULE 01 (№12) — TWO-LESSON HYBRID WORKSPACE (v9.0)
// Lesson 1 (6 steps): Logic, 2D Matrix & Analytical Invariant (no code)
// Lesson 2 (8 steps): Growing File solve_12.py (2027) -> Split IDE (104*200)
// ---------------------------------------------------------------------
const LESSON12_CATALOG = {
  l1: {
    key: 'l1',
    id: 'm1_1',
    num: 1,
    shortName: 'Урок 1 · Логика',
    fullTitle: 'Логика и аналитический разбор',
    mins: '10 мин',
    totalSteps: 6,
    steps: [
      { num: 1, stage: 1, mode: 'flow', title: 'Как устроена Машина Тьюринга' },
      { num: 2, stage: 2, mode: 'flow', title: 'Как автомат читает таблицу' },
      { num: 3, stage: 3, mode: 'flow', title: 'Режимы q0 / q1 и остановка S' },
      { num: 4, stage: 4, mode: 'flow', title: '2D-матрица ФИПИ и смысл правил' },
      { num: 5, stage: 5, mode: 'flow', title: 'Аналитика на 1000 символах' },
      { num: 6, stage: 6, mode: 'flow', title: 'Когда логика, а когда Python' }
    ]
  },
  l2: {
    key: 'l2',
    id: 'm1_2',
    num: 2,
    shortName: 'Урок 2 · Python',
    fullTitle: 'Перевод №12 в Python (15 строк)',
    mins: '12 мин',
    totalSteps: 8,
    steps: [
      { num: 1, stage: 1, mode: 'flow', title: 'Блок 1/4: список tape и старт' },
      { num: 2, stage: 2, mode: 'flow', title: 'Блок 2/4: матрица → словарь rules' },
      { num: 3, stage: 2, mode: 'flow', title: 'Трассировка цикла while' },
      { num: 4, stage: 3, mode: 'flow', title: 'Блок 3/4: сборка цикла while' },
      { num: 5, stage: 3, mode: 'flow', title: 'Блок 4/4: вывод ответа без λ' },
      { num: 6, stage: 4, mode: 'flow', title: 'Поиск бага в нашем шаблоне' },
      { num: 7, stage: 5, mode: 'ide', title: 'Боевая задача ФИПИ в IDE' },
      { num: 8, stage: 6, mode: 'flow', title: 'Шпаргалка «Условие → Код»' }
    ]
  }
};

// Backwards-compatible helpers for router & cabinet progress mapping
const LESSON_TOTAL_STEPS = LESSON12_CATALOG.l1.totalSteps;

function getLessonConfig(lessonKey) {
  return LESSON12_CATALOG[lessonKey] || LESSON12_CATALOG.l1;
}

function getLessonStageFromStep(stepNum, lessonKey) {
  const cfg = getLessonConfig(lessonKey || 'l1');
  const found = cfg.steps.find(s => s.num === stepNum);
  return found ? found.stage : 1;
}

// ---------------------------------------------------------------------
// SHARED WALKTHROUGH MACHINE: 2027 -> 13138 (USED ACROSS L1 & L2 1-6)
// ---------------------------------------------------------------------
const lessonSimMain = {
  tag: 'число 2027',
  rules: [
    { id: 'r0', cond: 'q0, λ', write: 'λ', move: 'L', next: 'q1' },
    { id: 'r1', cond: 'q1, 7', write: '8', move: 'L', next: 'q1' },
    { id: 'r2', cond: 'q1, 2', write: '3', move: 'L', next: 'q1' },
    { id: 'r3', cond: 'q1, 0', write: '1', move: 'L', next: 'q1' },
    { id: 'r4', cond: 'q1, λ', write: '1', move: 'S', next: 'STOP' }
  ],
  frames: [
    {
      tape: ['λ', '2', '0', '2', '7', 'λ'],
      pos: 5,
      state: 'q0',
      ruleId: 'r0',
      written: [],
      human: 'Старт: головка в <code>q0</code> на правой <code>λ</code> → оставляет <code>λ</code>, переходит в <code>q1</code> и шагает влево.'
    },
    {
      tape: ['λ', '2', '0', '2', '7', 'λ'],
      pos: 4,
      state: 'q1',
      ruleId: 'r1',
      written: [],
      human: 'В режиме <code>q1</code> головка видит <code>7</code> → запишет <code>8</code> и шагнёт влево.'
    },
    {
      tape: ['λ', '2', '0', '2', '8', 'λ'],
      pos: 3,
      state: 'q1',
      ruleId: 'r2',
      written: [4],
      human: 'Цифра <code>7</code> стала <code>8</code>. Теперь головка на <code>2</code> → запишет <code>3</code> и шагнёт влево.'
    },
    {
      tape: ['λ', '2', '0', '3', '8', 'λ'],
      pos: 2,
      state: 'q1',
      ruleId: 'r3',
      written: [4, 3],
      human: 'Головка в <code>q1</code> видит <code>0</code> → заменит на <code>1</code> и шагнёт влево.'
    },
    {
      tape: ['λ', '2', '1', '3', '8', 'λ'],
      pos: 1,
      state: 'q1',
      ruleId: 'r2',
      written: [4, 3, 2],
      human: 'Головка видит первую <code>2</code> → заменит на <code>3</code> и шагнёт влево.'
    },
    {
      tape: ['λ', '3', '1', '3', '8', 'λ'],
      pos: 0,
      state: 'q1',
      ruleId: 'r4',
      written: [4, 3, 2, 1],
      human: 'Головка на левой <code>λ</code> → запишет <code>1</code>, останется на месте (<code>S</code>) и перейдёт в <code>STOP</code>.'
    },
    {
      tape: ['1', '3', '1', '3', '8', 'λ'],
      pos: 0,
      state: 'STOP',
      ruleId: null,
      written: [4, 3, 2, 1, 0],
      human: 'Остановка (<code>STOP</code>): команда <code>S</code> записала <code>1</code> в левую <code>λ</code>. Итоговая лента: <code>13138</code>.'
    }
  ]
};

// Same 2027 machine in official 2D FIPI matrix format (L1 Step 4 + L2 Step 2)
const lesson2027FipiMatrix = {
  cols: ['q0', 'q1'],
  rows: [
    { sym: 'λ', cells: ['λ, L, q1', '1, S, STOP'], targetCol: 1 },
    { sym: '0', cells: ['—', '1, L, q1'] },
    { sym: '2', cells: ['—', '3, L, q1'] },
    { sym: '7', cells: ['—', '8, L, q1'] }
  ]
};

// ---------------------------------------------------------------------
// LESSON 1 · STEP 4: READING 2D FIPI MATRIX AS AN ALGORITHM
// ---------------------------------------------------------------------
const lesson1Step4Roles = [
  {
    state: 'q0',
    title: 'Режим q0 · Вход в число',
    desc: 'Видит правую пустую клетку λ, ничего не меняет, делает 1 шаг влево и сразу переключается в q1.'
  },
  {
    state: 'q1',
    title: 'Режим q1 · Проход и финиш',
    desc: 'Идёт влево, увеличивая каждую цифру (0→1, 2→3, 7→8). Дойдя до левой λ, дописывает 1 и останавливается.'
  }
];

const lesson1Step4Options = [
  { id: '318', label: '318', ok: false, fb: 'Забыта левая λ: в режиме q1 правило (q1, λ) → 1, S, STOP допишет 1 в начало числа.' },
  { id: '1318', label: '1318', ok: true, fb: 'Верно. Каждая цифра выросла на 1 (207 → 318), а на левой λ машина дописала 1 → 1318.' },
  { id: '1308', label: '1308', ok: false, fb: 'Проверь строку символа 0 в столбце q1: 0 тоже увеличивается до 1.' },
  { id: '3181', label: '3181', ok: false, fb: 'Головка идёт справа налево, поэтому финишная единица дописывается в левую λ (в начало, а не в конец).' }
];

// ---------------------------------------------------------------------
// LESSON 1 · STEP 5: ANALYTICAL INVARIANT ON 1000 SYMBOLS (FIPI STYLE)
// Machine: right λ -> q1 -> replaces trailing 0s with 1, flips rightmost 1 to 0 & STOP
// ---------------------------------------------------------------------
const lesson1Step5Matrix = {
  cols: ['q0', 'q1'],
  rows: [
    { sym: 'λ', cells: ['λ, L, q1', 'λ, S, STOP'] },
    { sym: '0', cells: ['—', '1, L, q1'] },
    { sym: '1', cells: ['—', '0, S, STOP'] }
  ]
};

const lesson1Step5Presets = [
  {
    id: 'p1',
    label: '1000',
    before: ['λ', '1', '0', '0', '0', 'λ'],
    after: ['λ', '0', '1', '1', '1', 'λ'],
    changed: [1, 2, 3, 4],
    onesBefore: 1,
    onesAfter: 3,
    note: '3 нуля справа от единицы стали единицами (+3), а сама единица стала 0 (−1). Итого: 1 + 3 − 1 = 3 единицы.'
  },
  {
    id: 'p2',
    label: '0100',
    before: ['λ', '0', '1', '0', '0', 'λ'],
    after: ['λ', '0', '0', '1', '1', 'λ'],
    changed: [2, 3, 4],
    onesBefore: 1,
    onesAfter: 2,
    note: 'До единицы справа стояло только 2 нуля: они стали 1, а единица стала 0. Левый 0 машина даже не тронула → 2 единицы.'
  },
  {
    id: 'p3',
    label: '0001',
    before: ['λ', '0', '0', '0', '1', 'λ'],
    after: ['λ', '0', '0', '0', '0', 'λ'],
    changed: [4],
    onesBefore: 1,
    onesAfter: 0,
    note: 'Единица стоит с самого правого края: машина сразу меняет её на 0 и выключается → 0 единиц.'
  }
];

const lesson1Step5Options = [
  { id: '400', label: '400', ok: false, fb: 'Столько единиц было изначально. Если поставить все нули справа, машина перекрасит их в единицы.' },
  { id: '600', label: '600', ok: false, fb: 'Ты посчитал только новые единицы из нулей, но 399 старых единиц слева тоже останутся нетронутыми.' },
  { id: '999', label: '999', ok: true, fb: 'Верно. Ставим все 600 нулей справа (11…100…0): все 600 нулей станут 1 (+600), а крайняя правая 1 станет 0 (−1). Итог: 400 + 600 − 1 = 999.' },
  { id: '1000', label: '1000', ok: false, fb: 'Почти: та самая единица, на которой машина останавливается по правилу (q1, 1) → 0, S, STOP, обязательно станет нулём.' }
];

// ---------------------------------------------------------------------
// LESSON 1 · STEP 6: STRATEGY CLASSIFIER (LOGIC VS PYTHON)
// ---------------------------------------------------------------------
const lesson1Step6Cases = [
  {
    id: 'c1',
    text: 'На ленте 600 нулей и 400 единиц в неизвестном порядке. Найдите наибольшее возможное число единиц после остановки.',
    correct: 'logic',
    fbOk: 'Точно: перебрать все расстановки 1000 символов в Python невозможно — ищем закономерность на коротких строках и считаем формулой.',
    fbErr: 'Перебрать все порядки для 1000 символов (2¹⁰⁰⁰ вариантов) компьютер не сможет. Здесь решает аналитический инвариант (а Python можно использовать только на длине 4–5 для проверки догадки).'
  },
  {
    id: 'c2',
    text: 'На ленте записаны 200 групп «104» подряд. Таблица содержит 3 состояния, откаты вправо и допись в λ. Найдите сумму цифр.',
    correct: 'python',
    fbOk: 'Верно: строка конкретная и длинная — симулятор на 15 строк Python прогонит её за 0.003 сек без риска ошибиться в уме.',
    fbErr: 'Для конкретной длинной строки со сложными переходами проще и безопаснее написать симулятор на Python — ноль ошибок по невнимательности.'
  }
];

// ---------------------------------------------------------------------
// LESSON 2 · STEP 1: BLOCK 1/4 — LIST tape & START (TASK 2027)
// ---------------------------------------------------------------------
const lesson2Step1DataOptions = [
  {
    id: 'a',
    code: "tape = ['λ'] + list('2027') + ['λ']\ni, state = len(tape) - 1, 'q0'",
    ok: true,
    fb: 'Верно: список можно менять по индексу, по краям стоят λ, а len(tape) - 1 = 5 ставит головку точно на правую λ.'
  },
  {
    id: 'b',
    code: "tape = 'λ2027λ'\ni, state = len(tape) - 1, 'q0'",
    ok: false,
    fb: "Ошибка TypeError: в Python строка неизменяема — попытка сделать tape[i] = '8' сразу уронит программу."
  },
  {
    id: 'c',
    code: "tape = list('2027')\ni, state = len(tape) - 1, 'q0'",
    ok: false,
    fb: 'Забыты крайние λ: головка начнёт сразу на цифре 7 в режиме q0, а правила для пары (q0, 7) в матрице нет.'
  }
];

// ---------------------------------------------------------------------
// LESSON 2 · STEP 2: BLOCK 2/4 — 2D MATRIX 2027 -> DICTIONARY rules
// ---------------------------------------------------------------------
const lesson2Step2RuleBuilder = {
  prefixCode: `rules = {
    ('q0', 'λ'): ('λ', 'L', 'q1'),
    ('q1', '0'): ('1', 'L', 'q1'),
    ('q1', '2'): ('3', 'L', 'q1'),
    ('q1', '7'): ('8', 'L', 'q1'),`,
  placeholder: "('q1', 'λ'): ('1', 'S', 'STOP')",
  accepted: "('q1','λ'):('1','S','STOP')",
  hint: "Столбец q1 и строка λ дают ключ ('q1', 'λ') — или ('q1', '_'), а содержимое клетки 1, S, STOP — значение ('1', 'S', 'STOP')."
};

// ---------------------------------------------------------------------
// LESSON 2 · STEP 3: SYNCED TRACE OF solve_12.py (WITH COLLAPSED rules!)
// ---------------------------------------------------------------------
const lesson2Step3CodeLines = [
  { n: 1, code: "tape = ['λ'] + list('2027') + ['λ']" },
  { n: 2, code: "i, state = len(tape) - 1, 'q0'" },
  { n: 3, code: "rules = { ... }  # 5 правил из шага 2", isCollapsed: true },
  { n: 4, code: "while state != 'STOP':" },
  { n: 5, code: "    sym, move, state = rules[(state, tape[i])]" },
  { n: 6, code: "    tape[i] = sym" },
  { n: 7, code: "    if move == 'L':" },
  { n: 8, code: "        i -= 1" },
  { n: 9, code: "    elif move == 'R':" },
  { n: 10, code: "        i += 1" }
];

const lesson2Step3TraceFrames = [
  {
    tape: ['λ', '2', '0', '2', '7', 'λ'],
    pos: 5,
    state: 'q0',
    written: [],
    activeLines: [1, 2],
    inlineVars: {
      1: "len(tape) == 6",
      2: "i = 5, state = 'q0'"
    },
    human: 'Создаём список из 6 клеток и ставим головку на правую <code>λ</code> (индекс <code>i = 5</code>).'
  },
  {
    tape: ['λ', '2', '0', '2', '7', 'λ'],
    pos: 5,
    state: 'q0',
    written: [],
    activeLines: [4, 5],
    inlineVars: {
      4: "'q0' != 'STOP' → True",
      5: "rules[('q0','λ')] → ('λ','L','q1')"
    },
    human: 'Входим в цикл: строка 5 берёт пару <code>(\'q0\', \'λ\')</code> из нашего словаря и получает <code>(\'λ\', \'L\', \'q1\')</code>.'
  },
  {
    tape: ['λ', '2', '0', '2', '7', 'λ'],
    pos: 4,
    state: 'q1',
    written: [],
    activeLines: [6, 7, 8],
    inlineVars: {
      6: "tape[5] = 'λ'",
      8: "i: 5 → 4"
    },
    human: 'Сначала запись в <code>tape[5]</code>, затем <code>i -= 1</code> переносит головку на индекс <code>4</code> (цифра <code>7</code>).'
  },
  {
    tape: ['λ', '2', '0', '2', '7', 'λ'],
    pos: 4,
    state: 'q1',
    written: [],
    activeLines: [5],
    inlineVars: {
      5: "rules[('q1','7')] → ('8','L','q1')"
    },
    human: 'Новый оборот: на клетке <code>tape[4] == \'7\'</code> словарь вернул <code>(\'8\', \'L\', \'q1\')</code>.'
  },
  {
    tape: ['λ', '2', '0', '2', '8', 'λ'],
    pos: 3,
    state: 'q1',
    written: [4],
    activeLines: [6, 8],
    inlineVars: {
      6: "tape[4] = '8'",
      8: "i: 4 → 3"
    },
    human: 'Клетка <code>4</code> стала <code>\'8\'</code>, головка сдвинулась на индекс <code>3</code>.'
  },
  {
    tape: ['λ', '3', '1', '3', '8', 'λ'],
    pos: 0,
    state: 'q1',
    written: [4, 3, 2, 1],
    activeLines: [4, 5],
    inlineVars: {
      4: "прошли 2→3, 0→1, 2→3",
      5: "rules[('q1','λ')] → ('1','S','STOP')"
    },
    human: 'Через 3 хода головка на левой <code>λ</code> (<code>i = 0</code>). Словарь выдал <code>(\'1\', \'S\', \'STOP\')</code>.'
  },
  {
    tape: ['1', '3', '1', '3', '8', 'λ'],
    pos: 0,
    state: 'STOP',
    written: [4, 3, 2, 1, 0],
    activeLines: [6, 7],
    inlineVars: {
      6: "tape[0] = '1'",
      7: "move == 'S' → без сдвига"
    },
    human: 'Строка 6 записала <code>\'1\'</code> в <code>tape[0]</code>, при <code>move == \'S\'</code> сдвига нет.'
  },
  {
    tape: ['1', '3', '1', '3', '8', 'λ'],
    pos: 0,
    state: 'STOP',
    written: [4, 3, 2, 1, 0],
    activeLines: [4],
    inlineVars: {
      4: "'STOP' != 'STOP' → False (выход)"
    },
    human: 'Цикл завершился. На ленте: <code>[\'1\', \'3\', \'1\', \'3\', \'8\', \'λ\']</code>.'
  }
];

const lesson2Step3Predictions = {
  3: {
    question: 'Сейчас i = 4, строка 5 получила (\'8\', \'L\', \'q1\'). Что сделают строки 6–8?',
    options: [
      { id: 'a', text: "tape[4] станет '8', затем i станет 3 (шаг влево)", ok: true },
      { id: 'b', text: "i станет 3, затем tape[3] станет '8'", ok: false },
      { id: 'c', text: "tape[4] станет '8', затем i станет 5 (шаг вправо)", ok: false }
    ],
    okText: 'Верно: сначала строка 6 меняет текущую клетку tape[4], затем i -= 1 сдвигает головку влево на 3.',
    errText: 'Сверь порядок строк 6 → 8: сначала запись tape[i] = sym, потом при move == "L" индекс уменьшается (i -= 1).'
  },
  5: {
    question: 'Сейчас i = 0, пришло правило (\'1\', \'S\', \'STOP\'). Что окажется в tape[0] к концу цикла?',
    options: [
      { id: 'a', text: "Останется 'λ', потому что state уже стал 'STOP'", ok: false },
      { id: 'b', text: "Запишется '1', индекс останется 0, и затем while завершится", ok: true },
      { id: 'c', text: "Вылетит IndexError на i = -1", ok: false }
    ],
    okText: 'Точно: условие while проверяется только перед новым оборотом, поэтому строка 6 успевает записать "1" в tape[0].',
    errText: 'Цикл while не обрывается посередине тела: сначала сработает строка 6 (tape[0] = "1"), и только потом цикл выйдет.'
  }
};

// ---------------------------------------------------------------------
// LESSON 2 · STEP 4: BLOCK 3/4 — CLEAN DRAG-AND-DROP while (NO TERNARY!)
// ---------------------------------------------------------------------
const lesson2Step4Parsons = {
  items: [
    {
      id: 'write',
      code: 'tape[i] = sym',
      label: 'записать символ'
    },
    {
      id: 'lookup',
      code: 'sym, move, state = rules[(state, tape[i])]',
      label: 'найти правило'
    },
    {
      id: 'shift',
      code: "if move == 'L': i -= 1\nelif move == 'R': i += 1",
      label: 'сдвинуть индекс'
    }
  ],
  correctOrder: ['lookup', 'write', 'shift'],
  previewResult: "tape = ['1', '3', '1', '3', '8', 'λ']   # 2027 → 13138 за 6 шагов"
};

// ---------------------------------------------------------------------
// LESSON 2 · STEP 5: BLOCK 4/4 — PRINT ANSWER WITHOUT λ (TASK 2027 -> 16)
// ---------------------------------------------------------------------
const lesson2Step5PrintOptions = [
  {
    id: 'a',
    code: "print(sum(int(c) for c in tape if c.isdigit()))",
    ok: true,
    fb: 'Верно: c.isdigit() пропускает оставшуюся справа λ, а int(c) суммирует все цифры (1 + 3 + 1 + 3 + 8 = 16).'
  },
  {
    id: 'b',
    code: "print(sum(int(c) for c in tape))",
    ok: false,
    fb: "Ошибка ValueError: справа на ленте осталась пустая клетка 'λ', и int('λ') сразу уронит программу."
  },
  {
    id: 'c',
    code: "print(len(tape))",
    ok: false,
    fb: 'Не подходит: len(tape) выведет число клеток (6 вместе с λ), а не сумму цифр.'
  }
];

// ---------------------------------------------------------------------
// LESSON 2 · STEP 6: SILENT FIPI BUG IN OUR OWN solve_12.py TEMPLATE
// ---------------------------------------------------------------------
const lesson2Step6BugLines = [
  { n: 1, code: "tape = ['λ'] + list('2027') + ['λ']" },
  { n: 2, code: "i, state = len(tape) - 1, 'q0'" },
  { n: 3, code: "rules = { ... }  # 5 правил для 2027", isCollapsed: true },
  { n: 4, code: "while state != 'STOP':" },
  { n: 5, code: "    sym, move, state = rules[(state, tape[i])]" },
  { n: 6, code: "    if move == 'L':", insertBeforeFixed: '    tape[i] = sym  # Сначала запись в текущую клетку' },
  { n: 7, code: "        i -= 1" },
  { n: 8, code: "    elif move == 'R':" },
  { n: 9, code: "        i += 1" },
  { n: 10, code: "    tape[i] = sym", isBug: true },
  { n: 11, code: "print(sum(int(c) for c in tape if c.isdigit()))" }
];

// ---------------------------------------------------------------------
// LESSON 2 · STEP 7: FRESH FIPI-FORMAT TASK (200 * '104' -> 2002)
// ---------------------------------------------------------------------
const lessonStep10FipiMatrix = {
  cols: ['q0', 'q1'],
  rows: [
    { sym: 'λ', cells: ['λ, L, q1', '2, S, STOP'] },
    { sym: '1', cells: ['—', '3, L, q1'] },
    { sym: '0', cells: ['—', '2, L, q1'] },
    { sym: '4', cells: ['—', '5, L, q1'] }
  ]
};

const lessonStep9Scaffolds = {
  frame: `# 1. Лента: 200 групп '104' с пустыми λ по краям и старт справа
tape = ['λ'] + list('104' * 200) + ['λ']
i, state = len(tape) - 1, 'q0'

# 2. Допиши 2 недостающих правила из матрицы ФИПИ слева
rules = {
    ('q0', 'λ'): ('λ', 'L', 'q1'),
    ('q1', '4'): ('5', 'L', 'q1'),
    ('q1', '1'): ('3', 'L', 'q1'),
    # добавь правила для ('q1', '0') и ('q1', 'λ')
}

# 3. Напиши цикл while (поиск правила → запись → сдвиг)
while state != 'STOP':
    pass

# 4. Выведи сумму всех цифр итоговой ленты
`,
  guided: `# Режим «С подсказкой»: заполни 3 отмеченных места по матрице слева
tape = ['λ'] + list('104' * 200) + ['λ']
i, state = len(tape) - 1, 'q0'

rules = {
    ('q0', 'λ'): ('λ', 'L', 'q1'),
    ('q1', '4'): ('5', 'L', 'q1'),
    ('q1', '1'): ('3', 'L', 'q1'),
    ('q1', '0'): ('2', 'L', 'q1'),
    # TODO 1: добавь правило для ('q1', 'λ') -> ('2', 'S', 'STOP')
}

while state != 'STOP':
    sym, move, state = rules[(state, tape[i])]
    # TODO 2: запиши sym в текущую клетку tape[i]
    if move == 'L':
        # TODO 3: сдвинь индекс влево
        pass
    elif move == 'R':
        i += 1

print(sum(int(c) for c in tape if c.isdigit()))`,
  blank: `# Чистый лист: переведи условие и матрицу ФИПИ слева в код с нуля
`
};

const lessonStep9Solution = `tape = ['λ'] + list('104' * 200) + ['λ']
i, state = len(tape) - 1, 'q0'

rules = {
    ('q0', 'λ'): ('λ', 'L', 'q1'),
    ('q1', '4'): ('5', 'L', 'q1'),
    ('q1', '1'): ('3', 'L', 'q1'),
    ('q1', '0'): ('2', 'L', 'q1'),
    ('q1', 'λ'): ('2', 'S', 'STOP'),
}

while state != 'STOP':
    sym, move, state = rules[(state, tape[i])]
    tape[i] = sym
    if move == 'L':
        i -= 1
    elif move == 'R':
        i += 1

print(sum(int(c) for c in tape if c.isdigit()))`;

// ---------------------------------------------------------------------
// LESSON 2 · STEP 8: INTERACTIVE MAP «УСЛОВИЕ ФИПИ → КОД PYTHON»
// ---------------------------------------------------------------------
const lessonStep10Reference = lessonStep9Solution;

const lessonStep10Map = [
  {
    id: 'm1',
    num: '01',
    phrase: '«Число окружено λ, головка справа в q0»',
    codeHint: 'Список tape + индекс len(tape) - 1',
    lines: [1, 2]
  },
  {
    id: 'm2',
    num: '02',
    phrase: '«Таблица команд (режим, символ)»',
    codeHint: 'Словарь rules[(q, s)] = (sym, move, nxt)',
    lines: [4, 5, 6, 7, 8, 9, 10]
  },
  {
    id: 'm3',
    num: '03',
    phrase: '«Повторять до STOP: запись → сдвиг»',
    codeHint: 'Цикл while: tape[i] = sym строго до сдвига',
    lines: [12, 13, 14, 15, 16, 17, 18]
  },
  {
    id: 'm4',
    num: '04',
    phrase: '«Найдите сумму цифр на ленте»',
    codeHint: 'sum(...) с фильтром isdigit() от λ',
    lines: [20]
  }
];
