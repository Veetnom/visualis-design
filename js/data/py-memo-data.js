'use strict';

// ---------------------------------------------------------------------
// 10A-2. PYTHON MEMO RIGHT DRAWER (SMART EGE FILTER + FULL REFERENCE)
// ---------------------------------------------------------------------
const pyMemoTopicLabels = {
  t12: '№12',
  t19: '№19–21',
  t24: '№24',
  t26: '№26',
  t27: '№27'
};

const pyMemoCategories = [
  'Строки',
  'Файлы .txt',
  'Сортировка',
  'Рекурсия',
  'Геометрия и числа'
];

const pyMemoItems = [
  // №12 — Машина Тьюринга
  {
    id: 'pm_list',
    name: 'list(s)',
    category: 'Строки',
    topics: ['t12'],
    desc: 'Преобразует строку в изменяемый список символов для ленты.',
    code: "tape = ['λ'] + list('2027') + ['λ']\ntape[4] = '8'  # строку напрямую менять нельзя"
  },
  {
    id: 'pm_rules_dict',
    name: 'rules[(state, sym)]',
    category: 'Строки',
    topics: ['t12'],
    desc: 'Словарь переходов автомата по паре (состояние, текущий символ).',
    code: "rules = {('q0', 'λ'): ('λ', 'L', 'q1')}\nsym, move, state = rules[(state, tape[pos])]"
  },
  {
    id: 'pm_while',
    name: "while state != 'STOP':",
    category: 'Строки',
    topics: ['t12'],
    desc: 'Главный цикл: сначала запись в ячейку, затем сдвиг головки.',
    code: "while state != 'STOP':\n    tape[pos] = sym; pos += -1 if move == 'L' else 1"
  },
  {
    id: 'pm_join',
    name: "''.join(tape)",
    category: 'Строки',
    topics: ['t12'],
    desc: 'Собирает символы ленты обратно в строку для подсчёта ответа.',
    code: "res = ''.join(ch for ch in tape if ch != 'λ')\nprint(res.count('1'))"
  },

  // №19–21 — Теория игр
  {
    id: 'pm_lru_cache',
    name: '@lru_cache(None)',
    category: 'Рекурсия',
    topics: ['t19'],
    desc: 'Кэширует вызовы f(a, b, m), чтобы рекурсия не зависла на двух кучах.',
    code: "from functools import lru_cache\n@lru_cache(None)"
  },
  {
    id: 'pm_any',
    name: 'any(h)',
    category: 'Рекурсия',
    topics: ['t19'],
    desc: 'Истина, если хотя бы один ход выигрывает (свой ход или ошибка в №19).',
    code: "h = [f(s + 1, m - 1), f(s * 2, m - 1)]\nreturn any(h)  # достаточно одного удачного хода"
  },
  {
    id: 'pm_all',
    name: 'all(h)',
    category: 'Рекурсия',
    topics: ['t19'],
    desc: 'Истина, если победа гарантирована при любом ответе соперника.',
    code: "h = [f(s + 1, m - 1), f(s * 2, m - 1)]\nreturn any(h) if m % 2 != 0 else all(h)"
  },

  // №24 — Обработка строк
  {
    id: 'pm_readline_strip',
    name: 'open().readline().strip()',
    category: 'Файлы .txt',
    topics: ['t24'],
    desc: 'Читает строку файла и убирает невидимый перенос \\n на конце.',
    code: "s = open('24_demo.txt').readline().strip()\nprint(len(s))"
  },
  {
    id: 'pm_isdigit',
    name: '.isdigit()',
    category: 'Строки',
    topics: ['t24'],
    desc: 'Проверяет, что символ является цифрой 0–9.',
    code: "if ch.isdigit() and cur != '0':\n    cur += ch"
  },
  {
    id: 'pm_slices',
    name: 's[l:r] и s[-1]',
    category: 'Строки',
    topics: ['t24'],
    desc: 'Срез окна подстроки и быстрый доступ к последнему символу.',
    code: "if cur and cur[-1] in '06789':\n    window = s[l:r + 1]"
  },

  // №26 — Буфер и очереди
  {
    id: 'pm_readlines',
    name: 'f.readlines()',
    category: 'Файлы .txt',
    topics: ['t26'],
    desc: 'Считывает все строки файла списком, пропуская заголовок [1:].',
    code: "with open('26_hall.txt') as f:\n    events = [tuple(map(int, l.split())) for l in f.readlines()[1:]]"
  },
  {
    id: 'pm_sort_key',
    name: '.sort(key=lambda x: (x[1], x[0]))',
    category: 'Сортировка',
    topics: ['t26'],
    desc: 'Сортирует заявки по времени окончания, при равенстве — по старту.',
    code: "events.sort(key=lambda x: (x[1], x[0]))\npicked = [events[0]]"
  },
  {
    id: 'pm_neg_idx',
    name: 'picked[-2]',
    category: 'Сортировка',
    topics: ['t26'],
    desc: 'Достаёт предпоследний слот для замены последнего во 2-м вопросе №26.',
    code: "prev_end = picked[-2][1]\nmax_start = max(st for st, en in events if st >= prev_end)"
  },

  // №27 — Кластеризация и файлы B
  {
    id: 'pm_replace_comma',
    name: ".replace(',', '.')",
    category: 'Файлы .txt',
    topics: ['t27'],
    desc: 'Заменяет десятичную запятую из Excel/ФИПИ на точку до float().',
    code: "raw = line.replace(',', '.').split()\nx, y = float(raw[0]), float(raw[1])"
  },
  {
    id: 'pm_map_float',
    name: 'map(float, ...)',
    category: 'Геометрия и числа',
    topics: ['t27'],
    desc: 'Преобразует координаты из строки файла в числа float за один вызов.',
    code: "pts = [tuple(map(float, l.replace(',', '.').split()))\n       for l in open('27_A_demo.txt')]"
  },
  {
    id: 'pm_hypot',
    name: 'math.hypot(dx, dy)',
    category: 'Геометрия и числа',
    topics: ['t27'],
    desc: 'Точное и быстрое евклидово расстояние между двумя точками.',
    code: "from math import hypot\nd = hypot(p[0] - q[0], p[1] - q[1])"
  },
  {
    id: 'pm_int_trunc',
    name: 'int(x * 10000)',
    category: 'Геометрия и числа',
    topics: ['t27'],
    desc: 'Отбрасывает дробную часть по правилам ФИПИ (не округляет как round).',
    code: "px, py = 4.37218, 6.19046\nprint(int(px * 10000), int(py * 10000))"
  }
];

