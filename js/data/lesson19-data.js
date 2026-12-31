'use strict';

// ---------------------------------------------------------------------
// MODULE 02 (№19–21) — TWO-LESSON HYBRID WORKSPACE
// Lesson 1 (6 steps): Game Logic, Positions & any/all (1 heap: +1, *2, >=25)
// Lesson 2 (8 steps): Recursion f(s, m) -> 2 Heaps f(a, b, m) -> Split IDE (10, S; >=77)
// ---------------------------------------------------------------------
const LESSON19_CATALOG = {
  l1: {
    key: 'l1',
    id: 'm2_1',
    num: 1,
    shortName: 'Урок 1 · Логика',
    fullTitle: 'Логика игры и позиции (1 куча)',
    mins: '10 мин',
    totalSteps: 6,
    steps: [
      { num: 1, stage: 1, mode: 'flow', title: 'Сыграй партию против бота' },
      { num: 2, stage: 2, mode: 'flow', title: 'Думаем с конца: победа за 1 ход' },
      { num: 3, stage: 3, mode: 'flow', title: 'Ловушка 12: «каждый» vs «неудачный»' },
      { num: 4, stage: 4, mode: 'flow', title: '№20: победа Пети за 2 хода' },
      { num: 5, stage: 5, mode: 'flow', title: '№21: дерево из 10 (1-м или 2-м ходом)' },
      { num: 6, stage: 6, mode: 'flow', title: 'Правило кванторов any / all' }
    ]
  },
  l2: {
    key: 'l2',
    id: 'm2_2',
    num: 2,
    shortName: 'Урок 2 · Python',
    fullTitle: 'Рекурсия f(s, m) и 2 кучи',
    mins: '12 мин',
    totalSteps: 8,
    steps: [
      { num: 1, stage: 1, mode: 'flow', title: 'Блок 1/4: шкала ходов m и условия выхода' },
      { num: 2, stage: 2, mode: 'flow', title: 'Живая трассировка дерева f(12, 2)' },
      { num: 3, stage: 2, mode: 'flow', title: 'Блок 2/4: сборка функции f(s, m)' },
      { num: 4, stage: 3, mode: 'flow', title: 'Блок 3/4: отбор ответов №19, №20, №21' },
      { num: 5, stage: 3, mode: 'flow', title: 'Блок 4/4: расширение на 2 кучи + кэш' },
      { num: 6, stage: 4, mode: 'flow', title: 'Поиск тихой ошибки в шаблоне' },
      { num: 7, stage: 5, mode: 'ide', title: 'Боевая связка №19–21 в IDE' },
      { num: 8, stage: 6, mode: 'flow', title: 'Шпаргалка «Условие → Код»' }
    ]
  }
};

// L1 Step 3: Compare 12 (all) vs 11 (not all) + №19 bad move quiz (answer: 7)
const l19S3BadMoveOpts = [
  { id: '6', label: '6', ok: false, fb: 'Из 6 максимум за 2 хода: 6 × 2 = 12, затем 12 × 2 = 24 — не хватает ровно одного камня до 25.' },
  { id: '7', label: '7', ok: true, fb: 'Верно. Если Петя сделает неудачный ход 7 × 2 = 14, Ваня сразу ответит 14 × 2 = 28 ≥ 25.' },
  { id: '12', label: '12', ok: false, fb: '12 — это победа Вани при ЛЮБОЙ игре Пети. А после неудачного хода можно начать гораздо раньше.' },
  { id: '13', label: '13', ok: false, fb: 'Из 13 Петя сам выиграет первым ходом (13 × 2 = 26) — до Вани ход даже не дойдёт.' }
];

// L1 Step 4: №20 trap quiz (why 13 does not fit)
const l19S4TrapOpts = [
  { id: 'yes', label: 'Да, ведь из 13 Петя тоже побеждает', ok: false, fb: 'Ловушка ФИПИ: из 13 Петя выигрывает уже 1-м ходом (13 × 2 = 26). В №20 требуется, чтобы 1-м ходом победить было НЕЛЬЗЯ.' },
  { id: 'no', label: 'Нет — из 13 победа уже 1-м ходом', ok: true, fb: 'Точно. Условие №20 всегда состоит из двух частей: «не может выиграть 1-м ходом» и «выигрывает 2-м».' }
];

