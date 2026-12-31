'use strict';

// ---------------------------------------------------------------------
// 11. TAB 4: CHEATSHEETS & DIFF-LABORATORY (5 CORE EGE-2027 TOPICS)
// ---------------------------------------------------------------------
const CHEATSHEETS = [
  {
    id: 'cs1',
    topic: 't12',
    lesson: 'Модуль 01',
    shortNum: '№12',
    navTitle: 'Машина Тьюринга',
    ege: 'Задание №12',
    pts: 1,
    ptsLabel: '+1 первичный балл',
    ptsTone: 'is-emerald',
    modSelect: 'Модуль 1 (№12 Машина Тьюринга)',
    fileName: 'template_12.py',
    practiceFilter: '№12',
    practiceTaskId: 'task12',
    locked: false,
    title: 'Машина Тьюринга на ленте',
    subtitle: 'Чтение таблицы правил, старт на пустой ячейке λ, порядок «запись → сдвиг» и команда S.',
    flowSteps: [
      {
        num: '01',
        tone: 'init',
        title: 'Собери ленту с пустыми краями',
        vars: ["tape = ['λ', *s, 'λ']", 'pos = len(tape) - 1'],
        desc: 'Головка стартует на правой пустой ячейке λ, а не на последней цифре числа.'
      },
      {
        num: '02',
        tone: 'lookup',
        title: 'Найди правило по паре (режим, символ)',
        vars: ['rules[(state, tape[pos])]', 'sym, move, nxt'],
        desc: 'Считывай текущую ячейку и доставай тройку: что записать, куда сдвинуться и новый режим.'
      },
      {
        num: '03',
        tone: 'mutate',
        title: 'Сначала запись, потом сдвиг',
        vars: ['tape[pos] = sym', 'pos += -1 / +1 / 0'],
        desc: 'Даже при команде остановки S символ сначала записывается в текущую ячейку.'
      },
      {
        num: '04',
        tone: 'stop',
        title: 'Остановка и подсчёт ответа',
        vars: ["state == 'STOP'", "tape.count('1')"],
        desc: 'Выйди из цикла при конечном состоянии и посчитай сумму цифр или нужный символ.'
      }
    ],
    traps: [
      {
        tag: 'Сдвиг раньше записи',
        desc: 'Если изменить pos до записи sym, символ уедет в соседнюю ячейку и испортит всё число.',
        bad: "pos += -1 if move == 'L' else 1\ntape[pos] = sym",
        good: "tape[pos] = sym\npos += -1 if move == 'L' else (1 if move == 'R' else 0)"
      },
      {
        tag: 'Старт на цифре вместо λ',
        desc: 'В Демо-2027 головка изначально стоит на пустой ячейке λ справа от числа.',
        bad: "tape = list('2027')\npos = len(tape) - 1",
        good: "tape = ['λ', *'2027', 'λ']\npos = len(tape) - 1"
      },
      {
        tag: 'Пропуск записи при команде S',
        desc: 'Команда остановки S сначала перезаписывает текущую ячейку и только затем завершает работу.',
        bad: "if move == 'S':\n    break",
        good: "tape[pos] = sym\nif move == 'S':\n    break"
      }
    ],
    diff: {
      grobTitle: 'Выход головки за пределы исходной ленты и поиск входной строки',
      whatChanged: 'В усложнённом прототипе головка дописывает новые символы за левой границей ленты и перебирает длину неизвестной входной строки (например, n единиц подряд), чтобы получить ровно K нулей.',
      lines: [
        { type: 'ctx', text: "tape = ['λ', *'2027', 'λ']" },
        { type: 'del', text: "pos, state = len(tape) - 1, 'q0'" },
        { type: 'del', text: "# Упадёт с IndexError, если головка шагнёт левее индекса 0" },
        { type: 'add', text: "tape = ['λ'] * 5 + list(s) + ['λ'] * 5  # Запас пустых ячеек" },
        { type: 'add', text: "pos, state = 5 + len(s), 'q0'          # Точный старт на правой λ" },
        { type: 'ctx', text: "while state != 'STOP':" },
        { type: 'ctx', text: "    sym, move, state = rules[(state, tape[pos])]" },
        { type: 'add', text: "    if pos == 0: tape.insert(0, 'λ'); pos = 1  # Динамическое расширение" },
        { type: 'ctx', text: "    tape[pos] = sym" }
      ],
      answerTrap: 'При подсчёте длины или суммы цифр в конце обязательно отфильтруй все служебные символы λ, иначе запасные пустые ячейки исказят ответ.'
    },
    variants: [
      {
        key: 'default',
        label: 'Стандарт',
        baseCode: `# 1. Лента с пустыми ячейками λ по краям и старт справа
tape = ['λ', *'2027', 'λ']
pos, state = len(tape) - 1, 'q0'

# 2. Таблица правил: (режим, символ) -> (запись, сдвиг, новый режим)
rules = {
    ('q0', 'λ'): ('λ', 'L', 'q1'),
    ('q1', '7'): ('8', 'L', 'q1'),
    ('q1', '2'): ('3', 'L', 'q1'),
    ('q1', '0'): ('1', 'L', 'q1'),
    ('q1', 'λ'): ('1', 'S', 'STOP'),
}

# 3. Основной цикл: строго запись -> сдвиг -> смена режима
while state != 'STOP':
    sym, move, nxt = rules[(state, tape[pos])]
    tape[pos] = sym
    pos += -1 if move == 'L' else (1 if move == 'R' else 0)
    state = nxt

# 4. Итоговый подсчёт без служебных λ
digits = [c for c in tape if c != 'λ']
print(digits.count('1'))`,
        grobCode: `# 1. Запас пустых ячеек λ для защиты от выхода за границы ленты
s = '2027'
tape = ['λ'] * 5 + list(s) + ['λ'] * 5
pos, state = 5 + len(s), 'q0'

# 2. Таблица правил: (режим, символ) -> (запись, сдвиг, новый режим)
rules = {
    ('q0', 'λ'): ('λ', 'L', 'q1'),
    ('q1', '7'): ('8', 'L', 'q1'),
    ('q1', '2'): ('3', 'L', 'q1'),
    ('q1', '0'): ('1', 'L', 'q1'),
    ('q1', 'λ'): ('1', 'S', 'STOP'),
}

# 3. Цикл с динамическим расширением ленты при выходе влево
while state != 'STOP':
    sym, move, nxt = rules[(state, tape[pos])]
    tape[pos] = sym
    pos += -1 if move == 'L' else (1 if move == 'R' else 0)
    if pos == 0:
        tape.insert(0, 'λ')
        pos = 1
    state = nxt

# 4. Итоговый подсчёт строго без служебных λ
digits = [c for c in tape if c != 'λ']
print(digits.count('1'))`,
        patchLines: [3, 4, 20, 21, 22],
        stepLinesBase: [[2, 3], [6, 7, 8, 9, 10, 11, 12, 16], [17, 18, 19], [15, 22, 23]],
        stepLinesGrob: [[2, 3, 4], [7, 8, 9, 10, 11, 12, 13, 17], [18, 19, 20, 21, 22, 23], [16, 26, 27]],
        adaptBase: [
          { lines: [2], label: 'Исходное слово на ленте', hint: "Подставь число или строку из условия вместо '2027'." },
          { lines: [6, 7, 8, 9, 10, 11], label: 'Таблица переходов rules', hint: 'Перенеси все пары (q, s) → (запись, L/R/S, next) из таблицы задания.' },
          { lines: [23], label: 'Что вывести в ответ', hint: "Замени count('1') на sum(map(int, digits)) или ''.join(digits)." }
        ],
        adaptGrob: [
          { lines: [2], label: 'Перебор входной строки s', hint: 'Оберни решение в цикл for n in range(1, 200), если нужно найти минимальное n.' },
          { lines: [7, 8, 9, 10, 11], label: 'Таблица переходов rules', hint: 'Сверь переходы на пустом символе λ и состояние остановки STOP.' },
          { lines: [20, 21, 22], label: 'Защита левой границы', hint: 'Если головка уходит вправо, добавь аналогичное расширение для len(tape) - 1.' }
        ]
      }
    ]
  },

  {
    id: 'cs2',
    topic: 't19',
    lesson: 'Модуль 02',
    shortNum: '№19–21',
    navTitle: 'Теория игр',
    ege: 'Задания №19–21',
    pts: 3,
    ptsLabel: '+3 первичных балла',
    ptsTone: 'is-violet-strong',
    modSelect: 'Модуль 2 (№19–21 Теория игр)',
    fileName: 'template_19_21.py',
    practiceFilter: '№19–21',
    practiceTaskId: 'task19',
    locked: true,
    title: 'Теория игр: 1 и 2 кучи',
    subtitle: 'Рекурсивная функция f(s, m), кванторы any/all, чётность ходов и кэш @lru_cache.',
    flowSteps: [
      {
        num: '01',
        tone: 'init',
        title: 'Сначала проверь условие победы',
        vars: ['a + b >= WIN', 'return m % 2 == 0'],
        desc: 'Если кучи достигли цели, выиграл предыдущий игрок (чётный остаток ходов m).'
      },
      {
        num: '02',
        tone: 'lookup',
        title: 'Отсеки исчерпание глубины',
        vars: ['if m == 0: return 0'],
        desc: 'Проверяй строго после условия победы, иначе потеряешь выигрыш на последнем ходе.'
      },
      {
        num: '03',
        tone: 'mutate',
        title: 'Сгенерируй все ходы из позиции',
        vars: ['h = [f(..., m - 1)]', '@lru_cache(None)'],
        desc: 'Кэш обязателен для 2 куч — без него дерево из 4 веток зависнет.'
      },
      {
        num: '04',
        tone: 'stop',
        title: 'Выбери квантор по чётности m',
        vars: ['any(h) if m % 2', 'else all(h)'],
        desc: 'Победителю нужен 1 выигрышный ход (any); сопернику — чтобы проигрывали все (all).'
      }
    ],
    traps: [
      {
        tag: 'all() вместо any() в №19',
        desc: 'При формулировке «после неудачного хода Пети» на обоих уровнях используется any().',
        bad: 'return any(h) if m % 2 != 0 else all(h)  # в №19 при неудачном ходе',
        good: 'return any(h)  # если Петя сделал неудачный ход в №19'
      },
      {
        tag: 'Проверка m == 0 раньше победы',
        desc: 'Если сначала вернуть 0 при m == 0, победа ровно на m-м ходе обнулится.',
        bad: 'if m == 0: return 0\nif a + b >= 133: return m % 2 == 0',
        good: 'if a + b >= 133: return m % 2 == 0\nif m == 0: return 0'
      },
      {
        tag: 'Забыли исключить раннюю победу',
        desc: 'В №20 и №21 игрок не должен гарантированно выигрывать раньше требуемого хода.',
        bad: '[s for s in range(1, 116) if f(17, s, 4)]',
        good: '[s for s in range(1, 116) if not f(17, s, 2) and f(17, s, 4)]'
      }
    ],
    diff: {
      grobTitle: 'Игра на убывание с запретом повторения предыдущего хода',
      whatChanged: 'Камни не добавляются, а убираются (деление нацело s // 2) и добавляется ограничение: нельзя повторять ход, сделанный соперником, или вводится верхняя граница перелёта.',
      lines: [
        { type: 'ctx', text: "@lru_cache(None)" },
        { type: 'del', text: "def f(s, m):" },
        { type: 'del', text: "    if s >= 68: return m % 2 == 0" },
        { type: 'del', text: "    h = [f(s + 1, m - 1), f(s * 2, m - 1)]" },
        { type: 'add', text: "def f(s, m, prev=0):  # Запоминаем код прошлого хода" },
        { type: 'add', text: "    if s <= 19: return m % 2 == 0  # Победа при убывании" },
        { type: 'ctx', text: "    if m == 0: return 0" },
        { type: 'add', text: "    h = []" },
        { type: 'add', text: "    if prev != 1: h.append(f(s - 2, m - 1, 1))" },
        { type: 'add', text: "    if prev != 2: h.append(f(s // 2, m - 1, 2))" },
        { type: 'ctx', text: "    return any(h) if m % 2 != 0 else all(h)" }
      ],
      answerTrap: 'В игре на убывание проверяй направление range (например, s от 20 до 200) и не используй обычное деление s / 2 вместо целочисленного s // 2.'
    },
    variants: [
      {
        key: 'one',
        label: '1 куча',
        baseCode: `from functools import lru_cache

@lru_cache(None)
def f(s, m):
    # 1. Сначала проверяем условие окончания игры
    if s >= 68:
        return m % 2 == 0
    # 2. Если ходы закончились, а победы нет
    if m == 0:
        return 0
    # 3. Все возможные ходы из текущей кучи
    h = [f(s + 1, m - 1), f(s + 4, m - 1), f(s * 2, m - 1)]
    # 4. Чередование кванторов по чётности m
    return any(h) if m % 2 != 0 else all(h)

print('19:', [s for s in range(1, 68) if f(s, 2)])
print('20:', [s for s in range(1, 68) if not f(s, 1) and f(s, 3)])
print('21:', [s for s in range(1, 68) if not f(s, 2) and f(s, 4)])`,
        grobCode: `from functools import lru_cache

@lru_cache(None)
def f(s, m, prev=0):
    # 1. Победа на убывание: камней стало <= 19
    if s <= 19:
        return m % 2 == 0
    # 2. Ходы закончились
    if m == 0:
        return 0
    # 3. Запрет повторения предыдущего хода + целочисленное //
    h = []
    if prev != 1: h.append(f(s - 2, m - 1, 1))
    if prev != 2: h.append(f(s - 5, m - 1, 2))
    if prev != 3: h.append(f(s // 2, m - 1, 3))
    return any(h) if m % 2 != 0 else all(h)

print('19:', min(s for s in range(20, 200) if f(s, 2)))
print('20:', [s for s in range(20, 200) if not f(s, 1) and f(s, 3)][:2])
print('21:', min(s for s in range(20, 200) if not f(s, 2) and f(s, 4)))`,
        patchLines: [4, 6, 12, 13, 14, 15],
        stepLinesBase: [[6, 7], [9, 10], [3, 12], [14, 16, 17, 18]],
        stepLinesGrob: [[6, 7], [9, 10], [3, 12, 13, 14, 15], [16, 18, 19, 20]],
        adaptBase: [
          { lines: [6], label: 'Порог победы (68)', hint: 'Замени >= 68 на количество камней для победы из условия.' },
          { lines: [12], label: 'Список разрешённых ходов h', hint: 'Укажи операции над кучей (+1, +4, *2 и т.д.).' },
          { lines: [14], label: 'Квантор для №19 (неудачный ход)', hint: 'Если в №19 Петя делает неудачный ход, временно замени else all(h) на else any(h).' }
        ],
        adaptGrob: [
          { lines: [6], label: 'Порог убывания (<= 19)', hint: 'Проверь строгость знака (< или <=) по тексту условия.' },
          { lines: [13, 14, 15], label: 'Правило запрета хода prev', hint: 'Оставь только те ограничения, которые указаны в задаче.' },
          { lines: [18, 19, 20], label: 'Диапазон перебора S', hint: 'Начинай перебор строго с первого нетерминального значения (здесь 20).' }
        ]
      },
      {
        key: 'two',
        label: '2 кучи',
        baseCode: `from functools import lru_cache

@lru_cache(None)
def f(a, b, m):
    # 1. Сначала проверяем сумму двух куч
    if a + b >= 133:
        return m % 2 == 0
    # 2. Глубина исчерпана
    if m == 0:
        return 0
    # 3. Ходы к первой или ко второй куче
    h = [
        f(a + 4, b, m - 1), f(a, b + 4, m - 1),
        f(a * 2, b, m - 1), f(a, b * 2, m - 1),
    ]
    # 4. Чередование ходов (для №19 при неудачном ходе: else any(h))
    return any(h) if m % 2 != 0 else all(h)

print('19:', min(s for s in range(1, 116) if f(17, s, 2)))
print('20:', [s for s in range(1, 116) if not f(17, s, 1) and f(17, s, 3)])
print('21:', min(s for s in range(1, 116) if not f(17, s, 2) and f(17, s, 4)))`,
        grobCode: `from functools import lru_cache

@lru_cache(None)
def f(a, b, m):
    # 1. Победа при сумме <= 20 (игра на убывание в двух кучах)
    if a + b <= 20:
        return m % 2 == 0
    if m == 0:
        return 0
    # 2. Целочисленное деление и защита от отрицательных куч
    h = []
    if a > 0: h.append(f(a - 1, b, m - 1))
    if b > 0: h.append(f(a, b - 1, m - 1))
    h.extend([f(a // 2, b, m - 1), f(a, b // 2, m - 1)])
    return any(h) if m % 2 != 0 else all(h)

print('19:', max(s for s in range(11, 200) if f(10, s, 2)))
print('20:', [s for s in range(11, 200) if not f(10, s, 1) and f(10, s, 3)][:2])
print('21:', min(s for s in range(11, 200) if not f(10, s, 2) and f(10, s, 4)))`,
        patchLines: [6, 11, 12, 13, 14],
        stepLinesBase: [[6, 7], [9, 10], [3, 12, 13, 14, 15], [17, 19, 20, 21]],
        stepLinesGrob: [[6, 7], [8, 9], [3, 11, 12, 13, 14], [15, 17, 18, 19]],
        adaptBase: [
          { lines: [6], label: 'Сумма победы (a + b >= 133)', hint: 'Подставь целевую сумму камней в двух кучах из условия.' },
          { lines: [13, 14], label: 'Ходы для обеих куч', hint: 'Проверь, все ли 4 варианта ходов (+k и *m к обеим кучам) записаны.' },
          { lines: [19, 20, 21], label: 'Стартовая первая куча (17) и верх S', hint: 'Верхняя граница range = WIN - first_pile (здесь 133 - 17 = 116).' }
        ],
        adaptGrob: [
          { lines: [6], label: 'Граница убывания (a + b <= 20)', hint: 'Уточни целевую сумму для завершения игры.' },
          { lines: [12, 13, 14], label: 'Защита куч от нуля', hint: 'Не позволяй убирать камни из уже пустой кучи.' },
          { lines: [17, 18, 19], label: 'min или max в вопросе', hint: 'В играх на убывание №19 часто просит максимальное S, а не минимальное.' }
        ]
      }
    ]
  },

  {
    id: 'cs3',
    topic: 't24',
    lesson: 'Модуль 03',
    shortNum: '№24',
    navTitle: 'Строки и выражения',
    ege: 'Задание №24',
    pts: 1,
    ptsLabel: '+1 первичный балл',
    ptsTone: 'is-emerald',
    modSelect: 'Модуль 3 (№24 Обработка строк)',
    fileName: 'template_24.py',
    practiceFilter: '№24',
    practiceTaskId: 'task24',
    locked: true,
    title: 'Строки и арифметические выражения',
    subtitle: 'Линейный проход O(N), два указателя, запрет ведущих нулей и конструкций -0 / *0.',
    flowSteps: [
      {
        num: '01',
        tone: 'init',
        title: 'Считай файл с очисткой хвоста',
        vars: ["open('24.txt').read().strip()"],
        desc: 'Без .strip() невидимый символ переноса \\n увеличит ответ на +1.'
      },
      {
        num: '02',
        tone: 'lookup',
        title: 'Проверь ведущий ноль и знак перед 0',
        vars: ["cur == '0'", "endswith(('-0', '*0'))"],
        desc: 'Если пришла цифра, а текущий хвост — запрещённый ноль, начинай цепочку заново.'
      },
      {
        num: '03',
        tone: 'mutate',
        title: 'Сбрасывай на двух знаках подряд',
        vars: ["cur[-1] in '06789'"],
        desc: 'Знак допустим только после цифры; иначе сбрасывай cur в пустую строку.'
      },
      {
        num: '04',
        tone: 'stop',
        title: 'Обновляй максимум только на цифре',
        vars: ['ans = max(ans, len(cur))'],
        desc: 'Никогда не фиксируй длину сразу после знака операции — висячий знак невалиден.'
      }
    ],
    traps: [
      {
        tag: 'Знак перед нулём (-0 и *0)',
        desc: 'Число 0 не может иметь знака: подстрока 67-08 разрывает выражение.',
        bad: "if cur == '0':\n    cur = ch",
        good: "if cur == '0' or cur.endswith(('-0', '*0')):\n    cur = ch"
      },
      {
        tag: 'Учёт висячего знака на конце',
        desc: 'Выражение 67*8- не является корректным — обновляй максимум строго в ветке цифры.',
        bad: "cur += ch\nans = max(ans, len(cur))  # внутри ветки знаков",
        good: "if ch in '06789':\n    cur += ch\n    ans = max(ans, len(cur))"
      },
      {
        tag: 'Потеря стыков при .split()',
        desc: "Обычный s.split('FSRQ') вырезает все 4 буквы, теряя до +6 символов на краях.",
        bad: "ans = max(len(p) for p in s.split('FSRQ'))",
        good: "if s[r - 3:r + 1] == 'FSRQ': l = r - 2"
      }
    ],
    diff: {
      grobTitle: 'Подстрока с точным количеством запрещённых подстрок (два указателя)',
      whatChanged: 'Вместо простого разбиения по разделителю требуется найти максимальную длину подстроки, содержащей ровно K вхождений шаблона (например, FSRQ) с сохранением краёв.',
      lines: [
        { type: 'ctx', text: "s = open('24_fsrq.txt').read().strip()" },
        { type: 'del', text: "# Наивный split вырезает разделитель и теряет стыки:" },
        { type: 'del', text: "ans = max(len(part) for part in s.split('FSRQ'))" },
        { type: 'add', text: "# Два указателя O(N) с сохранением краёв FSR и SRQ:" },
        { type: 'add', text: "l = cnt = ans = 0" },
        { type: 'add', text: "for r in range(len(s)):" },
        { type: 'add', text: "    if r >= 3 and s[r - 3:r + 1] == 'FSRQ': cnt += 1" },
        { type: 'add', text: "    while cnt > 80:" },
        { type: 'add', text: "        if s[l:l + 4] == 'FSRQ': cnt -= 1" },
        { type: 'add', text: "        l += 1" },
        { type: 'ctx', text: "    if cnt == 80: ans = max(ans, r - l + 1)" }
      ],
      answerTrap: 'При подсчёте с K вхождениями проверяй cnt == K перед обновлением ans — иначе захватишь короткую подстроку с меньшим числом вхождений.'
    },
    variants: [
      {
        key: 'default',
        label: 'Стандарт',
        baseCode: `# 1. Читаем файл с обязательным .strip()
s = open('24_demo.txt').read().strip()
ans, cur = 0, ''

# 2. Линейный проход O(N) по каждому символу строки
for ch in s:
    if ch in '06789':
        # Запрещаем ведущий ноль и конструкции -0, *0
        if cur == '0' or cur.endswith(('-0', '*0')):
            cur = ch
        else:
            cur += ch
            # Обновляем максимум только на цифре
            ans = max(ans, len(cur))
    elif ch in '-*':
        # Знак допустим только после цифры
        cur = cur + ch if (cur and cur[-1] in '06789') else ''
    else:
        cur = ''

print(ans)`,
        grobCode: `# 1. Читаем файл целиком без переноса \\n
s = open('24_fsrq.txt').read().strip()
target, k = 'FSRQ', 80

# 2. Два указателя O(N) с точным окном на k вхождений
l = cnt = ans = 0
for r in range(len(s)):
    if r >= len(target) - 1 and s[r - len(target) + 1:r + 1] == target:
        cnt += 1
    while cnt > k:
        if s[l:l + len(target)] == target:
            cnt -= 1
        l += 1
    if cnt == k:
        ans = max(ans, r - l + 1)

print(ans)`,
        patchLines: [3, 6, 8, 9, 10, 11, 12, 13, 14, 15],
        stepLinesBase: [[2, 3], [7, 9, 10], [15, 17, 18, 19], [12, 14, 21]],
        stepLinesGrob: [[2, 3], [8, 9], [10, 11, 12, 13], [14, 15, 17]],
        adaptBase: [
          { lines: [2], label: 'Имя входного файла', hint: "Укажи имя .txt файла из задания вместо '24_demo.txt'." },
          { lines: [7, 15], label: 'Алфавит цифр и знаков', hint: "Обнови допустимые цифры ('06789') и операторы ('-*' или '+*')." },
          { lines: [9], label: 'Условие запрета на ноль', hint: 'Проверь, запрещён ли в условии отдельно стоящий 0 или только -0/*0.' }
        ],
        adaptGrob: [
          { lines: [3], label: 'Искомая подстрока и порог k', hint: "Замени 'FSRQ' и 80 на шаблон и количество вхождений из условия." },
          { lines: [10], label: 'Ограничение окна (cnt > k)', hint: 'Если нужно «не более k» вхождений, убери проверку if cnt == k на стр. 14.' },
          { lines: [14, 15], label: 'Фиксация максимума', hint: 'Для минимальной длины замени max на min и сужай окно, пока cnt == k.' }
        ]
      }
    ]
  },

  {
    id: 'cs4',
    topic: 't26',
    lesson: 'Модуль 04',
    shortNum: '№26',
    navTitle: 'Буфер и заявки',
    ege: 'Задание №26',
    pts: 2,
    ptsLabel: '+2 первичных балла',
    ptsTone: 'is-violet',
    modSelect: 'Модуль 4 (№26 Буфер и очереди)',
    fileName: 'template_26.py',
    practiceFilter: '№26',
    practiceTaskId: 'task26',
    locked: true,
    title: 'Буфер сервера и распределение заявок',
    subtitle: 'Хронологическая сортировка int, моделирование буфера/ячеек и оптимизация хвоста.',
    flowSteps: [
      {
        num: '01',
        tone: 'init',
        title: 'Отдели заголовок N, K и переведи в int',
        vars: ['n, k = map(int, ...)', 'logs.sort()'],
        desc: 'Сортируй кортежи целых чисел — сортировка строк сломает порядок ("100" < "20").'
      },
      {
        num: '02',
        tone: 'lookup',
        title: 'Соблюдай нестрогую границу времени',
        vars: ['limit = 43199', 't <= limit'],
        desc: 'Формулировка «не позднее 11:59:59» всегда включает саму граничную секунду.'
      },
      {
        num: '03',
        tone: 'mutate',
        title: 'Моделируй буфер или массив ячеек',
        vars: ['buf + sz <= k', 'cells[i] < start'],
        desc: 'Сверяй условие переполнения буфера и момент освобождения слота.'
      },
      {
        num: '04',
        tone: 'stop',
        title: 'Закрой хвост и проверь второй ответ',
        vars: ['if buf > 0:', 'print(ansA, ansB)'],
        desc: 'Зафиксируй непустой буфер после цикла и проверь порядок двух чисел в ответе.'
      }
    ],
    traps: [
      {
        tag: 'Строгий знак < на границе времени',
        desc: '«Не позднее 11:59:59» — это <= 43199 секунд. Строгое < теряет граничные записи.',
        bad: 'if t < 43199:\n    valid.append((sz, cid))',
        good: 'if t <= 43199:\n    valid.append((sz, cid))'
      },
      {
        tag: 'Забытый хвост буфера после цикла',
        desc: 'Последняя накопленная резервная копия остаётся в памяти после завершения for.',
        bad: 'for t, cid, sz in logs:\n    ...\n# выход без сохранения buf',
        good: 'if buf > 0:\n    backups.append((buf, last_cid))'
      },
      {
        tag: 'Сортировка по старту в расписании',
        desc: 'Для максимума непересекающихся заявок сортировать нужно по времени окончания.',
        bad: 'events.sort(key=lambda x: x[0])',
        good: 'events.sort(key=lambda x: x[1])'
      }
    ],
    diff: {
      grobTitle: 'Второй вопрос задачи: замена последнего слота на более поздний',
      whatChanged: 'После жадного отбора максимума заявок (сортировка по концу) требуется найти максимально возможное время начала последнего мероприятия — его можно заменить на другое, начинающееся позже, если оно не пересекается с предпоследним.',
      lines: [
        { type: 'ctx', text: "events.sort(key=lambda x: x[1])  # Жадный отбор по концу" },
        { type: 'ctx', text: "picked = [events[0]]" },
        { type: 'ctx', text: "for st, en in events[1:]:" },
        { type: 'ctx', text: "    if st >= picked[-1][1]: picked.append((st, en))" },
        { type: 'del', text: "# Ошибка: берём старт последнего выбранного как есть" },
        { type: 'del', text: "print(len(picked), picked[-1][0])" },
        { type: 'add', text: "# Патч: ищем самый поздний старт после ПРЕДПОСЛЕДНЕГО события" },
        { type: 'add', text: "prev_end = picked[-2][1]" },
        { type: 'add', text: "best_last = max(st for st, en in events if st >= prev_end)" },
        { type: 'add', text: "print(len(picked), best_last)" }
      ],
      answerTrap: 'Второй вопрос №26 почти никогда не равен просто последнему элементу жадного списка — всегда проверяй, можно ли заменить хвост после picked[-2].'
    },
    variants: [
      {
        key: 'default',
        label: 'Стандарт',
        baseCode: `# 1. Читаем заголовок N, K и переводим события в int
with open('26_demo.txt') as f:
    n, k = map(int, f.readline().split())
    logs = [tuple(map(int, line.split())) for line in f]

# 2. Хронологическая сортировка и граница 11:59:59 включительно
logs.sort(key=lambda x: x[0])
limit = 11 * 3600 + 59 * 60 + 59

# 3. Моделирование буфера с фиксацией копий
buf, last_cid, backups = 0, 0, []
for t, cid, sz in logs:
    if t > limit:
        break
    if buf + sz > k:
        backups.append((buf, last_cid))
        buf = 0
    buf += sz
    last_cid = cid

# 4. Обязательно фиксируем хвост буфера после цикла
if buf > 0:
    backups.append((buf, last_cid))

backups.sort(reverse=True)
print(backups[0][1], backups[0][0] + backups[1][0])`,
        grobCode: `# 1. Читаем интервалы (начало, конец) и сортируем по концу
with open('26_hall.txt') as f:
    n = int(f.readline())
    events = [tuple(map(int, line.split())) for line in f]

events.sort(key=lambda x: x[1])

# 2. Жадный отбор максимума непересекающихся событий
picked = [events[0]]
for st, en in events[1:]:
    if st >= picked[-1][1]:
        picked.append((st, en))

# 3. Патч: замена последнего события для максимизации времени старта
prev_end = picked[-2][1]
best_last = max(st for st, en in events if st >= prev_end)

print(len(picked), best_last)`,
        patchLines: [6, 15, 16, 18],
        stepLinesBase: [[2, 3, 4, 7], [8, 13, 14], [11, 15, 16, 17, 18, 19], [22, 23, 25, 26]],
        stepLinesGrob: [[2, 3, 4, 6], [9, 10, 11, 12], [15, 16], [18]],
        adaptBase: [
          { lines: [2, 3], label: 'Файл и формат первой строки', hint: 'Проверь порядок параметров в заголовке файла (N, K или K, N).' },
          { lines: [8, 13], label: 'Граница времени (11:59:59)', hint: 'Переведи граничное время в секунды или минуты по условию задачи.' },
          { lines: [26], label: 'Порядок двух чисел в ответе', hint: 'Сверь, что записать в Ответ A и Ответ B (ID и сумму или количество и максимум).' }
        ],
        adaptGrob: [
          { lines: [6], label: 'Ключ жадной сортировки', hint: 'Сортировка по x[1] (времени окончания) максимизирует число заявок.' },
          { lines: [11], label: 'Условие стыка (st >= end)', hint: 'Если нужен перерыв p минут между заявками, пиши st >= picked[-1][1] + p.' },
          { lines: [15, 16], label: 'Замена хвоста после picked[-2]', hint: 'Если требуется пауза p, добавь + p и в условие st >= prev_end + p.' }
        ]
      }
    ]
  },

  {
    id: 'cs5',
    topic: 't27',
    lesson: 'Модуль 05',
    shortNum: '№27',
    navTitle: 'Кластеризация',
    ege: 'Задание №27',
    pts: 2,
    ptsLabel: '+2 первичных балла',
    ptsTone: 'is-violet',
    modSelect: 'Модуль 5 (№27 Кластеризация)',
    fileName: 'template_27.py',
    practiceFilter: '№27',
    practiceTaskId: 'task27',
    locked: true,
    title: 'Кластеризация данных (файлы A и B)',
    subtitle: 'Парсинг координат с запятой, отсеивание аномалий, центроиды и быстрая сетка O(N).',
    flowSteps: [
      {
        num: '01',
        tone: 'init',
        title: 'Замени запятую на точку до float()',
        vars: ["replace(',', '.')", 'map(float, ...)'],
        desc: 'Файлы ФИПИ из таблиц часто содержат дробную часть через запятую.'
      },
      {
        num: '02',
        tone: 'lookup',
        title: 'Раздели точки на кластеры и убери шум',
        vars: ['dist(p, q) <= R', 'len(cl) >= 10'],
        desc: 'Одиночные выбросы-аномалии не образуют кластер и должны быть отброшены.'
      },
      {
        num: '03',
        tone: 'mutate',
        title: 'Найди центроид каждого кластера',
        vars: ['min(cl, key=sum_dist)'],
        desc: 'Центр кластера — реальная точка из файла с минимальной суммой расстояний.'
      },
      {
        num: '04',
        tone: 'stop',
        title: 'Возьми целую часть через int()',
        vars: ['int(px * 10000)', 'int(py * 10000)'],
        desc: 'Условие ФИПИ требует отбрасывание дробной части, а не округление round().'
      }
    ],
    traps: [
      {
        tag: 'round() вместо int() в ответе',
        desc: 'По условию нужна целая часть произведения на 10 000 — round() даёт ошибку на ±1.',
        bad: 'print(round(px * 10000), round(py * 10000))',
        good: 'print(int(px * 10000), int(py * 10000))'
      },
      {
        tag: 'Запятая в координатах файла',
        desc: 'Без замены запятой на точку float() немедленно падает с ValueError.',
        bad: 'pts = [tuple(map(float, l.split())) for l in f]',
        good: "pts = [tuple(map(float, l.replace(',', '.').split())) for l in f]"
      },
      {
        tag: 'Перебор O(N²) на файле B',
        desc: 'На 100 000 точках двойной цикл делает 10¹⁰ операций и зависает на минуту.',
        bad: 'near = [q for q in pts if dist(p, q) <= R]',
        good: '# Хеш-сетка шагом R: проверяем только 9 соседних ячеек'
      }
    ],
    diff: {
      grobTitle: 'Файл B (100 000 точек) + шумовые аномалии + сетка O(N)',
      whatChanged: 'В файле B точки нельзя разделить прямой линией, присутствуют одиночные шумовые выбросы, а наивный DBSCAN O(N²) зависает на 48 секунд. Требуется разбиение по хеш-сетке шагом R.',
      lines: [
        { type: 'ctx', text: "pts = [tuple(map(float, l.replace(',', '.').split())) for l in open('27_B.txt')]" },
        { type: 'del', text: "# Двойной цикл O(N²) на 100 000 точках вешает Python (48 сек):" },
        { type: 'del', text: "for p in pts:" },
        { type: 'del', text: "    near = [q for q in pts if dist(p, q) <= R]" },
        { type: 'add', text: "# Патч: хеш-сетка шагом R (проверяем только 9 соседних квадратов):" },
        { type: 'add', text: "grid = defaultdict(list)" },
        { type: 'add', text: "for x, y in pts: grid[(int(x // R), int(y // R))].append((x, y))" },
        { type: 'add', text: "clusters = [c for c in clusters if len(c) >= 10]  # Фильтр выбросов" },
        { type: 'ctx', text: "print(int(px * 10000), int(py * 10000))" }
      ],
      answerTrap: 'Если в задаче координаты отрицательные, используй abs(int(px * 10000)) только когда прямо указан модуль; иначе int(-1.9 * 10000) усечёт в сторону нуля корректно.'
    },
    variants: [
      {
        key: 'fileA',
        label: 'Файл A',
        baseCode: `from math import dist

# 1. Читаем координаты файла A с заменой запятой на точку
pts = [
    tuple(map(float, line.replace(',', '.').split()))
    for line in open('27_A_demo.txt')
]

# 2. Выделяем кластеры по радиусу R (DBSCAN)
clusters, R = [], 1.0
while pts:
    cl = [pts.pop()]
    for p in cl:
        near = [q for q in pts if dist(p, q) <= R]
        for q in near:
            pts.remove(q)
            cl.append(q)
    if len(cl) >= 10:  # Отсеиваем одиночные выбросы
        clusters.append(cl)

# 3. Ищем центроид каждого кластера и берём целую часть int()
centers = [min(cl, key=lambda p: sum(dist(p, q) for q in cl)) for cl in clusters]
px = sum(c[0] for c in centers) / len(centers)
py = sum(c[1] for c in centers) / len(centers)
print(int(px * 10000), int(py * 10000))`,
        grobCode: `from math import dist

# 1. Читаем координаты с пропуском заголовка и заменой запятой
with open('27_A_demo.txt') as f:
    next(f)  # Пропускаем текстовую шапку X Y
    pts = [tuple(map(float, l.replace(',', '.').split())) for l in f]

# 2. Выделяем кластеры по радиусу R и отсеиваем шум
clusters, R = [], 1.0
while pts:
    cl = [pts.pop()]
    for p in cl:
        near = [q for q in pts if dist(p, q) <= R]
        for q in near:
            pts.remove(q)
            cl.append(q)
    if len(cl) >= 10:
        clusters.append(cl)

# 3. Патч: антицентроид (max суммы расстояний) вместо центроида
centers = [max(cl, key=lambda p: sum(dist(p, q) for q in cl)) for cl in clusters]
px = sum(c[0] for c in centers) / len(centers)
py = sum(c[1] for c in centers) / len(centers)
print(int(px * 10000), int(py * 10000))`,
        patchLines: [5, 17, 21],
        stepLinesBase: [[4, 5, 6, 7], [10, 11, 12, 13, 14, 18, 19], [22], [23, 24, 25]],
        stepLinesGrob: [[4, 5, 6], [9, 10, 11, 12, 13, 17, 18], [21], [22, 23, 24]],
        adaptBase: [
          { lines: [6], label: 'Имя файла A', hint: "Укажи имя файла из условия (например, '27_A.txt')." },
          { lines: [10, 18], label: 'Радиус R и порог шума', hint: 'Подбери радиус R по масштабу координат и минимальный размер кластера.' },
          { lines: [25], label: 'Множитель 10000 и int()', hint: 'Проверь множитель (10 000 или 100 000) и требование целой части.' }
        ],
        adaptGrob: [
          { lines: [5], label: 'Пропуск заголовка файла', hint: 'Убери next(f), если первая строка уже содержит числа.' },
          { lines: [17], label: 'Порог отсева выбросов', hint: 'Сравни число найденных кластеров с условием задачи (2 или 3).' },
          { lines: [21], label: 'min (центроид) vs max (антицентроид)', hint: 'Внимательно прочитай, минимальную или максимальную сумму расстояний ищет задача.' }
        ]
      },
      {
        key: 'fileB',
        label: 'Файл B',
        baseCode: `from collections import defaultdict
from math import dist

# 1. Читаем боевой файл B (100 000 точек)
pts = [
    tuple(map(float, line.replace(',', '.').split()))
    for line in open('27_B_fast.txt')
]

# 2. Раскладываем точки в хеш-сетку шагом R для поиска за O(N)
R = 1.0
grid = defaultdict(list)
for x, y in pts:
    grid[(int(x // R), int(y // R))].append((x, y))

# 3. Обходим только 9 соседних ячеек сетки вокруг каждой точки
visited, clusters = set(), []
for cell in list(grid):
    if cell in visited: continue
    stack, cl = [cell], []
    while stack:
        cx, cy = stack.pop()
        if (cx, cy) in visited: continue
        visited.add((cx, cy))
        cl.extend(grid[(cx, cy)])
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                if (cx + dx, cy + dy) in grid:
                    stack.append((cx + dx, cy + dy))
    if len(cl) >= 10:
        clusters.append(cl)

# 4. Средние координаты центров (× 10 000, целая часть)
centers = [min(cl, key=lambda p: sum(dist(p, q) for q in cl[:400])) for cl in clusters]
px = sum(c[0] for c in centers) / len(centers)
py = sum(c[1] for c in centers) / len(centers)
print(int(px * 10000), int(py * 10000))`,
        grobCode: `from collections import defaultdict
from math import dist

# 1. Боевой файл B (100 000 точек) с отсевом аномалий
pts = [
    tuple(map(float, line.replace(',', '.').split()))
    for line in open('27_B_fast.txt')
]

# 2. Патч O(N): хеш-сетка шагом R вместо двойного цикла O(N²)
R = 1.0
grid = defaultdict(list)
for x, y in pts:
    grid[(int(x // R), int(y // R))].append((x, y))

# 3. Связные компоненты по 9 соседним ячейкам + фильтр выбросов
visited, clusters = set(), []
for cell in list(grid):
    if cell in visited: continue
    stack, cl = [cell], []
    while stack:
        cx, cy = stack.pop()
        if (cx, cy) in visited: continue
        visited.add((cx, cy))
        cl.extend(grid[(cx, cy)])
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                if (cx + dx, cy + dy) in grid:
                    stack.append((cx + dx, cy + dy))
    if len(cl) >= 10:
        clusters.append(cl)

# 4. Быстрый центроид + строгий int() без round()
centers = [min(cl, key=lambda p: sum(dist(p, q) for q in cl[:400])) for cl in clusters]
px = sum(c[0] for c in centers) / len(centers)
py = sum(c[1] for c in centers) / len(centers)
print(int(px * 10000), int(py * 10000))`,
        patchLines: [12, 13, 14, 26, 27, 28, 29, 30],
        stepLinesBase: [[5, 6, 7, 8], [11, 12, 13, 14, 30, 31], [34], [35, 36, 37]],
        stepLinesGrob: [[5, 6, 7, 8], [11, 12, 13, 14, 30, 31], [34], [35, 36, 37]],
        adaptBase: [
          { lines: [7], label: 'Имя боевого файла B', hint: "Замени '27_B_fast.txt' на имя файла B из условия." },
          { lines: [11, 30], label: 'Шаг сетки R и фильтр шума', hint: 'Установи R равным максимальной дистанции между соседями внутри кластера.' },
          { lines: [37], label: 'Формат вывода (Ответ A и B)', hint: 'Перепроверь, что сначала выводится Px, а затем Py.' }
        ],
        adaptGrob: [
          { lines: [12, 13, 14], label: 'Индексация ячеек сетки', hint: 'Для 3D-координат (x, y, z) просто добавь третью ось int(z // R).' },
          { lines: [30], label: 'Минимальный размер кластера', hint: 'Одиночные выбросы могут образовывать пары — фильтр >= 10 надёжно их отсекает.' },
          { lines: [34], label: 'Оценка суммы расстояний', hint: 'Для точного расчёта на небольших кластерах убери срез [:400].' }
        ]
      }
    ]
  }
];


