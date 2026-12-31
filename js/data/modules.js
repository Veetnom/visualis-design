'use strict';

// ---------------------------------------------------------------------
// 1C. LEARNING MAP & MODULE ROUTES (v5.7: 5 MODULES, 9 LESSONS, 19 DELTAS)
// ---------------------------------------------------------------------
const cabinetModules = [
  {
    num: '01',
    task: '№12',
    topic: 't12',
    taskId: 'task12',
    csId: 'cs1',
    pts: 1,
    totalMins: '22 мин',
    selectVal: 'Модуль 1 (№12 Машина Тьюринга)',
    title: 'Машина Тьюринга',
    desc: 'Урок 1 — логика таблицы и аналитика на 1000 символах; Урок 2 — сборка симулятора Python за 15 строк.',
    hasTimeoutLab: false,
    traps: [
      'Зацикливание на пустом символе <code>λ</code>',
      'Сдвиг головки после конечного состояния <code>q0</code>',
      'Сдвиг <code>pos</code> до записи символа при команде <code>S</code>'
    ],
    svg: `<svg width="210" height="58" viewBox="0 0 210 58" fill="none" aria-hidden="true">
      <rect x="93" y="2" width="24" height="14" rx="4" fill="#2563EB"/>
      <text x="105" y="12" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700">q1</text>
      <path d="M105 16V23" stroke="#2563EB" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M101.5 20L105 23.5L108.5 20" stroke="#2563EB" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="20" y="26" width="30" height="26" rx="6" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.4"/>
      <text x="35" y="43" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">λ</text>
      <rect x="55" y="26" width="30" height="26" rx="6" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.4"/>
      <text x="70" y="43" text-anchor="middle" fill="#334155" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">2</text>
      <rect x="90" y="26" width="30" height="26" rx="6" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.8"/>
      <text x="105" y="43" text-anchor="middle" fill="#1D4ED8" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">0</text>
      <rect x="125" y="26" width="30" height="26" rx="6" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.4"/>
      <text x="140" y="43" text-anchor="middle" fill="#334155" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">2</text>
      <rect x="160" y="26" width="30" height="26" rx="6" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.4"/>
      <text x="175" y="43" text-anchor="middle" fill="#334155" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">7</text>
    </svg>`,
    lessons: [
      { id: 'm1_1', lessonKey: 'l1', shortLabel: 'Урок 1 · Логика и аналитический разбор', mins: '10 мин', sig: '[λ 2 0 2 7 λ]  ·  q0 → q1 → STOP' },
      { id: 'm1_2', lessonKey: 'l2', shortLabel: 'Урок 2 · Перевод №12 в Python (15 строк)', mins: '12 мин', sig: "while state != 'STOP':  tape[i] = sym" }
    ],
    hasInteractiveLesson: true,
    ppeTaskIds: ['task12_7', 'task12_11', 'task12_12'],
    deltaBranches: [
      {
        id: 'd12_start',
        title: 'Неизвестный старт каретки',
        badge: 'Цикл по pos',
        mins: '4 мин',
        taskCount: 3,
        taskIds: ['task12_6', 'task12_8', 'task12_11'],
        condDiff: 'В условии не задана точная стартовая ячейка — головка может начинать с любой цифры строки, а нужно найти максимум или минимум итога.',
        baseLabel: 'Эталон: старт на правой λ',
        deltaLabel: 'Вариация: перебор стартовой позиции pos',
        diffLines: [
          { type: 'ctx', text: "s = '2027' * 20" },
          { type: 'del', text: "tape = ['λ', *s, 'λ']" },
          { type: 'del', text: "pos, state = len(tape) - 1, 'q0'" },
          { type: 'add', text: "best = 0" },
          { type: 'add', text: "for start in range(1, len(s) + 1):" },
          { type: 'add', text: "    tape = ['λ', *s, 'λ']" },
          { type: 'add', text: "    pos, state = start, 'q0'" },
          { type: 'ctx', text: "    # цикл while без изменений, в конце best = max(best, ...)" }
        ],
        adaptNotes: [
          { line: 5, label: 'Границы перебора', hint: 'Индексы 1..len(s) покрывают все непустые ячейки, не затрагивая крайние λ.' },
          { line: 6, label: 'Сброс ленты', hint: 'Собирай новую копию tape на каждой итерации цикла for, иначе прошлый прогон испортит ленту.' }
        ],
        fillIn: {
          prompt: 'Допиши заголовок цикла перебора стартовой позиции головки внутри строки s:',
          before: "best = 0\n",
          placeholder: "for start in range(1, len(s) + 1):",
          after: "\n    tape = ['λ', *s, 'λ']\n    pos, state = start, 'q0'",
          accepted: [
            'for start in range(1, len(s) + 1):',
            'for pos in range(1, len(s) + 1):',
            'for i in range(1, len(s) + 1):'
          ],
          hint: 'Нужен цикл for start in range(1, len(s) + 1): — правая граница range не включается.'
        },
        answerTrap: 'Если в условии сказано «на любой непустой ячейке», крайние символы λ в перебор start не входят.'
      },
      {
        id: 'd12_order',
        title: 'Произвольный порядок символов',
        badge: 'min / max',
        mins: '4 мин',
        taskCount: 3,
        taskIds: ['task12_4', 'task12_9', 'task12_10'],
        condDiff: 'Известно количество нулей и единиц на ленте, но не их порядок — требуется найти наибольшее или наименьшее возможное число единиц после работы автомата.',
        baseLabel: 'Эталон: фиксированная строка',
        deltaLabel: 'Вариация: проверка крайних расстановок',
        diffLines: [
          { type: 'del', text: "s = '2027' * 25" },
          { type: 'add', text: "variants = ['0' * 40 + '1' * 60, '1' * 60 + '0' * 40]" },
          { type: 'add', text: "ans = []" },
          { type: 'add', text: "for s in variants:" },
          { type: 'ctx', text: "    tape = ['λ', *s, 'λ']" },
          { type: 'ctx', text: "    # прогон цикла while -> ans.append(tape.count('1'))" },
          { type: 'add', text: "print(max(ans))" }
        ],
        adaptNotes: [
          { line: 2, label: 'Экстремальные строки', hint: 'Проверяй крайние случаи (все нули слева, все единицы слева, чередование), а на малых длинах — itertools.permutations.' },
          { line: 7, label: 'Выбор итога', hint: 'Сверь в вопросе, что нужно: max(ans) или min(ans).' }
        ],
        fillIn: {
          prompt: 'Допиши строку вывода минимального числа единиц из списка результатов ans:',
          before: "ans = [run_turing(s) for s in variants]\n",
          placeholder: "print(min(ans))",
          after: "",
          accepted: ['print(min(ans))', 'print(max(ans))'],
          hint: 'Используй встроенную функцию min(ans) внутри print(...).'
        },
        answerTrap: 'Не ограничивайся одним порядком — если автомат останавливается на первом нуле, результат зависит от того, с какой стороны стоят нули.'
      },
      {
        id: 'd12_arith',
        title: 'Арифметика и системы счисления',
        badge: 'Перенос разряда',
        mins: '5 мин',
        taskCount: 3,
        taskIds: ['task12_3', 'task12_7', 'task12_12'],
        condDiff: 'Автомат прибавляет константу (например, +1 в двоичной или десятичной системе) и может записать новый старший разряд в левую пустую ячейку λ.',
        baseLabel: 'Эталон: фиксированная длина ленты',
        deltaLabel: 'Вариация: запас λ слева и перенос разряда',
        diffLines: [
          { type: 'del', text: "tape = ['λ', *s, 'λ']" },
          { type: 'add', text: "tape = ['λ'] * 5 + list(s) + ['λ'] * 5" },
          { type: 'del', text: "pos, state = len(tape) - 1, 'q0'" },
          { type: 'add', text: "pos, state = 5 + len(s), 'q0'" },
          { type: 'ctx', text: "while state != 'STOP':" },
          { type: 'ctx', text: "    sym, move, state = rules[(state, tape[pos])]" },
          { type: 'ctx', text: "    tape[pos] = sym" },
          { type: 'add', text: "num = ''.join(ch for ch in tape if ch != 'λ')" }
        ],
        adaptNotes: [
          { line: 2, label: 'Запас пустых ячеек', hint: 'Буфер из 5 пустых ячеек слева спасает от IndexError при переносе через 9999 + 1.' },
          { line: 8, label: 'Очистка от λ', hint: 'Перед переводом int(num, 2) или подсчётом суммы цифр обязательно отфильтруй λ.' }
        ],
        fillIn: {
          prompt: 'Допиши сборку итоговой строки цифр без пустых символов λ:',
          before: "# После завершения цикла while:\n",
          placeholder: "num = ''.join(ch for ch in tape if ch != 'λ')",
          after: "\nprint(sum(int(d) for d in num))",
          accepted: [
            "num = ''.join(ch for ch in tape if ch != 'λ')",
            'num = "".join(ch for ch in tape if ch != "λ")',
            "num = ''.join(c for c in tape if c != 'λ')",
            "num = ''.join(tape).replace('λ', '')"
          ],
          hint: "Склей элементы списка, исключив 'λ': ''.join(ch for ch in tape if ch != 'λ')."
        },
        answerTrap: 'В случае 9999 + 1 длина числа увеличивается на 1 символ — без левой λ старшая единица потеряется или вызовет выход за массив.'
      },
      {
        id: 'd12_reverse',
        title: 'Обратные задачи (подбор входа)',
        badge: 'Перебор n',
        mins: '5 мин',
        taskCount: 3,
        taskIds: ['task12_2', 'task12_5', 'task12_12'],
        condDiff: 'Задан результат работы машины (например, сумма цифр равна K или ровно M единиц), а нужно найти минимальную длину исходной строки n.',
        baseLabel: 'Эталон: один прогон известной ленты',
        deltaLabel: 'Вариация: перебор параметра n с break',
        diffLines: [
          { type: 'del', text: "s = '1' * 100" },
          { type: 'add', text: "for n in range(1, 500):" },
          { type: 'add', text: "    s = '1' * n" },
          { type: 'ctx', text: "    res = run_turing(s)" },
          { type: 'add', text: "    if sum(int(c) for c in res if c.isdigit()) == 64:" },
          { type: 'add', text: "        print(n)" },
          { type: 'add', text: "        break" }
        ],
        adaptNotes: [
          { line: 2, label: 'Направление перебора', hint: 'Для минимального n иди от 1 вверх с break; для максимального — не ставь break или иди в обратную сторону.' },
          { line: 5, label: 'Условие цели', hint: 'Проверяй ровно то свойство результата, которое указано в условии (сумма цифр, count или делимость).' }
        ],
        fillIn: {
          prompt: 'Допиши проверку, что сумма цифр результата res равна 64:',
          before: "for n in range(1, 500):\n    res = run_turing('1' * n)\n",
          placeholder: "    if sum(int(c) for c in res if c.isdigit()) == 64:",
          after: "\n        print(n)\n        break",
          accepted: [
            'if sum(int(c) for c in res if c.isdigit()) == 64:',
            'if sum(map(int, res)) == 64:',
            'if sum(int(c) for c in res) == 64:'
          ],
          hint: 'Используй sum(int(c) for c in res if c.isdigit()) == 64:.'
        },
        answerTrap: 'Уточни, что спрашивают в ответе: минимальное n, наибольшее n или количество подходящих значений n.'
      },
      {
        id: 'd12_editor',
        title: 'Архив ФИПИ: Исполнитель «Редактор»',
        badge: 'replace(..., 1)',
        mins: '3 мин',
        taskCount: 3,
        taskIds: ['task12', 'task12_3', 'task12_4'],
        condDiff: 'Классический архивный прототип № 12 без ленты: строка заменяет первое вхождение подстроки в цикле while.',
        baseLabel: 'Эталон: лента и словарь rules',
        deltaLabel: 'Архив: цикл while + .replace(a, b, 1)',
        diffLines: [
          { type: 'del', text: "while state != 'STOP':" },
          { type: 'del', text: "    sym, move, state = rules[(state, tape[pos])]" },
          { type: 'add', text: "while '111' in s or '222' in s:" },
          { type: 'add', text: "    if '111' in s:" },
          { type: 'add', text: "        s = s.replace('111', '2', 1)" },
          { type: 'add', text: "    else:" },
          { type: 'add', text: "        s = s.replace('222', '1', 1)" }
        ],
        adaptNotes: [
          { line: 5, label: 'Третий аргумент 1', hint: 'Всегда пиши .replace(a, b, 1) — без единицы Python заменит сразу все вхождения вместо первого слева.' }
        ],
        fillIn: {
          prompt: 'Допиши замену строго первого слева вхождения "111" на "2":',
          before: "while '111' in s or '222' in s:\n    if '111' in s:\n",
          placeholder: "        s = s.replace('111', '2', 1)",
          after: "\n    else:\n        s = s.replace('222', '1', 1)",
          accepted: [
            "s = s.replace('111', '2', 1)",
            's = s.replace("111", "2", 1)'
          ],
          hint: "Не забудь третий аргумент 1: s = s.replace('111', '2', 1)."
        },
        answerTrap: 'Потеря третьего аргумента 1 в методе .replace() меняет порядок замен и полностью ломает ответ.'
      }
    ]
  },
  {
    num: '02',
    task: '№19–21',
    topic: 't19',
    taskId: 'task19',
    csId: 'cs2',
    pts: 3,
    totalMins: '30 мин',
    selectVal: 'Модуль 2 (№19–21 Теория игр)',
    title: 'Теория игр: 1 и 2 кучи',
    desc: 'Дерево ходов, рекурсия f(s, m) и ловушка кванторов any / all.',
    hasTimeoutLab: false,
    traps: [
      'Квантор <code>all()</code> вместо <code>any()</code> на неудачном ходе в №19',
      'Забытая проверка <code>not f(s, 1)</code> при поиске победы 2-м ходом',
      'Проверка <code>m == 0</code> раньше условия окончания игры'
    ],
    svg: `<svg width="210" height="58" viewBox="0 0 210 58" fill="none" aria-hidden="true">
      <line x1="105" y1="14" x2="62" y2="33" stroke="#6EE7B7" stroke-width="1.8"/>
      <line x1="105" y1="14" x2="148" y2="33" stroke="#10B981" stroke-width="1.8"/>
      <line x1="62" y1="35" x2="40" y2="50" stroke="#A7F3D0" stroke-width="1.5"/>
      <line x1="62" y1="35" x2="84" y2="50" stroke="#A7F3D0" stroke-width="1.5"/>
      <line x1="148" y1="35" x2="126" y2="50" stroke="#6EE7B7" stroke-width="1.5"/>
      <line x1="148" y1="35" x2="170" y2="50" stroke="#10B981" stroke-width="1.8"/>
      <circle cx="105" cy="12" r="7.5" fill="#FFFFFF" stroke="#059669" stroke-width="1.8"/>
      <text x="105" y="15" text-anchor="middle" fill="#047857" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700">S</text>
      <circle cx="62" cy="34" r="6.5" fill="#FFFFFF" stroke="#34D399" stroke-width="1.5"/>
      <circle cx="148" cy="34" r="6.5" fill="#D1FAE5" stroke="#059669" stroke-width="1.8"/>
      <circle cx="40" cy="50" r="4.5" fill="#FFFFFF" stroke="#6EE7B7" stroke-width="1.4"/>
      <circle cx="84" cy="50" r="4.5" fill="#FFFFFF" stroke="#6EE7B7" stroke-width="1.4"/>
      <circle cx="126" cy="50" r="4.5" fill="#FFFFFF" stroke="#6EE7B7" stroke-width="1.4"/>
      <circle cx="170" cy="50" r="5" fill="#059669"/>
      <text x="74" y="22" fill="#047857" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700">+1</text>
      <text x="131" y="22" fill="#047857" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700">×2</text>
    </svg>`,
    lessons: [
      { id: 'm2_1', shortLabel: 'Урок 1 · Логика игры и позиции (1 куча)', mins: '10 мин', sig: 'Победа 1/2 хода · any / all' },
      { id: 'm2_2', shortLabel: 'Урок 2 · Рекурсия f(s, m) и 2 кучи', mins: '12 мин', sig: 'f(a, b, m) · №19, №20, №21' }
    ],
    hasInteractiveLesson: true,
    ppeTaskIds: ['task19_4', 'task19_7', 'task19_12'],
    deltaBranches: [
      {
        id: 'd19_dec',
        title: 'Игра на уменьшение и деление',
        badge: 's <= target',
        mins: '3 мин',
        taskCount: 3,
        taskIds: ['task19_8', 'task19_2', 'task19_4'],
        condDiff: 'Камни не добавляются, а убираются (`-2`, `// 2`), игра завершается при достижении минимума `s <= 19`.',
        baseLabel: 'Эталон: увеличение (+1, ×2)',
        deltaLabel: 'Вариация: уменьшение (-2, //2) и s <= 19',
        diffLines: [
          { type: 'ctx', text: "def f(s, m):" },
          { type: 'del', text: "    if s >= 68: return m % 2 == 0" },
          { type: 'add', text: "    if s <= 19: return m % 2 == 0" },
          { type: 'ctx', text: "    if m == 0: return 0" },
          { type: 'del', text: "    h = [f(s + 1, m - 1), f(s * 2, m - 1)]" },
          { type: 'add', text: "    h = [f(s - 2, m - 1), f(s // 2, m - 1)]" },
          { type: 'ctx', text: "    return any(h) if m % 2 != 0 else all(h)" }
        ],
        adaptNotes: [
          { line: 3, label: 'Знак окончания', hint: 'Поменяй >= на <= и сверь в условии, округляется ли деление вверх или вниз.' },
          { line: 6, label: 'Диапазон перебора S', hint: 'Для игры на уменьшение перебирай S выше порога: например, range(20, 200).' }
        ],
        fillIn: {
          prompt: 'Допиши базовое условие окончания игры при s не более 19 камней:',
          before: "def f(s, m):\n",
          placeholder: "    if s <= 19: return m % 2 == 0",
          after: "\n    if m == 0: return 0",
          accepted: [
            'if s <= 19: return m % 2 == 0',
            'if s <= 19: return (m % 2 == 0)'
          ],
          hint: 'Используй if s <= 19: return m % 2 == 0.'
        },
        answerTrap: 'Проверь направление округления в условии: «уменьшить в 2 раза с округлением вверх» — это (s + 1) // 2, а не s // 2.'
      },
      {
        id: 'd19_last',
        title: 'Запрет на повторение хода',
        badge: '+1 аргумент last_move',
        mins: '4 мин',
        taskCount: 3,
        taskIds: ['task19_9', 'task19_10', 'task19_12'],
        condDiff: 'Игрок не может повторить действие, которое только что сделал соперник — в рекурсию добавляется параметр `last`.',
        baseLabel: 'Эталон: f(s, m)',
        deltaLabel: 'Вариация: f(s, m, last) с фильтром ходов',
        diffLines: [
          { type: 'del', text: "def f(s, m):" },
          { type: 'add', text: "def f(s, m, last=0):" },
          { type: 'ctx', text: "    if s >= 55: return m % 2 == 0" },
          { type: 'ctx', text: "    if m == 0: return 0" },
          { type: 'del', text: "    h = [f(s + 1, m - 1), f(s + 4, m - 1), f(s * 3, m - 1)]" },
          { type: 'add', text: "    h = []" },
          { type: 'add', text: "    if last != 1: h.append(f(s + 1, m - 1, 1))" },
          { type: 'add', text: "    if last != 2: h.append(f(s + 4, m - 1, 2))" },
          { type: 'add', text: "    if last != 3: h.append(f(s * 3, m - 1, 3))" },
          { type: 'ctx', text: "    return any(h) if m % 2 != 0 else all(h)" }
        ],
        adaptNotes: [
          { line: 2, label: 'Стартовое значение last=0', hint: 'В начале игры разрешены все ходы, поэтому last по умолчанию равен 0.' },
          { line: 7, label: 'Коды ходов', hint: 'Передавай номер сделанного хода (1, 2, 3) в рекурсивный вызов.' }
        ],
        fillIn: {
          prompt: 'Допиши строку добавления хода ×3 (код 3), если предыдущий ход не был 3:',
          before: "    if last != 1: h.append(f(s + 1, m - 1, 1))\n    if last != 2: h.append(f(s + 4, m - 1, 2))\n",
          placeholder: "    if last != 3: h.append(f(s * 3, m - 1, 3))",
          after: "\n    return any(h) if m % 2 != 0 else all(h)",
          accepted: ['if last != 3: h.append(f(s * 3, m - 1, 3))'],
          hint: 'Формат: if last != 3: h.append(f(s * 3, m - 1, 3)).'
        },
        answerTrap: 'Обязательно вешай @lru_cache(None) поверх f(s, m, last=0), иначе с новым параметром рекурсия резко замедлится.'
      },
      {
        id: 'd19_super',
        title: 'Суперход (обе кучи сразу)',
        badge: 'Новый ход в h',
        mins: '4 мин',
        taskCount: 3,
        taskIds: ['task19', 'task19_5', 'task19_11'],
        condDiff: 'Помимо стандартных ходов над одной кучей добавляется ход, меняющий сразу обе кучи (например, `(a + 1, b + 1)` или выравнивание куч).',
        baseLabel: 'Эталон: 4 хода по одной куче',
        deltaLabel: 'Вариация: 5-й ход (a + 1, b + 1) в списке h',
        diffLines: [
          { type: 'ctx', text: "def f(a, b, m):" },
          { type: 'ctx', text: "    if a + b >= 82: return m % 2 == 0" },
          { type: 'ctx', text: "    if m == 0: return 0" },
          { type: 'del', text: "    h = [f(a+1,b,m-1), f(a,b+1,m-1), f(a*2,b,m-1), f(a,b*2,m-1)]" },
          { type: 'add', text: "    h = [f(a+1,b,m-1), f(a,b+1,m-1), f(a*2,b,m-1), f(a,b*2,m-1)," },
          { type: 'add', text: "         f(a+1, b+1, m-1)]" },
          { type: 'ctx', text: "    return any(h) if m % 2 != 0 else all(h)" }
        ],
        adaptNotes: [
          { line: 6, label: 'Условный суперход', hint: 'Если суперход разрешён только при a < b, добавляй его через if a < b: h.append(...).' }
        ],
        fillIn: {
          prompt: 'Допиши рекурсивный вызов суперхода, добавляющего по 1 камню в обе кучи:',
          before: "    h = [f(a+1,b,m-1), f(a,b+1,m-1), f(a*2,b,m-1), f(a,b*2,m-1)]\n    h.append(",
          placeholder: "f(a + 1, b + 1, m - 1)",
          after: ")",
          accepted: [
            'f(a + 1, b + 1, m - 1)',
            'f(a+1, b+1, m-1)',
            'f(a+1,b+1,m-1)'
          ],
          hint: 'Нужно передать (a + 1, b + 1, m - 1) в функцию f.'
        },
        answerTrap: 'В № 19 на неудачный ход Пети не забудь сменить all(h) на any(h) — суперход часто даёт минимальное S именно там.'
      }
    ]
  },
  {
    num: '03',
    task: '№24',
    topic: 't24',
    taskId: 'task24',
    csId: 'cs3',
    pts: 1,
    totalMins: '30 мин',
    selectVal: 'Модуль 3 (№24 Обработка строк)',
    title: 'Строки и выражения',
    desc: 'Два указателя (left / right), регулярные выражения re и запрет -0 / *0.',
    hasTimeoutLab: true,
    traps: [
      'Запрещённые подстроки <code>-0</code> и <code>*0</code> в начале числа',
      'Скрытый перенос строки <code>\\n</code> без вызова <code>.strip()</code>',
      'Засчёт висячего знака операции на конце подвыражения'
    ],
    svg: `<svg width="210" height="58" viewBox="0 0 210 58" fill="none" aria-hidden="true">
      <rect x="16" y="10" width="24" height="24" rx="5" fill="#FFFFFF" stroke="#FDE68A" stroke-width="1.3"/>
      <text x="28" y="26" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">-</text>
      <rect x="44" y="10" width="122" height="24" rx="6" fill="#FEF3C7" stroke="#D97706" stroke-width="1.7"/>
      <text x="105" y="26" text-anchor="middle" fill="#92400E" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">6 7 * 8 - 9</text>
      <rect x="170" y="10" width="24" height="24" rx="5" fill="#FFFFFF" stroke="#FDE68A" stroke-width="1.3"/>
      <text x="182" y="26" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">0</text>
      <path d="M54 44V37" stroke="#D97706" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M51 40L54 36.5L57 40" stroke="#D97706" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="54" y="54" text-anchor="middle" fill="#B45309" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">L</text>
      <path d="M156 44V37" stroke="#D97706" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M153 40L156 36.5L159 40" stroke="#D97706" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="156" y="54" text-anchor="middle" fill="#B45309" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">R</text>
    </svg>`,
    lessons: [
      { id: 'm3_1', shortLabel: 'Урок 1 · Метод двух указателей (left / right)', mins: '15 мин', sig: 'left ← [ окно ≤ K ] → right' },
      { id: 'm3_2', shortLabel: 'Урок 2 · Регулярные выражения re (- и *)', mins: '15 мин', sig: "re.findall(r'(?:0|[1-9]\\d*)', s)" }
    ],
    hasInteractiveLesson: false,
    ppeTaskIds: ['task24', 'task24_4', 'task24_12'],
    deltaBranches: [
      {
        id: 'd24_exact_k',
        title: 'Ровно K или не более K вхождений',
        badge: 'Окно left / right',
        mins: '4 мин',
        taskCount: 3,
        taskIds: ['task24_4', 'task24_9', 'task24_11'],
        condDiff: 'Вместо «не более K» требуется «ровно K» символов `T` (или минимальная длина окна с K вхождениями).',
        baseLabel: 'Эталон: не более K символов',
        deltaLabel: 'Вариация: проверка cnt == K перед max',
        diffLines: [
          { type: 'ctx', text: "l = cnt = ans = 0" },
          { type: 'ctx', text: "for r in range(len(s)):" },
          { type: 'ctx', text: "    if s[r] == 'T': cnt += 1" },
          { type: 'ctx', text: "    while cnt > 100:" },
          { type: 'ctx', text: "        if s[l] == 'T': cnt -= 1" },
          { type: 'ctx', text: "        l += 1" },
          { type: 'del', text: "    ans = max(ans, r - l + 1)" },
          { type: 'add', text: "    if cnt == 100:" },
          { type: 'add', text: "        ans = max(ans, r - l + 1)" }
        ],
        adaptNotes: [
          { line: 8, label: 'Точное равенство', hint: 'Для «ровно K» обновляй ans только при cnt == K, иначе засчитаешь короткий префикс.' }
        ],
        fillIn: {
          prompt: 'Допиши условие обновления ans строго при 100 символах T в окне:',
          before: "    while cnt > 100:\n        if s[l] == 'T': cnt -= 1\n        l += 1\n",
          placeholder: "    if cnt == 100: ans = max(ans, r - l + 1)",
          after: "",
          accepted: [
            'if cnt == 100: ans = max(ans, r - l + 1)',
            'if cnt == 100:'
          ],
          hint: 'Обновляй максимум только когда cnt == 100: ans = max(ans, r - l + 1).'
        },
        answerTrap: 'Формула длины отрезка [l, r] включительно — всегда r - l + 1; потеря +1 занизит ответ на единицу.'
      },
      {
        id: 'd24_forbid',
        title: 'Запрещённые соседние пары и тройки',
        badge: 'Граница стыка',
        mins: '4 мин',
        taskCount: 3,
        taskIds: ['task24_5', 'task24_7', 'task24_10'],
        condDiff: 'Подстрока не должна содержать запрещённое слово (например, `FSRQ`), но его первые 3 и последние 3 символа могут входить в соседние куски.',
        baseLabel: 'Эталон: запрет одиночного символа',
        deltaLabel: 'Вариация: замена с сохранением краёв',
        diffLines: [
          { type: 'ctx', text: "s = open('24.txt').read().strip()" },
          { type: 'del', text: "parts = s.split('FSRQ')" },
          { type: 'add', text: "s = s.replace('FSRQ', 'FSR SRQ')" },
          { type: 'add', text: "parts = s.split()" },
          { type: 'ctx', text: "print(max(len(p) for p in parts))" }
        ],
        adaptNotes: [
          { line: 3, label: 'Разрез с перекрытием', hint: 'Вставляй пробел между 3-символьным префиксом и 3-символьным суффиксом, чтобы не потерять +3 на стыке.' }
        ],
        fillIn: {
          prompt: 'Допиши замену запрещённой четверки FSRQ с сохранением крайних троек:',
          before: "s = open('24.txt').read().strip()\n",
          placeholder: "s = s.replace('FSRQ', 'FSR SRQ')",
          after: "\nprint(max(len(p) for p in s.split()))",
          accepted: [
            "s = s.replace('FSRQ', 'FSR SRQ')",
            's = s.replace("FSRQ", "FSR SRQ")'
          ],
          hint: "Нужно разрезать строку с перекрытием: s = s.replace('FSRQ', 'FSR SRQ')."
        },
        answerTrap: 'Если запрещённая подстрока может перекрываться сама с собой (например, AAA), вызывай replace дважды подряд.'
      },
      {
        id: 'd24_split',
        title: 'Разбиение строки по разделителям',
        badge: 'split + join',
        mins: '3 мин',
        taskCount: 3,
        taskIds: ['task24_6', 'task24_7', 'task24_10'],
        condDiff: 'Нужно найти самую длинную цепочку, где подряд идут определённые пары (`AB`, `CB`) или не более K разделителей.',
        baseLabel: 'Эталон: посимвольный цикл',
        deltaLabel: 'Вариация: нормализация через replace + split',
        diffLines: [
          { type: 'ctx', text: "s = open('24.txt').read().strip()" },
          { type: 'del', text: "for ch in s: ..." },
          { type: 'add', text: "s = s.replace('AB', '*').replace('CB', '*')" },
          { type: 'add', text: "for ch in 'ABC': s = s.replace(ch, ' ')" },
          { type: 'add', text: "print(max(len(p) for p in s.split()))" }
        ],
        adaptNotes: [
          { line: 3, label: 'Замена на токен', hint: 'Сначала заменяй допустимые пары на один маркер *, а все остальные буквы — на пробелы.' }
        ],
        fillIn: {
          prompt: 'Допиши очистку файла от невидимого переноса строки \\n при чтении:',
          before: "",
          placeholder: "s = open('24.txt').read().strip()",
          after: "\ns = s.replace('AB', '*').replace('CB', '*')",
          accepted: [
            "s = open('24.txt').read().strip()",
            's = open("24.txt").read().strip()'
          ],
          hint: "Добавь .strip() в конце: s = open('24.txt').read().strip()."
        },
        answerTrap: 'Проверь, что просят в ответе: число пар (*) или число символов (тогда длину нужно умножить на 2).'
      },
      {
        id: 'd24_expr',
        title: 'Выражения без ведущих нулей и двойных знаков',
        badge: 're.findall',
        mins: '5 мин',
        taskCount: 3,
        taskIds: ['task24', 'task24_2', 'task24_8'],
        condDiff: 'Арифметическое выражение из чисел и знаков `-` / `*` без ведущих нулей (`07`), без `-0` / `*0` и без висячих знаков на краях.',
        baseLabel: 'Эталон: простое число [0-9]+',
        deltaLabel: 'Вариация: паттерн числа без ведущего нуля',
        diffLines: [
          { type: 'ctx', text: "import re" },
          { type: 'ctx', text: "s = open('24_demo.txt').read().strip()" },
          { type: 'del', text: "num = r'[06789]+'" },
          { type: 'add', text: "num = r'(?:0|[6789][06789]*)'" },
          { type: 'add', text: "pat = rf'{num}(?:[-*]{num})*'" },
          { type: 'ctx', text: "print(max(len(m.group()) for m in re.finditer(pat, s)))" }
        ],
        adaptNotes: [
          { line: 4, label: 'Ноль только отдельно', hint: 'Конструкция (?:0|[6789][06789]*) разрешает одиночный 0, но запрещает 06, 00 и -07.' },
          { line: 5, label: 'Без знаков на краях', hint: 'Шаблон {num}(?:[-*]{num})* гарантирует, что выражение начинается и заканчивается числом.' }
        ],
        fillIn: {
          prompt: 'Допиши регулярку выражения pat: число, за которым 0+ раз идёт знак [-*] и число:',
          before: "num = r'(?:0|[6789][06789]*)'\n",
          placeholder: "pat = rf'{num}(?:[-*]{num})*'",
          after: "\nprint(max(len(m.group()) for m in re.finditer(pat, s)))",
          accepted: [
            "pat = rf'{num}(?:[-*]{num})*'",
            'pat = rf"{num}(?:[-*]{num})*"',
            "pat = rf'{num}(?:[*-]{num})*'"
          ],
          hint: "Используй f-сырую строку: pat = rf'{num}(?:[-*]{num})*'."
        },
        answerTrap: 'Если в выражении запрещено именно -0 (одиночный ноль после знака), убери 0 из альтернативы: num = r"[6789][06789]*".'
      }
    ]
  },
  {
    num: '04',
    task: '№26',
    topic: 't26',
    taskId: 'task26',
    csId: 'cs4',
    pts: 2,
    totalMins: '40 мин',
    selectVal: 'Модуль 4 (№26 Буфер сервера)',
    title: 'Буфер и очереди заявок',
    desc: 'Сортировка событий, жадный выбор и замена последнего слота.',
    hasTimeoutLab: true,
    traps: [
      'Строгое <code>&lt;</code> вместо <code>&lt;=</code> на границе <code>11:59:59</code>',
      'Забытый сброс последнего непустого буфера после цикла',
      'Сортировка строк из файла вместо чисел <code>int()</code>'
    ],
    svg: `<svg width="210" height="58" viewBox="0 0 210 58" fill="none" aria-hidden="true">
      <line x1="18" y1="49" x2="192" y2="49" stroke="#A5B4FC" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="40" y1="46" x2="40" y2="52" stroke="#818CF8" stroke-width="1.3"/>
      <line x1="105" y1="46" x2="105" y2="52" stroke="#818CF8" stroke-width="1.3"/>
      <line x1="170" y1="46" x2="170" y2="52" stroke="#818CF8" stroke-width="1.3"/>
      <rect x="24" y="10" width="54" height="10" rx="4" fill="#4F46E5"/>
      <rect x="64" y="23" width="60" height="10" rx="4" fill="#FFFFFF" stroke="#A5B4FC" stroke-width="1.4" stroke-dasharray="3 2"/>
      <rect x="86" y="10" width="48" height="10" rx="4" fill="#4F46E5"/>
      <rect x="142" y="10" width="44" height="10" rx="4" fill="#6366F1"/>
      <rect x="112" y="35" width="46" height="8" rx="3.5" fill="#E0E7FF" stroke="#818CF8" stroke-width="1.2"/>
    </svg>`,
    lessons: [
      { id: 'm4_1', shortLabel: 'Урок 1 · Сортировка событий и жадный выбор', mins: '20 мин', sig: 'events.sort(key=lambda x: x[1])' },
      { id: 'm4_2', shortLabel: 'Урок 2 · Второй вопрос и замена хвоста', mins: '20 мин', sig: 'max(cand)  # замена последнего' }
    ],
    hasInteractiveLesson: false,
    ppeTaskIds: ['task26', 'task26_4', 'task26_10'],
    deltaBranches: [
      {
        id: 'd26_cells',
        title: 'Очереди и ячейки (Камера хранения / Банкомат)',
        badge: 'Массив cells[K]',
        mins: '4 мин',
        taskCount: 3,
        taskIds: ['task26_3', 'task26_8', 'task26_11'],
        condDiff: 'Заявки распределяются по K ячейкам в порядке прихода: каждый клиент занимает ячейку с минимальным свободным номером.',
        baseLabel: 'Эталон: одна шкала времени',
        deltaLabel: 'Вариация: массив времени освобождения cells',
        diffLines: [
          { type: 'del', text: "events.sort(key=lambda x: x[1])" },
          { type: 'add', text: "events.sort(key=lambda x: x[0])  # строго по приходу" },
          { type: 'add', text: "cells = [0] * K" },
          { type: 'ctx', text: "for start, end in events:" },
          { type: 'add', text: "    for i in range(K):" },
          { type: 'add', text: "        if cells[i] < start:  # освободилась до прихода" },
          { type: 'add', text: "            cells[i] = end; cnt += 1; last = i + 1; break" }
        ],
        adaptNotes: [
          { line: 2, label: 'Сортировка по старту', hint: 'В отличие от конференц-зала, клиентов камеры хранения сортируют по времени прихода x[0].' },
          { line: 6, label: 'Граница < или <=', hint: 'Проверь, может ли новый пассажир занять ячейку в ту же минуту освобождения или строго через 1 минуту.' }
        ],
        fillIn: {
          prompt: 'Допиши сортировку заявок по времени прихода (нулевой элемент кортежа):',
          before: "cells = [0] * K\n",
          placeholder: "events.sort(key=lambda x: x[0])",
          after: "\nfor start, end in events:",
          accepted: [
            'events.sort(key=lambda x: x[0])',
            'events.sort()'
          ],
          hint: 'Используй events.sort(key=lambda x: x[0]) или events.sort().'
        },
        answerTrap: 'Нумерация ячеек в ответе ЕГЭ почти всегда начинается с 1 (i + 1), а не с нуля.'
      },
      {
        id: 'd26_pack',
        title: 'Упаковка и вместимость (Сисадмин)',
        badge: 'Замена последнего',
        mins: '4 мин',
        taskCount: 3,
        taskIds: ['task26_4', 'task26_5', 'task26_12'],
        condDiff: 'Нужно поместить максимум файлов на диск объёмом S, а вторым числом указать максимальный возможный размер одного файла при том же количестве.',
        baseLabel: 'Эталон: только подсчёт количества',
        deltaLabel: 'Вариация: вычитаем последний и ищем замену',
        diffLines: [
          { type: 'ctx', text: "sizes.sort()" },
          { type: 'ctx', text: "taken = []" },
          { type: 'ctx', text: "for x in sizes:" },
          { type: 'ctx', text: "    if sum(taken) + x <= S: taken.append(x)" },
          { type: 'add', text: "free = S - (sum(taken) - taken[-1])" },
          { type: 'add', text: "best_last = max(x for x in sizes if x <= free)" },
          { type: 'add', text: "print(len(taken), best_last)" }
        ],
        adaptNotes: [
          { line: 5, label: 'Свободный лимит', hint: 'Убери последний взятый элемент taken[-1], чтобы понять, какой максимум влезет на его место.' }
        ],
        fillIn: {
          prompt: 'Допиши расчёт лимита free после удаления последнего взятого файла taken[-1]:',
          before: "# taken — список уже взятых файлов\n",
          placeholder: "free = S - (sum(taken) - taken[-1])",
          after: "\nbest_last = max(x for x in sizes if x <= free)",
          accepted: [
            'free = S - (sum(taken) - taken[-1])',
            'free = S - sum(taken[:-1])'
          ],
          hint: 'Вычти сумму всех взятых, кроме последнего: free = S - sum(taken[:-1]).'
        },
        answerTrap: 'Если в файле есть дубликаты, следи, чтобы при замене не взять один и тот же элемент дважды.'
      },
      {
        id: 'd26_promo',
        title: 'Акции и скидки (Каждый 3-й товар)',
        badge: 'Срезы после sort',
        mins: '3 мин',
        taskCount: 3,
        taskIds: ['task26_9', 'task26_7', 'task26_12'],
        condDiff: 'Два разных сценария скидки: «одним чеком» (выгоднее магазину — скидка на самые дешёвые) и «разными чеками» (выгоднее покупателю — каждый 3-й по убыванию).',
        baseLabel: 'Эталон: сумма без скидок',
        deltaLabel: 'Вариация: расчёт двух чеков через срезы',
        diffLines: [
          { type: 'ctx', text: "prices.sort(reverse=True)" },
          { type: 'del', text: "print(sum(prices))" },
          { type: 'add', text: "k = len(prices) // 3" },
          { type: 'add', text: "shop = sum(prices) - sum(prices[-k:]) // 2" },
          { type: 'add', text: "buyer = sum(prices) - sum(prices[2::3]) // 2" },
          { type: 'add', text: "print(buyer, shop)" }
        ],
        adaptNotes: [
          { line: 4, label: 'Скидка магазина', hint: 'В одном чеке скидка падает на k самых дешёвых товаров: prices[-k:].' },
          { line: 5, label: 'Скидка покупателя', hint: 'Разбивая по 3 товара сверху вниз, покупатель получает скидку на каждый 3-й: prices[2::3].' }
        ],
        fillIn: {
          prompt: 'Допиши срез каждого третьего товара в отсортированном по убыванию списке prices:',
          before: "prices.sort(reverse=True)\n",
          placeholder: "buyer = sum(prices) - sum(prices[2::3]) // 2",
          after: "",
          accepted: [
            'buyer = sum(prices) - sum(prices[2::3]) // 2',
            'prices[2::3]'
          ],
          hint: 'Индексы 2, 5, 8... задаются срезом prices[2::3].'
        },
        answerTrap: 'Всегда проверяй порядок двух чисел в ответе и правило округления (вверх или вниз) при нечётной цене.'
      },
      {
        id: 'd26_johnson',
        title: 'Парные детали и конвейер (Джонсон)',
        badge: 'Два конца ленты',
        mins: '5 мин',
        taskCount: 3,
        taskIds: ['task26_6', 'task26_2', 'task26_10'],
        condDiff: 'Каждая деталь имеет время шлифовки и окраски: минимальное время шлифовки ставится в начало ленты, минимальное время окраски — в конец.',
        baseLabel: 'Эталон: линейная очередь',
        deltaLabel: 'Вариация: сортировка по min(a, b) и сборка с двух краёв',
        diffLines: [
          { type: 'del', text: "items.sort(key=lambda x: x[0])" },
          { type: 'add', text: "items.sort(key=lambda x: min(x[1], x[2]))" },
          { type: 'add', text: "left, right = [], []" },
          { type: 'ctx', text: "for idx, grind, paint in items:" },
          { type: 'add', text: "    if grind < paint: left.append(idx)" },
          { type: 'add', text: "    else: right.append(idx)" },
          { type: 'add', text: "order = left + right[::-1]" }
        ],
        adaptNotes: [
          { line: 2, label: 'Ключ сортировки', hint: 'Сортируй детали по минимальному из двух времён: min(grind, paint).' },
          { line: 7, label: 'Разворот хвоста', hint: 'Правый список заполняется с конца ленты к центру, поэтому его нужно развернуть: right[::-1].' }
        ],
        fillIn: {
          prompt: 'Допиши сборку итогового порядка order из левого списка и перевёрнутого правого:',
          before: "    if grind < paint: left.append(idx)\n    else: right.append(idx)\n",
          placeholder: "order = left + right[::-1]",
          after: "\nprint(order[-1], len(left))",
          accepted: ['order = left + right[::-1]'],
          hint: 'Используй срез разворота: order = left + right[::-1].'
        },
        answerTrap: 'Обрати внимание, считается ли последняя обработанная деталь из left или из right в вопросе о количестве деталей до неё.'
      }
    ]
  },
  {
    num: '05',
    task: '№27',
    topic: 't27',
    taskId: 'task27',
    csId: 'cs5',
    pts: 2,
    totalMins: '40 мин',
    selectVal: 'Модуль 5 (№27 Кластеризация)',
    title: 'Кластеризация данных',
    desc: 'Центроиды для файла A, оптимизация O(N) для файла B и физика частиц.',
    hasTimeoutLab: true,
    traps: [
      'Десятичная запятая в файле без <code>replace(",", ".")</code>',
      'Математическое <code>round()</code> вместо целой части <code>int()</code>',
      'Одиночные аномалии, попадающие в расчёт центроида'
    ],
    svg: `<svg width="210" height="58" viewBox="0 0 210 58" fill="none" aria-hidden="true">
      <line x1="22" y1="50" x2="188" y2="50" stroke="#DDD6FE" stroke-width="1.3"/>
      <line x1="22" y1="8" x2="22" y2="50" stroke="#DDD6FE" stroke-width="1.3"/>
      <circle cx="68" cy="30" r="18" fill="#F3E8FF" stroke="#C4B5FD" stroke-width="1.2" stroke-dasharray="3 2"/>
      <circle cx="58" cy="24" r="2.6" fill="#A855F7"/>
      <circle cx="64" cy="36" r="2.6" fill="#A855F7"/>
      <circle cx="77" cy="25" r="2.6" fill="#A855F7"/>
      <circle cx="75" cy="37" r="2.6" fill="#A855F7"/>
      <circle cx="68" cy="30" r="4" fill="#7C3AED" stroke="#FFFFFF" stroke-width="1.5"/>
      <circle cx="144" cy="25" r="18" fill="#F3E8FF" stroke="#C4B5FD" stroke-width="1.2" stroke-dasharray="3 2"/>
      <circle cx="134" cy="19" r="2.6" fill="#A855F7"/>
      <circle cx="152" cy="18" r="2.6" fill="#A855F7"/>
      <circle cx="137" cy="32" r="2.6" fill="#A855F7"/>
      <circle cx="154" cy="31" r="2.6" fill="#A855F7"/>
      <circle cx="144" cy="25" r="4" fill="#7C3AED" stroke="#FFFFFF" stroke-width="1.5"/>
    </svg>`,
    lessons: [
      { id: 'm5_1', shortLabel: 'Урок 1 · Геометрия кластеров и файл A', mins: '20 мин', sig: 'dist(p, c)  ·  поиск центроида' },
      { id: 'm5_2', shortLabel: 'Урок 2 · Быстрый O(N) для B и частицы', mins: '20 мин', sig: 'O(N)  ·  файл B (100 000 точек)' }
    ],
    hasInteractiveLesson: false,
    ppeTaskIds: ['task27', 'task27_2', 'task27_12'],
    deltaBranches: [
      {
        id: 'd27_diag',
        title: 'Диагональное и нелинейное разделение',
        badge: 'DBSCAN (радиус R)',
        mins: '4 мин',
        taskCount: 3,
        taskIds: ['task27_3', 'task27_5', 'task27_7'],
        condDiff: 'Кластеры нельзя разделить вертикальной или горизонтальной прямой — требуется поиск связных компонент по радиусу R (DBSCAN).',
        baseLabel: 'Эталон: разделение по x < 3',
        deltaLabel: 'Вариация: сбор кластера очередью по dist <= R',
        diffLines: [
          { type: 'del', text: "c1 = [p for p in pts if p[0] < 3]" },
          { type: 'del', text: "c2 = [p for p in pts if p[0] >= 3]" },
          { type: 'add', text: "clusters = []" },
          { type: 'add', text: "while pts:" },
          { type: 'add', text: "    cl = [pts.pop()]" },
          { type: 'add', text: "    for p in cl:" },
          { type: 'add', text: "        near = [q for q in pts if dist(p, q) <= 1.0]" },
          { type: 'add', text: "        cl += near; pts = [q for q in pts if q not in near]" },
          { type: 'add', text: "    clusters.append(cl)" }
        ],
        adaptNotes: [
          { line: 7, label: 'Выбор радиуса R', hint: 'Подбирай порог R (обычно 0.5–1.5) по разрыву между кластерами и проверяй число найденных кластеров.' }
        ],
        fillIn: {
          prompt: 'Допиши отбор соседей q из pts на расстоянии не более 1.0 от точки p:',
          before: "    for p in cl:\n",
          placeholder: "        near = [q for q in pts if dist(p, q) <= 1.0]",
          after: "\n        cl += near",
          accepted: [
            'near = [q for q in pts if dist(p, q) <= 1.0]',
            'near = [q for q in pts if dist(p, q) <= 1]'
          ],
          hint: 'Используй math.dist: near = [q for q in pts if dist(p, q) <= 1.0].'
        },
        answerTrap: 'Если в задаче указана манхэттенская метрика, замени dist(p, q) на abs(p[0]-q[0]) + abs(p[1]-q[1]).'
      },
      {
        id: 'd27_anom',
        title: 'Фильтрация выбросов и аномалий',
        badge: 'len(cl) >= 10',
        mins: '3 мин',
        taskCount: 3,
        taskIds: ['task27_2', 'task27_6', 'task27_12'],
        condDiff: 'В файле B присутствуют одиночные точки-выбросы (шум), которые не относятся ни к одному кластеру и смещают центроид.',
        baseLabel: 'Эталон: все кластеры в расчёт',
        deltaLabel: 'Вариация: отсев мелких групп шума',
        diffLines: [
          { type: 'ctx', text: "# После разбиения точек на связные компоненты clusters:" },
          { type: 'del', text: "centers = [centroid(cl) for cl in clusters]" },
          { type: 'add', text: "valid = [cl for cl in clusters if len(cl) >= 10]" },
          { type: 'add', text: "centers = [centroid(cl) for cl in valid]" },
          { type: 'ctx', text: "px = sum(x for x, y in centers) / len(centers)" },
          { type: 'ctx', text: "py = sum(y for x, y in centers) / len(centers)" },
          { type: 'ctx', text: "print(int(px * 10000), int(py * 10000))" }
        ],
        adaptNotes: [
          { line: 3, label: 'Порог шума', hint: 'Выбросы образуют группы по 1–5 точек, а настоящие кластеры содержат десятки/сотни точек.' }
        ],
        fillIn: {
          prompt: 'Допиши фильтрацию кластеров valid с числом точек не меньше 10:',
          before: "# Отсеиваем одиночные аномалии:\n",
          placeholder: "valid = [cl for cl in clusters if len(cl) >= 10]",
          after: "\ncenters = [centroid(cl) for cl in valid]",
          accepted: [
            'valid = [cl for cl in clusters if len(cl) >= 10]',
            'valid = [c for c in clusters if len(c) >= 10]',
            'valid = [cl for cl in clusters if len(cl) > 10]'
          ],
          hint: 'Используй генератор списка: valid = [cl for cl in clusters if len(cl) >= 10].'
        },
        answerTrap: 'Для отрицательных координат в ответе ЕГЭ иногда требуется abs(int(px * 10000)) — внимательно читай формулировку.'
      },
      {
        id: 'd27_density',
        title: 'Антицентроиды и плотность соседей',
        badge: 'max / sum(dist <= R)',
        mins: '5 мин',
        taskCount: 3,
        taskIds: ['task27_4', 'task27_10', 'task27_11'],
        condDiff: 'Вместо минимальной суммы расстояний нужно найти антицентроид (максимум суммы) или самую плотную точку с максимумом соседей в радиусе R.',
        baseLabel: 'Эталон: min суммы расстояний',
        deltaLabel: 'Вариация: подсчёт плотности соседей в радиусе R',
        diffLines: [
          { type: 'ctx', text: "def best_point(cl):" },
          { type: 'del', text: "    return min(cl, key=lambda p: sum(dist(p, q) for q in cl))" },
          { type: 'add', text: "    return max(cl, key=lambda p: (" },
          { type: 'add', text: "        sum(1 for q in cl if dist(p, q) <= 0.5)," },
          { type: 'add', text: "        -sum(dist(p, q) for q in cl)" },
          { type: 'add', text: "    ))" }
        ],
        adaptNotes: [
          { line: 4, label: 'Нестрогое <= R', hint: 'Условие «на расстоянии не более R» требует <= 0.5.' },
          { line: 5, label: 'Тай-брейкер', hint: 'Второй элемент кортежа со знаком минус выбирает меньшую сумму расстояний при равной плотности.' }
        ],
        fillIn: {
          prompt: 'Допиши поиск антицентроида (точки с МАКСИМАЛЬНОЙ суммой расстояний в cl):',
          before: "def anticentroid(cl):\n",
          placeholder: "    return max(cl, key=lambda p: sum(dist(p, q) for q in cl))",
          after: "",
          accepted: ['return max(cl, key=lambda p: sum(dist(p, q) for q in cl))'],
          hint: 'Замени min на max: return max(cl, key=lambda p: sum(dist(p, q) for q in cl)).'
        },
        answerTrap: 'В задачах на антицентроид или плотность всегда проверяй правило выбора при равенстве двух точек.'
      }
    ]
  }
];

function getModuleByNum(modNum) {
  return cabinetModules.find(m => m.num === modNum) || cabinetModules[0];
}

function getModuleByTopic(topicKey) {
  return cabinetModules.find(m => m.topic === topicKey) || cabinetModules[0];
}

function getDeltaById(deltaId) {
  for (const mod of cabinetModules) {
    const found = (mod.deltaBranches || []).find(d => d.id === deltaId);
    if (found) return { mod, delta: found };
  }
  return null;
}

function getTotalBaseLessonsCount() {
  return cabinetModules.reduce((acc, m) => acc + (m.lessons ? m.lessons.length : 0), 0);
}

function getTotalDeltaBranchesCount() {
  return cabinetModules.reduce((acc, m) => acc + (m.deltaBranches ? m.deltaBranches.length : 0), 0);
}