// L1 Step 6: Quantifier classifier (any vs all)
const l19S6Cases = [
  {
    id: 'q1',
    text: 'Ходит Петя, и мы ищем позицию, где Петя выигрывает 2-м ходом (№20). Что нужно среди ходов Пети?',
    correct: 'any',
    fbOk: 'Верно: Пете достаточно найти хотя бы один удачный ход (any), ведущий к его победе.',
    fbErr: 'Не нужно, чтобы все ходы Пети были удачными — он сам выбирает лучший ход, поэтому нужен хотя бы один (any).'
  },
  {
    id: 'q2',
    text: 'В №20 Петя сделал свой 1-й ход, теперь отвечает Ваня. Что нужно проверить для всех ответных ходов Вани?',
    correct: 'all',
    fbOk: 'Верно: Ваня играет против Пети, поэтому Петя должен победить при КАЖДОМ ответе Вани (all).',
    fbErr: 'Ваня не будет подыгрывать Пете в №20 — нам нужно перекрыть каждый возможный ответ Вани (all).'
  },
  {
    id: 'q3',
    text: 'В №19 сказано: «Ваня выиграл 1-м ходом после НЕУДАЧНОГО первого хода Пети». Какой квантор стоит на ходе Пети?',
    correct: 'any',
    fbOk: 'Точно: «неудачный ход» значит, что у Пети существует хотя бы один провальный ход (any), которым Ваня пользуется.',
    fbErr: 'Ключевое слово — «неудачный ход». Петя ошибся хотя бы на одном ходе, поэтому на его ходе в №19 меняем all на any.'
  }
];

// L2 Step 1: Parity strip + order of base cases
const l19L2S1ParityData = {
  petya: {
    startM: 3,
    winner: 'Петя (№20, 2-й ход)',
    steps: [
      { m: 3, actor: 'Старт', note: 'Очередь Пети', isWinner: false },
      { m: 2, actor: 'Ход Пети 1', note: 'm = 2 (чётное)', isWinner: true },
      { m: 1, actor: 'Ход Вани 1', note: 'm = 1 (нечётное)', isWinner: false },
      { m: 0, actor: 'Ход Пети 2', note: 'm = 0 (чётное)', isWinner: true }
    ]
  },
  vanya: {
    startM: 4,
    winner: 'Ваня (№21, 1-й или 2-й ход)',
    steps: [
      { m: 4, actor: 'Старт', note: 'Очередь Пети', isWinner: false },
      { m: 3, actor: 'Ход Пети 1', note: 'm = 3 (нечётное)', isWinner: false },
      { m: 2, actor: 'Ход Вани 1', note: 'm = 2 (чётное)', isWinner: true },
      { m: 1, actor: 'Ход Пети 2', note: 'm = 1 (нечётное)', isWinner: false },
      { m: 0, actor: 'Ход Вани 2', note: 'm = 0 (чётное)', isWinner: true }
    ]
  }
};

const l19L2S1Options = [
  {
    id: 'ok',
    code: 'if s >= 25: return m % 2 == 0\nif m == 0: return 0',
    ok: true,
    fb: 'Верно: сначала проверяем, набралось ли ≥ 25 камней (даже при m == 0 это победа нашего игрока!), и только если камней мало — отсекаем по m == 0.'
  },
  {
    id: 'swap',
    code: 'if m == 0: return 0\nif s >= 25: return m % 2 == 0',
    ok: false,
    fb: 'Главная ловушка ФИПИ: когда игрок добивает ≥ 25 последним ходом, m уже равно 0. Первая строка вернёт 0 (False) и потеряет все победы!'
  },
  {
    id: 'always',
    code: 'if s >= 25: return True\nif m == 0: return 0',
    ok: false,
    fb: 'Если возвращать просто True, победа соперника (на нечётном m) тоже засчитается как победа нашего игрока.'
  }
];

// L2 Step 2: Live Recursion Trace for f(12, 2) and f(11, 2)
const l19L2S2CodeLines = [
  { n: 1, code: 'def f(s, m):' },
  { n: 2, code: '    if s >= 25: return m % 2 == 0' },
  { n: 3, code: '    if m == 0: return 0' },
  { n: 4, code: '    h = [f(s + 1, m - 1), f(s * 2, m - 1)]' },
  { n: 5, code: '    return any(h) if (m - 1) % 2 == 0 else all(h)' }
];