// ---------------------------------------------------------------------
// 8. FAQ ACCORDION
// ---------------------------------------------------------------------
const faqItems = [
  {
    q: 'Почему здесь только 5 заданий, а не весь ЕГЭ с 1-го по 27-й?',
    a: 'Простые номера первой части большинство 11-классников и так решает на пробниках. Здесь собраны только те 5 тем (№12, №19–21, №24, №26 и №27), где чаще всего заваливают вторую часть — именно они дают 9 первичных баллов и вытягивают результат с 78 до 85–100.'
  },
  {
    q: 'Подойдёт ли, если я пока неуверенно пишу на Python?',
    a: 'Да. Сначала мы разбираем логику задачи на наглядной модели, чтобы стало понятно, что вообще происходит, и только потом переводим это в короткий шаблон на Python. Писать и запускать код можно прямо в браузере.'
  },
  {
    q: 'До какого числа действует доступ после оплаты?',
    a: 'До 31 мая 2027 года включительно — хватит до самого экзамена и всех пробников. Платишь один раз, никаких ежемесячных списаний и автопродлений.'
  },
  {
    q: 'Можно ли заниматься с телефона?',
    a: 'Да, модели, разборы и шпаргалки нормально открываются на телефоне. А вот длинный код для 26-й или 27-й задачи удобнее набирать уже с ноутбука.'
  },
  {
    q: 'Можно купить только одну тему, если проседает один конкретный номер?',
    a: 'Да: любой платный модуль можно открыть отдельно за 1 790 ₽. Если позже захочешь забрать весь курс, просто доплатишь разницу 3 200 ₽. Оплата через СБП, T-Pay, SberPay или карту РФ.'
  }
];