const l19L2S2Frames = [
  {
    rootLabel: 'f(12, 2)',
    left: { call: 'f(13, 1)', val: '?', state: 'idle' },
    right: { call: 'f(24, 1)', val: '?', state: 'idle' },
    rootVal: '?',
    activeLines: [1, 4],
    inlineVars: { 1: 's = 12, m = 2', 4: 'строим 2 ветки Пети' },
    human: 'Запустили <code>f(12, 2)</code> (проверяем победу Вани за 1 ход). <code>12 < 25</code> и <code>m ≠ 0</code> → идём в строку 4 и вызываем 2 хода Пети.'
  },
  {
    rootLabel: 'f(12, 2)',
    left: { call: 'f(13, 1)', val: 'True', state: 'ok', sub: '13×2 = 26 ≥ 25 (m=0 → True)' },
    right: { call: 'f(24, 1)', val: '?', state: 'idle' },
    rootVal: '?',
    activeLines: [4, 2, 5],
    inlineVars: { 2: '26 >= 25 → 0%2==0 → True', 5: 'any([False, True]) → True' },
    human: 'Левая ветка <code>f(13, 1)</code>: теперь ходит Ваня (<code>m - 1 = 0</code> чётное → <code>any</code>). Его ход <code>13 × 2 = 26</code> даёт <code>True</code> → ветка вернула <code>True</code>.'
  },
  {
    rootLabel: 'f(12, 2)',
    left: { call: 'f(13, 1)', val: 'True', state: 'ok', sub: 'Ваня добил 13×2 = 26' },
    right: { call: 'f(24, 1)', val: 'True', state: 'ok', sub: 'Ваня добил 24+1 = 25' },
    rootVal: '?',
    activeLines: [4],
    inlineVars: { 4: 'h = [True, True]' },
    human: 'Правая ветка <code>f(24, 1)</code>: Ваня добивает даже ходом <code>+1</code> (<code>25 ≥ 25</code>) → вернула <code>True</code>. Список готов: <code>h = [True, True]</code>.'
  },
  {
    rootLabel: 'f(12, 2)',
    left: { call: 'f(13, 1)', val: 'True', state: 'ok', sub: 'True' },
    right: { call: 'f(24, 1)', val: 'True', state: 'ok', sub: 'True' },
    rootVal: 'True',
    activeLines: [5],
    inlineVars: { 5: '(2-1)%2 != 0 → all([True, True]) → True' },
    human: 'В корне <code>m = 2</code> (ходил соперник Петя): <code>(m - 1) % 2 == 1</code> → сработал <code>all(h)</code>. Обе ветки <code>True</code> → <code>f(12, 2) == True</code>!'
  },
  {
    rootLabel: 'f(11, 2)',
    left: { call: 'f(12, 1)', val: 'False', state: 'err', sub: '12+1=13, 12×2=24 (< 25)' },
    right: { call: 'f(22, 1)', val: 'True', state: 'ok', sub: '22×2 = 44 ≥ 25' },
    rootVal: '?',
    activeLines: [4],
    inlineVars: { 4: 'h = [False, True]' },
    human: 'А теперь для контраста <code>f(11, 2)</code>: на ход Пети <code>+1 → 12</code> Ваня не может добить до 25 (<code>False</code>), а на <code>×2 → 22</code> добивает (<code>True</code>). Получили <code>h = [False, True]</code>.'
  },
  {
    rootLabel: 'f(11, 2)',
    left: { call: 'f(12, 1)', val: 'False', state: 'err', sub: 'False' },
    right: { call: 'f(22, 1)', val: 'True', state: 'ok', sub: 'True' },
    rootVal: 'False',
    activeLines: [5],
    inlineVars: { 5: 'all([False, True]) → False' },
    human: 'Строка 5 вызывает <code>all([False, True])</code> → <code>False</code>! Ваня НЕ гарантирует победу из 11 (но при замене на <code>any</code> для неудачного хода получил бы <code>True</code>).'
  }
];

const l19L2S2Predictions = {
  2: {
    question: 'В корне f(12, 2) мы получили h = [True, True]. Какую функцию выберет строка 5 при m = 2?',
    options: [
      { id: 'a', text: 'all(h), потому что (2 - 1) % 2 != 0 (ходил соперник Петя)', ok: true },
      { id: 'b', text: 'any(h), потому что m = 2 чётное', ok: false }
    ],
    okText: 'Верно: при m = 2 величина (m - 1) = 1 нечётна — значит сейчас ходил соперник, и строка 5 вызывает all(h).',
    errText: 'Внимание на скобки: строка 5 проверяет именно (m - 1) % 2 == 0. При m = 2 это 1 % 2 == 0 (False) → идём в ветку else all(h).'
  },
  4: {
    question: 'Для f(11, 2) список h = [False, True]. Что вернёт строка 5 с all(h)?',
    options: [
      { id: 'a', text: 'True — ведь одна ветка дала True', ok: false },
      { id: 'b', text: 'False — all(h) требует True во всех ветках', ok: true }
    ],
    okText: 'Точно: all([False, True]) возвращает False, поэтому 11 не подходит для победы Вани при любой игре Пети.',
    errText: 'all() возвращает True только если КАЖДЫЙ элемент списка равен True. Из-за False в левой ветке ответ будет False.'
  }
};

// L2 Step 3: Drag-and-Drop 4 lines of f(s, m)
const l19L2S3Parsons = {
  items: [
    { id: 'moves', code: 'h = [f(s + 1, m - 1), f(s * 2, m - 1)]', label: 'список ходов' },
    { id: 'win', code: 'if s >= 25: return m % 2 == 0', label: 'победа ≥ 25' },
    { id: 'ret', code: 'return any(h) if (m - 1) % 2 == 0 else all(h)', label: 'any / all' },
    { id: 'zero', code: 'if m == 0: return 0', label: 'ходы кончились' }
  ],
  correctOrder: ['win', 'zero', 'moves', 'ret'],
  previewResult: 'f(12, 2) == True  ·  f(6, 3) == True  ·  f(10, 4) == True'
};

// L2 Step 4: Match filters for №19, №20, №21 (outputs 12, [6, 11], [10])
const l19L2S4Filters = [
  { id: 'f19', code: 'f(s, 2)', label: 'Ваня 1-м ходом (любая игра)' },
  { id: 'f20', code: 'not f(s, 1) and f(s, 3)', label: 'Петя 2-м, но не 1-м' },
  { id: 'f21', code: 'not f(s, 2) and f(s, 4)', label: 'Ваня 1-м или 2-м, но не гарант. 1-м' }
];

// L2 Step 5: 1 heap -> 2 heaps quiz
const l19L2S5Quiz = [
  {
    id: 'ok',
    code: 'h = [f(a + 1, b, m - 1), f(a, b + 1, m - 1),\n     f(a * 2, b, m - 1), f(a, b * 2, m - 1)]',
    ok: true,
    fb: 'Верно: 2 операции × 2 кучи дают ровно 4 ветки в списке h.'
  },
  {
    id: 'two',
    code: 'h = [f(a + 1, b + 1, m - 1), f(a * 2, b * 2, m - 1)]',
    ok: false,
    fb: 'Ошибка: по правилам ЕГЭ за 1 ход можно изменить только ОДНУ кучу, а не обе сразу.'
  },
  {
    id: 'nom',
    code: 'h = [f(a + 1, b, m), f(a, b + 1, m),\n     f(a * 2, b, m), f(a, b * 2, m)]',
    ok: false,
    fb: 'Бесконечная рекурсия: ты забыл уменьшить счётчик ходов m - 1 при вызове.'
  }
];

// L2 Step 6: Silent Bug in 2-heap solve_19.py (NO SPOILER COMMENTS!)
const l19L2S6BugLines = [
  { n: 1, code: 'from functools import lru_cache' },
  { n: 2, code: '@lru_cache(None)' },
  { n: 3, code: 'def f(a, b, m):' },
  { n: 4, code: '    if m == 0: return 0', isBug: true },
  { n: 5, code: '    if a + b >= 77: return m % 2 == 0', insertAfterFixed: '    if m == 0: return 0' },
  { n: 6, code: '    h = [f(a + 1, b, m - 1), f(a, b + 1, m - 1),' },
  { n: 7, code: '         f(a * 2, b, m - 1), f(a, b * 2, m - 1)]' },
  { n: 8, code: '    return any(h) if (m - 1) % 2 == 0 else all(h)' },
  { n: 9, code: "print('20:', [s for s in range(1, 67) if not f(10, s, 1) and f(10, s, 3)])" }
];

// L2 Step 7: Battle Split IDE — Classic 2-heap FIPI task (10, S; +1, *2; >= 77)
// Verified exact answers: №19 (bad move) = 17, №20 = 28 32, №21 = 27
const l19IdeScaffolds = {
  frame: `from functools import lru_cache

@lru_cache(None)
def f(a, b, m):
    # 1. Проверь окончание игры (a + b >= 77) и m == 0
    if a + b >= 77: return m % 2 == 0
    if m == 0: return 0

    # 2. Запиши 4 хода (+1 и *2 в первую или вторую кучу)
    h = []

    # 3. Для №20–21 используй else all(h); для №19 (неудачный ход) поменяй all на any
    return any(h) if (m - 1) % 2 == 0 else all(h)

print('19:', [s for s in range(1, 67) if f(10, s, 2)])
print('20:', [s for s in range(1, 67) if not f(10, s, 1) and f(10, s, 3)])
print('21:', [s for s in range(1, 67) if not f(10, s, 2) and f(10, s, 4)])
`,
  guided: `from functools import lru_cache

@lru_cache(None)
def f(a, b, m):
    if a + b >= 77: return m % 2 == 0
    if m == 0: return 0
    # TODO: допиши оставшиеся 2 хода (умножение на 2)
    h = [
        f(a + 1, b, m - 1),
        f(a, b + 1, m - 1),
    ]
    # Подсказка: сначала запусти с else any(h) для №19, затем верни else all(h) для №20 и №21
    return any(h) if (m - 1) % 2 == 0 else all(h)

print('19:', [s for s in range(1, 67) if f(10, s, 2)])
print('20:', [s for s in range(1, 67) if not f(10, s, 1) and f(10, s, 3)])
print('21:', [s for s in range(1, 67) if not f(10, s, 2) and f(10, s, 4)])
`,
  blank: `# Чистый лист: напиши f(a, b, m) для куч (10, S), ходов +1 / *2 и порога >= 77
`
};

const l19IdeSolution = `from functools import lru_cache

@lru_cache(None)
def f(a, b, m):
    if a + b >= 77: return m % 2 == 0
    if m == 0: return 0
    h = [
        f(a + 1, b, m - 1),
        f(a, b + 1, m - 1),
        f(a * 2, b, m - 1),
        f(a, b * 2, m - 1),
    ]
    return any(h) if (m - 1) % 2 == 0 else all(h)

# Подсказка: для №19 (неудачный ход) временно замени else all(h) на else any(h)
print('19 (all):', [s for s in range(1, 67) if f(10, s, 2)])
print('20:', [s for s in range(1, 67) if not f(10, s, 1) and f(10, s, 3)])
print('21:', [s for s in range(1, 67) if not f(10, s, 2) and f(10, s, 4)])`;

// L2 Step 8: Interactive Condition -> Code Map
const l19Step8Reference = l19IdeSolution;

const l19Step8Map = [
  {
    id: 'm1',
    num: '01',
    phrase: '«Две кучи, много повторов позиций»',
    codeHint: '@lru_cache(None) + def f(a, b, m)',
    lines: [1, 3, 4]
  },
  {
    id: 'm2',
    num: '02',
    phrase: '«Победа при сумме ≥ 77 (проверяем до m == 0)»',
    codeHint: 'if a + b >= 77: return m % 2 == 0',
    lines: [5, 6]
  },
  {
    id: 'm3',
    num: '03',
    phrase: '«Ходы +1 или ×2 в любую кучу, any / all»',
    codeHint: '4 ветки в h + any / all по чётности (m - 1)',
    lines: [7, 8, 9, 10, 11, 12, 13]
  },
  {
    id: 'm4',
    num: '04',
    phrase: '«Не 1-м ходом (№20) и не гарант. 1-м (№21)»',
    codeHint: 'not f(..., 1) and f(..., 3) / not f(..., 2) and f(..., 4)',
    lines: [16, 17, 18]
  }
];
