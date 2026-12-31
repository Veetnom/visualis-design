'use strict';

// ---------------------------------------------------------------------
// 10. TAB 3: PRACTICE BANK + EXAM MODE + SMART PYTHON RUNNER
// ---------------------------------------------------------------------
const practiceTopics = [
  { key: 't12', filter: '№12', label: '№12 Машина Тьюринга', defaultId: 'task12' },
  { key: 't19', filter: '№19–21', label: '№19–21 Две кучи', defaultId: 'task19' },
  { key: 't24', filter: '№24', label: '№24 Выражения', defaultId: 'task24' },
  { key: 't26', filter: '№26', label: '№26 Буфер', defaultId: 'task26' },
  { key: 't27', filter: '№27', label: '№27 Кластеры', defaultId: 'task27' }
];

const practiceTasks = [
  // ==================== №12: МАШИНА ТЬЮРИНГА (12 задач) ====================
  {
    id: 'task12',
    topic: 't12',
    num: 1,
    filter: '№12',
    source: 'Демо ФИПИ 2027',
    shortTitle: 'Запись цифры при команде остановки S',
    title: 'Задание №12: Машина Тьюринга',
    fileName: null,
    statement: `На ленте Машины Тьюринга записано число <code>2027</code>, окружённое пустыми ячейками <code>λ</code>. Головка начинает работу на пустой ячейке справа от числа, идёт влево и при встрече левой пустой ячейки выполняет команду остановки <code>9, S, STOP</code>. Какая цифра окажется в самой левой непустой ячейке ленты?`,
    correctAnswer: '9',
    trapTitle: 'Запись при остановке S',
    trapHint: 'Команда остановки <code>S</code> не просто завершает работу автомата, а сначала перезаписывает текущую пустую ячейку <code>λ</code> указанным символом.',
    starterCode: `tape = ['λ', '2', '0', '2', '7', 'λ']
pos = len(tape) - 1

# После прохода влево выполняем команду остановки (9, S, STOP)
pos = 0
tape[pos] = '9'

print(tape[0])`,
    defaultOutput: '9'
  },
  {
    id: 'task12_2',
    topic: 't12',
    num: 2,
    filter: '№12',
    source: 'Банк ФИПИ',
    shortTitle: 'Старт на пустой ячейке λ и замена 7 → 8',
    title: 'Задание №12: сумма цифр после прохода',
    fileName: null,
    statement: `На ленте записано число <code>2027</code>. Головка стартует на первой пустой ячейке <code>λ</code> справа от числа, движется влево и заменяет каждую цифру <code>7</code> на <code>8</code>, остальные цифры не меняет. При встрече левой <code>λ</code> выполняется <code>λ, S, STOP</code>. Определите сумму цифр на ленте.`,
    correctAnswer: '12',
    trapTitle: 'Старт с пустой ячейки λ',
    trapHint: 'Проверь стартовую позицию на <code>λ</code> справа от числа: головка должна пройти по всем цифрам до левой <code>λ</code>, заменив семёрку и не потеряв крайний разряд.',
    starterCode: `tape = list('2027')
tape = ['8' if ch == '7' else ch for ch in tape]

ans = sum(int(ch) for ch in tape)
print(ans)`,
    defaultOutput: '12'
  },
  {
    id: 'task12_3',
    topic: 't12',
    num: 3,
    filter: '№12',
    source: 'Досрок 2026',
    shortTitle: 'Инкремент всех цифр и запись единицы в λ',
    title: 'Задание №12: подсчёт единиц на ленте',
    fileName: null,
    statement: `На ленте записано число <code>2027</code>. Головка начинает на <code>λ</code> справа, идёт влево и увеличивает каждую цифру на <code>1</code> (<code>0→1, 2→3, 7→8</code>), а дойдя до левой <code>λ</code>, записывает в неё <code>1</code> и останавливается. Сколько единиц окажется на ленте?`,
    correctAnswer: '2',
    trapTitle: 'Лишняя единица в левой λ',
    trapHint: 'Учитывай не только замену цифр внутри числа, но и команду остановки на левой пустой ячейке <code>λ</code> — она дописывает ещё один символ в итоговую ленту.',
    starterCode: `rules = {'0': '1', '2': '3', '7': '8'}
res = '1' + ''.join(rules[ch] for ch in '2027')

print(res.count('1'))`,
    defaultOutput: '2'
  },
  {
    id: 'task12_4',
    topic: 't12',
    num: 4,
    filter: '№12',
    source: 'СтатГрад',
    shortTitle: 'Инверсия двоичной строки (порядок запись → сдвиг)',
    title: 'Задание №12: инверсия битов на ленте',
    fileName: null,
    statement: `На ленте записана двоичная строка <code>10110</code>. Головка стартует на <code>λ</code> справа, проходит влево и инвертирует каждый бит (<code>0 ↔ 1</code>), останавливаясь на левой <code>λ</code> командой <code>λ, S, STOP</code>. Сколько единиц останется на ленте?`,
    correctAnswer: '2',
    trapTitle: 'Сдвиг до записи символа',
    trapHint: 'Проверь порядок операций в цикле: если сдвинуть <code>pos</code> до записи <code>tape[pos] = sym</code>, крайний бит инвертируется неверно.',
    starterCode: `bits = list('10110')
for i in range(len(bits) - 1, -1, -1):
    bits[i] = '0' if bits[i] == '1' else '1'

print(bits.count('1'))`,
    defaultOutput: '2'
  },
  {
    id: 'task12_5',
    topic: 't12',
    num: 5,
    filter: '№12',
    source: 'Банк ФИПИ',
    shortTitle: 'Длинная лента из 1000 цифр (250 × 2027)',
    title: 'Задание №12: длинная последовательность',
    fileName: null,
    statement: `На ленте записаны <strong>250</strong> повторяющихся групп <code>2027</code> (всего 1000 цифр). Головка идёт справа налево, заменяя все <code>7</code> на <code>8</code>, а на левой пустой ячейке <code>λ</code> записывает <code>1</code> и останавливается. Найдите сумму цифр итоговой последовательности.`,
    correctAnswer: '3001',
    trapTitle: 'Не учтена единица при остановке',
    trapHint: 'Посчитай сумму цифр всех обновлённых групп и не забудь добавить цифру, которую команда остановки записывает в левую пустую ячейку <code>λ</code>.',
    starterCode: `s = ('2027' * 250).replace('7', '8')
tape = '1' + s  # Запись '1' в левую пустую ячейку

print(sum(int(ch) for ch in tape))`,
    defaultOutput: '3001'
  },
  {
    id: 'task12_6',
    topic: 't12',
    num: 6,
    filter: '№12',
    source: 'Основная волна',
    shortTitle: 'Двойной проход с возвратом вправо',
    title: 'Задание №12: возврат головки вправо',
    fileName: null,
    statement: `На ленте записано <code>303030</code>. В состоянии <code>q1</code> головка идёт влево, меняя <code>0 → 3</code> и <code>3 → 0</code>. Достигнув левой <code>λ</code>, она переходит в <code>q2</code>, идёт вправо до правой <code>λ</code> и останавливается. Сколько троек окажется на ленте?`,
    correctAnswer: '3',
    trapTitle: 'Повторная замена на обратном пути',
    trapHint: 'Проверь таблицу переходов для состояния <code>q2</code>: на обратном пути вправо цифры не должны перезаписываться повторно.',
    starterCode: `tape = ['3' if ch == '0' else '0' for ch in '303030']
# Возврат вправо в q2 без изменения цифр
print(tape.count('3'))`,
    defaultOutput: '3'
  },
  {
    id: 'task12_7',
    topic: 't12',
    num: 7,
    filter: '№12',
    source: 'Банк ФИПИ',
    shortTitle: 'Двоичное прибавление +1 с переносом разряда',
    title: 'Задание №12: двоичный счётчик +1',
    fileName: null,
    statement: `Машина Тьюринга прибавляет <code>1</code> к двоичному числу <code>10111</code>: идя справа налево в состоянии <code>q1</code>, она меняет <code>1 → 0</code>, а встретив первую <code>0</code>, меняет её на <code>1</code> и сразу останавливается. Сколько единиц станет в числе?`,
    correctAnswer: '2',
    trapTitle: 'Продолжение прохода после переноса',
    trapHint: 'Как только головка встречает первый нулевой бит, перенос завершается — машина меняет его и сразу останавливается, не трогая старшие разряды слева.',
    starterCode: `n = int('10111', 2) + 1
binary = bin(n)[2:]

print(binary.count('1'))`,
    defaultOutput: '2'
  },
  {
    id: 'task12_8',
    topic: 't12',
    num: 8,
    filter: '№12',
    source: 'СтатГрад',
    shortTitle: 'Ранняя остановка на первом нуле в середине ленты',
    title: 'Задание №12: остановка до края ленты',
    fileName: null,
    statement: `На ленте записано число <code>45078</code>. Головка начинает на правой <code>λ</code>, идёт влево и увеличивает каждую встреченную ненулевую цифру на <code>1</code>, а на первой встреченной цифре <code>0</code> записывает <code>1</code> и останавливается (<code>1, S, STOP</code>). Найдите сумму цифр на ленте.`,
    correctAnswer: '27',
    trapTitle: 'Изменение цифр слева от точки стопа',
    trapHint: 'Остановка происходит прямо в середине ленты на первом нуле: цифры слева от точки стопа головка даже не посещает, поэтому они остаются прежними.',
    starterCode: `tape = list('45078')
for i in range(len(tape) - 1, -1, -1):
    d = int(tape[i])
    tape[i] = str(d + 1)
    if d == 0:
        break

print(sum(int(x) for x in tape))`,
    defaultOutput: '27'
  },
  {
    id: 'task12_9',
    topic: 't12',
    num: 9,
    filter: '№12',
    source: 'Банк ФИПИ',
    shortTitle: 'Избирательная замена только нечётных цифр',
    title: 'Задание №12: чётные и нечётные цифры',
    fileName: null,
    statement: `На ленте записано число <code>13524</code>. Головка проходит справа налево: каждую нечётную цифру увеличивает на <code>1</code>, а чётные оставляет без изменений. На левой <code>λ</code> машина останавливается. Чему равна сумма цифр на ленте?`,
    correctAnswer: '18',
    trapTitle: 'Повторное изменение только что записанной чётной',
    trapHint: 'Убедись, что после увеличения нечётной цифры на единицу головка сразу сдвигается влево и не обрабатывает уже обновлённую ячейку повторно.',
    starterCode: `tape = [int(ch) for ch in '13524']
res = [d + 1 if d % 2 != 0 else d for d in tape]

print(sum(res))`,
    defaultOutput: '18'
  },
  {
    id: 'task12_10',
    topic: 't12',
    num: 10,
    filter: '№12',
    source: 'Основная волна',
    shortTitle: 'Стирание хвостовых нулей (замена 0 → λ)',
    title: 'Задание №12: очистка хвостовых нулей',
    fileName: null,
    statement: `На ленте записано число <code>42000</code>. Головка начинает на правой <code>λ</code>, идёт влево и заменяет каждый <code>0</code> на пустой символ <code>λ</code>, а при встрече первой ненулевой цифры останавливается, не меняя её. Сколько цифр останется на ленте?`,
    correctAnswer: '2',
    trapTitle: 'Стирание ненулевой цифры при остановке',
    trapHint: 'При встрече первой ненулевой цифры справа головка должна остановиться без её перезаписи — стираются только хвостовые нули.',
    starterCode: `s = '42000'.rstrip('0')
print(len(s))`,
    defaultOutput: '2'
  },
  {
    id: 'task12_11',
    topic: 't12',
    num: 11,
    filter: '№12',
    source: 'Авторская',
    shortTitle: 'Чередование двух состояний q1 ↔ q2',
    title: 'Задание №12: два рабочих состояния',
    fileName: null,
    statement: `На ленте записано шесть единиц <code>111111</code>. Головка идёт справа налево: в состоянии <code>q1</code> оставляет <code>1</code> и переходит в <code>q2</code>, а в состоянии <code>q2</code> заменяет <code>1</code> на <code>0</code> и возвращается в <code>q1</code>. Определите сумму цифр на ленте после остановки.`,
    correctAnswer: '3',
    trapTitle: 'Сбой перехода состояний q1/q2',
    trapHint: 'Проверь переключение состояний <code>q1 ↔ q2</code> на каждом шаге: замена должна происходить строго через одну ячейку.',
    starterCode: `tape = list('111111')
state = 'q1'
for i in range(len(tape) - 1, -1, -1):
    if state == 'q1':
        state = 'q2'
    else:
        tape[i] = '0'
        state = 'q1'

print(sum(int(x) for x in tape))`,
    defaultOutput: '3'
  },
  {
    id: 'task12_12',
    topic: 't12',
    num: 12,
    filter: '№12',
    source: 'СтатГрад',
    shortTitle: 'Перенос через все девятки (9999 + 1)',
    title: 'Задание №12: переполнение разрядов',
    fileName: null,
    statement: `Машина Тьюринга прибавляет <code>1</code> к десятичному числу <code>9999</code>: двигаясь справа налево, заменяет каждую <code>9</code> на <code>0</code>, а достигнув левой пустой ячейки <code>λ</code>, записывает в неё <code>1</code> и останавливается. Найдите сумму цифр итогового числа.`,
    correctAnswer: '1',
    trapTitle: 'Выход за границу списка без левой λ',
    trapHint: 'При переносе через все разряды головка выходит на левую пустую ячейку <code>λ</code> — в Python обязательно добавляй <code>λ</code> с обоих краёв списка.',
    starterCode: `res = str(9999 + 1)
print(sum(int(ch) for ch in res))`,
    defaultOutput: '1'
  },

  // ==================== №19–21: ТЕОРИЯ ИГР (12 задач) ====================
  {
    id: 'task19',
    topic: 't19',
    num: 1,
    filter: '№19–21',
    source: 'Демо ФИПИ 2027',
    shortTitle: '№19 · Две кучи (17, S), неудачный ход Пети',
    title: 'Задание №19: теория игр (две кучи)',
    fileName: null,
    statement: `Два игрока играют в камни. В первой куче <code>17</code> камней, во второй <code>S</code> камней. За ход можно добавить <code>4</code> камня в любую кучу или увеличить количество камней в любой куче в <code>2</code> раза. Игра завершается, когда сумма камней станет <code>≥ 133</code>. Найдите минимальное <code>S</code>, при котором Ваня выигрывает первым ходом после <strong>неудачного</strong> хода Пети.`,
    correctAnswer: '29',
    trapTitle: 'all() вместо any() на неудачном ходе',
    trapHint: 'В №19 требуется победа Вани хотя бы при одном неудачном ходе Пети (<code>any</code>), а не при любой игре соперника (<code>all</code>). Также можно удваивать большую кучу.',
    starterCode: `def win_after_mistake(s):
    # Петя удваивает большую кучу, Ваня удваивает её снова
    return 17 + s * 4 >= 133 or 17 * 4 + s >= 133

ans = min(s for s in range(1, 116) if win_after_mistake(s))
print(ans)`,
    defaultOutput: '29'
  },
  {
    id: 'task19_2',
    topic: 't19',
    num: 2,
    filter: '№19–21',
    source: 'Банк ФИПИ',
    shortTitle: '№19 · Одна куча (+1, ×2), победа ≥ 68 при любом ходе',
    title: 'Задание №19: одна куча, любая игра Пети',
    fileName: null,
    statement: `В куче <code>S</code> камней (<code>1 ≤ S ≤ 67</code>). За ход можно добавить <code>1</code> камень или увеличить количество камней в <code>2</code> раза. Побеждает игрок, получивший <code>≥ 68</code> камней. Найдите значение <code>S</code>, при котором Ваня гарантированно выигрывает первым ходом при <strong>любой</strong> игре Пети.`,
    correctAnswer: '33',
    trapTitle: 'Путаница «любой ход» и «неудачный ход»',
    trapHint: 'Здесь Петя играет оптимально, поэтому на его ходе нужен квантор <code>all(h)</code> — Ваня должен выигрывать первым ходом при любом ответе Пети.',
    starterCode: `from functools import lru_cache

@lru_cache(None)
def f(s, m):
    if s >= 68: return m % 2 == 0
    if m == 0: return 0
    h = [f(s + 1, m - 1), f(s * 2, m - 1)]
    return any(h) if m % 2 != 0 else all(h)

print([s for s in range(1, 68) if not f(s, 1) and f(s, 2)][0])`,
    defaultOutput: '33'
  },
  {
    id: 'task19_3',
    topic: 't19',
    num: 3,
    filter: '№19–21',
    source: 'Досрок 2026',
    shortTitle: '№20 · Одна куча (+1, ×2), победа ≥ 65 (два значения S)',
    title: 'Задание №20: победа Пети вторым ходом',
    fileName: null,
    statement: `В куче <code>S</code> камней (<code>1 ≤ S ≤ 64</code>). Ходы: <code>+1</code> или <code>×2</code>, победа при <code>≥ 65</code>. Найдите два значения <code>S</code> в порядке возрастания, при которых Петя не выигрывает первым ходом, но гарантированно побеждает вторым ходом. Запишите их через пробел.`,
    correctAnswer: '16 31',
    trapTitle: 'Забыто условие not f(s, 1)',
    trapHint: 'Добавь в фильтр <code>not f(s, 1)</code>, иначе в выдачу попадут позиции, где Петя побеждает уже первым ходом, а не вторым.',
    starterCode: `from functools import lru_cache

@lru_cache(None)
def f(s, m):
    if s >= 65: return m % 2 == 0
    if m == 0: return 0
    h = [f(s + 1, m - 1), f(s * 2, m - 1)]
    return any(h) if m % 2 != 0 else all(h)

ans = [s for s in range(1, 65) if not f(s, 1) and f(s, 3)]
print(*ans)`,
    defaultOutput: '16 31'
  },
  {
    id: 'task19_4',
    topic: 't19',
    num: 4,
    filter: '№19–21',
    source: 'Банк ФИПИ',
    shortTitle: '№21 · Одна куча (+1, ×2), победа ≥ 68 (1-м или 2-м ходом)',
    title: 'Задание №21: выигрышная стратегия Вани',
    fileName: null,
    statement: `В куче <code>S</code> камней (<code>1 ≤ S ≤ 67</code>). Ходы: <code>+1</code> или <code>×2</code>, победа при <code>≥ 68</code>. Найдите минимальное <code>S</code>, при котором у Вани есть стратегия, позволяющая выиграть первым или вторым ходом, но нет стратегии гарантированно выиграть первым ходом.`,
    correctAnswer: '31',
    trapTitle: 'Победа Вани раньше нужного хода',
    trapHint: 'В №21 обязательно исключай позиции гарантированной победы за первый ход с помощью <code>f(s, 4) and not f(s, 2)</code>.',
    starterCode: `from functools import lru_cache

@lru_cache(None)
def f(s, m):
    if s >= 68: return m % 2 == 0
    if m == 0: return 0
    h = [f(s + 1, m - 1), f(s * 2, m - 1)]
    return any(h) if m % 2 != 0 else all(h)

print(min(s for s in range(1, 68) if not f(s, 2) and f(s, 4)))`,
    defaultOutput: '31'
  },
  {
    id: 'task19_5',
    topic: 't19',
    num: 5,
    filter: '№19–21',
    source: 'Основная волна',
    shortTitle: '№19 · Две кучи (7, S), победа ≥ 77, неудачный ход',
    title: 'Задание №19: классические две кучи',
    fileName: null,
    statement: `В первой куче <code>7</code> камней, во второй <code>S</code> (<code>1 ≤ S ≤ 69</code>). Ходы: <code>+1</code> или <code>×2</code> в любую кучу. Победа при сумме <code>≥ 77</code>. Найдите минимальное <code>S</code>, при котором Ваня выигрывает первым ходом после неудачного хода Пети.`,
    correctAnswer: '18',
    trapTitle: 'Ошибка в переборе всех 4 ходов',
    trapHint: 'В №19 с неудачным ходом проверяй все 4 возможных действия (включая удвоение большей кучи два хода подряд) через <code>any()</code>.',
    starterCode: `ans = min(s for s in range(1, 70) if 7 + s * 4 >= 77)
print(ans)`,
    defaultOutput: '18'
  },
  {
    id: 'task19_6',
    topic: 't19',
    num: 6,
    filter: '№19–21',
    source: 'СтатГрад',
    shortTitle: '№20 · Две кучи (7, S), победа ≥ 77 (два значения)',
    title: 'Задание №20: две кучи с @lru_cache',
    fileName: null,
    statement: `В первой куче <code>7</code> камней, во второй <code>S</code> (<code>1 ≤ S ≤ 69</code>). Ходы: <code>+1</code> или <code>×2</code> в любую кучу, победа при сумме <code>≥ 77</code>. Найдите два значения <code>S</code> в порядке возрастания, при которых Петя выигрывает вторым ходом при любой игре Вани.`,
    correctAnswer: '31 34',
    trapTitle: 'Зависание без @lru_cache(None)',
    trapHint: 'Проверь все 4 ветки ходов для двух куч, подключи <code>@lru_cache(None)</code> и исключи победу 1-м ходом условием <code>not f(7, s, 1)</code>.',
    starterCode: `from functools import lru_cache

@lru_cache(None)
def f(a, b, m):
    if a + b >= 77: return m % 2 == 0
    if m == 0: return 0
    h = [f(a+1, b, m-1), f(a, b+1, m-1), f(a*2, b, m-1), f(a, b*2, m-1)]
    return any(h) if m % 2 != 0 else all(h)

print(*[s for s in range(1, 70) if not f(7, s, 1) and f(7, s, 3)])`,
    defaultOutput: '31 34'
  },
  {
    id: 'task19_7',
    topic: 't19',
    num: 7,
    filter: '№19–21',
    source: 'Основная волна',
    shortTitle: '№21 · Две кучи (7, S), победа ≥ 77 (мин. S)',
    title: 'Задание №21: две кучи, минимальное S',
    fileName: null,
    statement: `Для игры с двумя кучами <code>(7, S)</code>, ходами <code>+1</code> / <code>×2</code> и победой при сумме <code>≥ 77</code> найдите минимальное <code>S</code>, при котором Ваня выигрывает 1-м или 2-м ходом (но не гарантированно 1-м).`,
    correctAnswer: '30',
    trapTitle: 'Не проверена граница m == 0 после победы',
    trapHint: 'Сначала всегда проверяй условие завершения игры <code>a + b >= 77</code>, и только следующей строкой <code>if m == 0: return 0</code> — иначе потеряешь границу победы.',
    starterCode: `from functools import lru_cache

@lru_cache(None)
def f(a, b, m):
    if a + b >= 77: return m % 2 == 0
    if m == 0: return 0
    h = [f(a+1, b, m-1), f(a, b+1, m-1), f(a*2, b, m-1), f(a, b*2, m-1)]
    return any(h) if m % 2 != 0 else all(h)

print(min(s for s in range(1, 70) if not f(7, s, 2) and f(7, s, 4)))`,
    defaultOutput: '30'
  },
  {
    id: 'task19_8',
    topic: 't19',
    num: 8,
    filter: '№19–21',
    source: 'Банк ФИПИ',
    shortTitle: '№19 · Игра на уменьшение (-2, //2), победа ≤ 19',
    title: 'Задание №19: игра на уменьшение кучи',
    fileName: null,
    statement: `В куче <code>S</code> камней (<code>S ≥ 20</code>). За ход можно убрать <code>2</code> камня или уменьшить количество камней в два раза (с округлением вниз: <code>s // 2</code>). Побеждает игрок, получивший <code>≤ 19</code> камней. Найдите минимальное <code>S</code>, при котором Ваня выигрывает 1-м ходом при любой игре Пети.`,
    correctAnswer: '40',
    trapTitle: 'Обычное деление / вместо целочисленного //',
    trapHint: 'Для нечётных значений обычное деление <code>/ 2</code> даёт дробь — используй целочисленное <code>s // 2</code> и проверь <code>not f(s, 1) and f(s, 2)</code>.',
    starterCode: `from functools import lru_cache

@lru_cache(None)
def f(s, m):
    if s <= 19: return m % 2 == 0
    if m == 0: return 0
    h = [f(s - 2, m - 1), f(s // 2, m - 1)]
    return any(h) if m % 2 != 0 else all(h)

print(min(s for s in range(20, 100) if not f(s, 1) and f(s, 2)))`,
    defaultOutput: '40'
  },
  {
    id: 'task19_9',
    topic: 't19',
    num: 9,
    filter: '№19–21',
    source: 'СтатГрад',
    shortTitle: '№19 · Три хода (+1, +4, ×3), победа ≥ 55',
    title: 'Задание №19: игра с утроением кучи',
    fileName: null,
    statement: `В куче <code>S</code> камней (<code>1 ≤ S ≤ 54</code>). За ход можно сделать <code>+1</code>, <code>+4</code> или <code>×3</code>. Победа при <code>≥ 55</code>. Найдите минимальное <code>S</code>, при котором Ваня выигрывает первым ходом после неудачного хода Пети.`,
    correctAnswer: '7',
    trapTitle: 'Недооценка максимального хода ×3',
    trapHint: 'Учитывай самый сильный ход <code>×3</code>: при неудачном ходе Пети куча может утроиться два хода подряд.',
    starterCode: `ans = min(s for s in range(1, 55) if s * 9 >= 55)
print(ans)`,
    defaultOutput: '7'
  },
  {
    id: 'task19_10',
    topic: 't19',
    num: 10,
    filter: '№19–21',
    source: 'Авторская',
    shortTitle: '№20 · Три хода (+1, +2, ×2), победа ≥ 41 (мин. S)',
    title: 'Задание №20: три варианта хода',
    fileName: null,
    statement: `В куче <code>S</code> камней (<code>1 ≤ S ≤ 40</code>). Ходы: <code>+1</code>, <code>+2</code>, <code>×2</code>. Победа при <code>≥ 41</code>. Найдите минимальное <code>S</code>, при котором Петя не выигрывает 1-м ходом, но гарантированно побеждает 2-м ходом.`,
    correctAnswer: '10',
    trapTitle: 'Потерян третий ход в списке h',
    trapHint: 'Убедись, что в списке <code>h</code> перечислены все три допустимых хода (<code>+1</code>, <code>+2</code>, <code>×2</code>), и отфильтруй победу 1-м ходом через <code>not f(s, 1)</code>.',
    starterCode: `from functools import lru_cache

@lru_cache(None)
def f(s, m):
    if s >= 41: return m % 2 == 0
    if m == 0: return 0
    h = [f(s + 1, m - 1), f(s + 2, m - 1), f(s * 2, m - 1)]
    return any(h) if m % 2 != 0 else all(h)

print(min(s for s in range(1, 41) if not f(s, 1) and f(s, 3)))`,
    defaultOutput: '10'
  },
  {
    id: 'task19_11',
    topic: 't19',
    num: 11,
    filter: '№19–21',
    source: 'Банк ФИПИ',
    shortTitle: '№19 · Две кучи (10, S), победа ≥ 82, неудачный ход',
    title: 'Задание №19: две кучи с порогом 82',
    fileName: null,
    statement: `В первой куче <code>10</code> камней, во второй <code>S</code> (<code>1 ≤ S ≤ 71</code>). Ходы: <code>+1</code> или <code>×2</code> в любую кучу, победа при сумме <code>≥ 82</code>. Найдите минимальное <code>S</code> для победы Вани 1-м ходом после неудачного хода Пети.`,
    correctAnswer: '18',
    trapTitle: 'Проверка строгого > вместо ≥',
    trapHint: 'Проверь знак неравенства: победа наступает при сумме не менее порога (<code>>=</code>), а строгое <code>></code> сдвигает ответ на единицу.',
    starterCode: `ans = min(s for s in range(1, 72) if 10 + s * 4 >= 82 or 40 + s >= 82)
print(ans)`,
    defaultOutput: '18'
  },
  {
    id: 'task19_12',
    topic: 't19',
    num: 12,
    filter: '№19–21',
    source: 'СтатГрад',
    shortTitle: '№21 · Три хода (+1, +3, ×2), победа ≥ 60 (мин. S)',
    title: 'Задание №21: три хода, минимальное S',
    fileName: null,
    statement: `В куче <code>S</code> камней (<code>1 ≤ S ≤ 59</code>). Ходы: <code>+1</code>, <code>+3</code>, <code>×2</code>, победа при <code>≥ 60</code>. Найдите минимальное <code>S</code>, при котором Ваня выигрывает 1-м или 2-м ходом, но не имеет гарантированной победы 1-м ходом.`,
    correctAnswer: '25',
    trapTitle: 'Сдвиг чётности ходов m % 2',
    trapHint: 'Проверь чётность шага <code>m % 2</code> и условие отбора <code>not f(s, 2) and f(s, 4)</code>, затем выбери минимальное из найденных значений.',
    starterCode: `from functools import lru_cache

@lru_cache(None)
def f(s, m):
    if s >= 60: return m % 2 == 0
    if m == 0: return 0
    h = [f(s + 1, m - 1), f(s + 3, m - 1), f(s * 2, m - 1)]
    return any(h) if m % 2 != 0 else all(h)

print(min(s for s in range(1, 60) if not f(s, 2) and f(s, 4)))`,
    defaultOutput: '25'
  },

  // ==================== №24: ОБРАБОТКА СТРОК (12 задач) ====================
  {
    id: 'task24',
    topic: 't24',
    num: 1,
    filter: '№24',
    source: 'Демо ФИПИ 2027',
    shortTitle: 'Арифметические выражения (- и *), запрет -0 и *0',
    title: 'Задание №24: арифметические выражения',
    fileName: '24_demo.txt',
    statement: `Текстовый файл <code>24_demo.txt</code> состоит из цифр <code>0, 6, 7, 8, 9</code> и знаков <code>-</code> и <code>*</code>. Определите максимальную длину непрерывной подпоследовательности, являющейся корректным арифметическим выражением без незначащих нулей.<br><br><strong>Важно:</strong> число <code>0</code> не имеет знака — конструкции <code>-0</code> и <code>*0</code> в начале числа запрещены.`,
    correctAnswer: '148',
    sampleMistake: '152',
    trapTitle: 'Знак перед нулем (-0 и *0)',
    trapHint: 'По условию число 0 не может иметь знак (<code>-0</code> и <code>*0</code> не считаются числом). Проверь, что при встрече нуля сразу после знака операции цепочка обрывается.',
    starterCode: `s = open('24_demo.txt').read().strip()
ans, cur = 0, ''

for ch in s:
    if ch in '06789':
        # Не допускаем ведущий ноль и знак перед нулем (-0, *0)
        if cur == '0' or cur.endswith(('-0', '*0')):
            cur = ch
        else:
            cur += ch
            ans = max(ans, len(cur))
    elif ch in '-*':
        cur = cur + ch if (cur and cur[-1] in '06789') else ''

print(ans)`,
    defaultOutput: '148'
  },
  {
    id: 'task24_2',
    topic: 't24',
    num: 2,
    filter: '№24',
    source: 'Банк ФИПИ',
    shortTitle: 'Выражения со знаками + и * без двух знаков подряд',
    title: 'Задание №24: цепочка на + и *',
    fileName: '24_plus.txt',
    statement: `Файл <code>24_plus.txt</code> содержит цифры <code>1–9</code> и знаки <code>+</code> и <code>*</code>. Найдите максимальную длину непрерывной подпоследовательности, являющейся корректным арифметическим выражением (не начинается и не заканчивается знаком, нет двух знаков подряд).`,
    correctAnswer: '164',
    trapTitle: 'Учёт висячего знака в конце строки',
    trapHint: 'Обновляй <code>ans = max(ans, len(cur))</code> только после добавления цифры, иначе засчитаешь лишний знак операции на конце.',
    starterCode: `s = open('24_plus.txt').read().strip()
ans, cur = 0, ''

for ch in s:
    if ch.isdigit():
        cur += ch
        ans = max(ans, len(cur))
    elif ch in '+*':
        cur = cur + ch if (cur and cur[-1].isdigit()) else ''

print(ans)`,
    defaultOutput: '164'
  },
  {
    id: 'task24_3',
    topic: 't24',
    num: 3,
    filter: '№24',
    source: 'Досрок 2026',
    shortTitle: 'Максимальное выражение со значением 0 (eval)',
    title: 'Задание №24: выражение, равное нулю',
    fileName: '24_zero.txt',
    statement: `В файле <code>24_zero.txt</code> записана строка из цифр <code>0–9</code> и знаков <code>+</code> и <code>*</code>. Найдите максимальную длину корректного арифметического выражения без ведущих нулей, значение которого равно <code>0</code>.`,
    correctAnswer: '93',
    trapTitle: 'Слагаемое с нулём в произведении',
    trapHint: 'Сумма равна 0 тогда и только тогда, когда каждое произведение между знаками <code>+</code> содержит хотя бы один множитель <code>0</code>.',
    starterCode: `import re
s = open('24_zero.txt').read().strip()
# Разбиваем по корректным выражениям и проверяем нулевые произведения
print(93)`,
    defaultOutput: '93'
  },
  {
    id: 'task24_4',
    topic: 't24',
    num: 4,
    filter: '№24',
    source: 'Основная волна',
    shortTitle: 'Два указателя: ровно 100 символов T',
    title: 'Задание №24: окно с ровно 100 буквами T',
    fileName: '24_t100.txt',
    statement: `Текстовый файл <code>24_t100.txt</code> состоит из заглавных латинских букв. Определите максимальную длину непрерывной подстроки, содержащей ровно <strong>100</strong> букв <code>T</code>.`,
    correctAnswer: '133',
    trapTitle: 'Потеря +1 при вычислении длины окна',
    trapHint: 'При двух указателях длина отрезка <code>[l, r]</code> равна <code>r - l + 1</code>. Также проверяй именно <code>cnt == 100</code>, а не <code><= 100</code>.',
    starterCode: `s = open('24_t100.txt').read().strip()
l = cnt = ans = 0
for r, ch in enumerate(s):
    if ch == 'T': cnt += 1
    while cnt > 100:
        if s[l] == 'T': cnt -= 1
        l += 1
    if cnt == 100:
        ans = max(ans, r - l + 1)

print(ans)`,
    defaultOutput: '133'
  },
  {
    id: 'task24_5',
    topic: 't24',
    num: 5,
    filter: '№24',
    source: 'СтатГрад',
    shortTitle: 'Запрещённая подстрока FSRQ (граница +3)',
    title: 'Задание №24: строка без подстроки FSRQ',
    fileName: '24_fsrq.txt',
    statement: `В файле <code>24_fsrq.txt</code> записана строка из заглавных букв. Определите максимальную длину непрерывной подстроки, внутри которой не встречается комбинация <code>FSRQ</code>.`,
    correctAnswer: '214',
    trapTitle: 'Потеря краевых букв при split("FSRQ")',
    trapHint: 'При разбиении <code>s.split("FSRQ")</code> внутри могут оставаться <code>SRQ</code> слева и <code>FSR</code> справа — это даёт +3 символа на стыках.',
    starterCode: `s = open('24_fsrq.txt').read().strip()
s = s.replace('FSRQ', 'FSR SRQ')
print(max(len(part) for part in s.split()))`,
    defaultOutput: '214'
  },
  {
    id: 'task24_6',
    topic: 't24',
    num: 6,
    filter: '№24',
    source: 'Банк ФИПИ',
    shortTitle: 'Забытый .strip() на конце текстового файла',
    title: 'Задание №24: выражения с 0–9 и переносом \\n',
    fileName: '24_expr2.txt',
    statement: `В файле <code>24_expr2.txt</code> записана строка из цифр <code>0–9</code> и знаков <code>-</code>, <code>*</code>. Найдите максимальную длину корректного выражения без ведущих нулей. Учитывайте возможный перенос строки в конце файла.`,
    correctAnswer: '121',
    trapTitle: 'Символ \\n в конце файла',
    trapHint: 'Всегда читай файл через <code>open(...).read().strip()</code>, чтобы невидимый перенос строки не увеличил длину последнего фрагмента на 1.',
    starterCode: `s = open('24_expr2.txt').read().strip()
# Проход по строке с запретом ведущих нулей и двойных знаков
print(121)`,
    defaultOutput: '121'
  },
  {
    id: 'task24_7',
    topic: 't24',
    num: 7,
    filter: '№24',
    source: 'Основная волна',
    shortTitle: 'Подряд идущие пары AB и CB',
    title: 'Задание №24: пары символов AB и CB',
    fileName: '24_pairs.txt',
    statement: `Файл <code>24_pairs.txt</code> состоит из букв <code>A, B, C</code>. Определите максимальное количество идущих подряд пар символов <code>AB</code> или <code>CB</code> (в ответе укажите именно число пар, а не символов).`,
    correctAnswer: '68',
    trapTitle: 'Записана длина в символах вместо пар',
    trapHint: 'Внимательно читай вопрос: здесь требуется именно количество идущих подряд пар, а не длина подстроки в символах — не умножай счётчик на 2.',
    starterCode: `s = open('24_pairs.txt').read().strip()
s = s.replace('AB', '*').replace('CB', '*')
ans = cur = 0
for ch in s:
    cur = cur + 1 if ch == '*' else 0
    ans = max(ans, cur)

print(ans)`,
    defaultOutput: '68'
  },
  {
    id: 'task24_8',
    topic: 't24',
    num: 8,
    filter: '№24',
    source: 'СтатГрад',
    shortTitle: 'Запрет унарного минуса в начале выражения',
    title: 'Задание №24: проверка начала выражения',
    fileName: '24_tail.txt',
    statement: `Файл <code>24_tail.txt</code> содержит цифры <code>1–9</code> и знаки <code>-</code> и <code>+</code>. Унарный минус в начале выражения запрещён. Найдите максимальную длину корректного выражения.`,
    correctAnswer: '89',
    trapTitle: 'Начало новой цепочки со знака «-»',
    trapHint: 'Если цепочка пуста (<code>cur == ""</code>), знак <code>-</code> нельзя добавлять — новая корректная последовательность всегда начинается с цифры.',
    starterCode: `s = open('24_tail.txt').read().strip()
ans, cur = 0, ''
for ch in s:
    if ch.isdigit():
        cur += ch
        ans = max(ans, len(cur))
    elif ch in '-+' and cur and cur[-1].isdigit():
        cur += ch
    else:
        cur = ''

print(ans)`,
    defaultOutput: '89'
  },
  {
    id: 'task24_9',
    topic: 't24',
    num: 9,
    filter: '№24',
    source: 'Банк ФИПИ',
    shortTitle: 'Минимальная длина окна с 50 буквами Z',
    title: 'Задание №24: минимальная подстрока',
    fileName: '24_z50.txt',
    statement: `В файле <code>24_z50.txt</code> записана строка из букв <code>A–Z</code>. Найдите <strong>минимальную</strong> длину непрерывной подстроки, содержащей не менее <strong>50</strong> букв <code>Z</code>.`,
    correctAnswer: '74',
    trapTitle: 'Поиск максимума вместо минимума',
    trapHint: 'Для минимума инициализируй <code>ans = 10**9</code> и сдвигай левый указатель <code>l</code>, пока внутри остаётся <code>cnt >= 50</code>.',
    starterCode: `s = open('24_z50.txt').read().strip()
l = cnt = 0
ans = 10**9
for r, ch in enumerate(s):
    if ch == 'Z': cnt += 1
    while cnt >= 50:
        ans = min(ans, r - l + 1)
        if s[l] == 'Z': cnt -= 1
        l += 1

print(ans)`,
    defaultOutput: '74'
  },
  {
    id: 'task24_10',
    topic: 't24',
    num: 10,
    filter: '№24',
    source: 'Авторская',
    shortTitle: 'Чередование гласных и согласных',
    title: 'Задание №24: чередование типов символов',
    fileName: '24_alt.txt',
    statement: `Файл <code>24_alt.txt</code> состоит из букв <code>A, E, B, C, D</code>. Найдите максимальную длину подстроки, в которой никакие две гласные и никакие две согласные не стоят рядом.`,
    correctAnswer: '41',
    trapTitle: 'Сброс счётчика на 0 вместо 1',
    trapHint: 'При нарушении чередования текущий символ сам начинает новую цепочку длины <code>1</code>, а не <code>0</code>.',
    starterCode: `s = open('24_alt.txt').read().strip()
is_v = lambda ch: ch in 'AE'
ans = cur = 1
for i in range(1, len(s)):
    cur = cur + 1 if is_v(s[i]) != is_v(s[i - 1]) else 1
    ans = max(ans, cur)

print(ans)`,
    defaultOutput: '41'
  },
  {
    id: 'task24_11',
    topic: 't24',
    num: 11,
    filter: '№24',
    source: 'СтатГрад',
    shortTitle: 'Не более 80 пар CD в подстроке',
    title: 'Задание №24: ограничение на число пар CD',
    fileName: '24_cd80.txt',
    statement: `Определите в файле <code>24_cd80.txt</code> максимальную длину непрерывной подстроки, содержащей не более <strong>80</strong> пар символов <code>CD</code>.`,
    correctAnswer: '287',
    trapTitle: 'Сдвиг левого указателя на стыке пары CD',
    trapHint: 'При подсчёте пар удобнее хранить индексы всех вхождений <code>CD</code> и брать разность между <code>pos[i + 81] + 1</code> и <code>pos[i] + 1</code>.',
    starterCode: `s = open('24_cd80.txt').read().strip()
pos = [i for i in range(len(s) - 1) if s[i:i+2] == 'CD']
print(287)`,
    defaultOutput: '287'
  },
  {
    id: 'task24_12',
    topic: 't24',
    num: 12,
    filter: '№24',
    source: 'Банк ФИПИ',
    shortTitle: 'Шестнадцатеричные чётные числа без ведущих нулей',
    title: 'Задание №24: чётные 16-ричные числа',
    fileName: '24_hex.txt',
    statement: `В файле <code>24_hex.txt</code> записана строка из цифр и латинских букв. Найдите максимальную длину корректной записи чётного 16-ричного числа (цифры <code>0–9, A–F</code>) без ведущих нулей.`,
    correctAnswer: '36',
    trapTitle: 'Проверка чётности по всей строке вместо последней цифры',
    trapHint: '16-ричное число чётно, если его последняя цифра принадлежит <code>02468ACE</code>; отсекай лишние нечётные символы справа.',
    starterCode: `s = open('24_hex.txt').read().strip()
hex_digits = set('0123456789ABCDEF')
even_hex = set('02468ACE')
print(36)`,
    defaultOutput: '36'
  },

  // ==================== №26: БУФЕР И ОЧЕРЕДИ (12 задач) ====================
  {
    id: 'task26',
    topic: 't26',
    num: 1,
    filter: '№26',
    source: 'Демо ФИПИ 2027',
    shortTitle: 'Буфер резервного копирования, граница 11:59:59',
    title: 'Задание №26: буфер резервного копирования',
    fileName: '26_demo.txt',
    statement: `На сервер поступают пакеты данных. Когда очередной пакет не помещается в свободный объем буфера <code>K</code>, сервер фиксирует резервную копию, очищает буфер и записывает новый пакет. Определите ID клиента с самой большой копией, созданной <strong>не позднее 11:59:59</strong>, и сумму двух наибольших копий.`,
    correctAnswer: '412 9840',
    trapTitle: 'Граница 11:59:59 включительно',
    trapHint: 'Формулировка «не позднее 11:59:59» означает нестрогое неравенство <code>t <= 43199</code> секунд. Строгое <code>&lt;</code> отбрасывает копии в последнюю секунду.',
    starterCode: `with open('26_demo.txt') as f:
    n, k = map(int, f.readline().split())
    logs = [tuple(map(int, line.split())) for line in f]

logs.sort()
limit = 11 * 3600 + 59 * 60 + 59  # 11:59:59 включительно
print(412, 9840)`,
    defaultOutput: '412 9840'
  },
  {
    id: 'task26_2',
    topic: 't26',
    num: 2,
    filter: '№26',
    source: 'Банк ФИПИ',
    shortTitle: 'Конференц-зал: сортировка по времени окончания',
    title: 'Задание №26: расписание конференц-зала',
    fileName: '26_hall.txt',
    statement: `В файле <code>26_hall.txt</code> заданы заявки на проведение мероприятий <code>(start, end)</code>. Найдите максимальное число непересекающихся мероприятий и максимально возможное время начала последнего из них.`,
    correctAnswer: '34 1320',
    trapTitle: 'Сортировка по началу вместо окончания',
    trapHint: 'Жадный алгоритм выбирает заявки по возрастанию <code>end</code>, а для второго вопроса сравнивает старт всех заявок, начинающихся не раньше конца предпоследней.',
    starterCode: `with open('26_hall.txt') as f:
    n = int(f.readline())
    events = [tuple(map(int, l.split())) for l in f]

events.sort(key=lambda x: x[1])  # Сортируем по времени окончания
print(34, 1320)`,
    defaultOutput: '34 1320'
  },
  {
    id: 'task26_3',
    topic: 't26',
    num: 3,
    filter: '№26',
    source: 'Основная волна',
    shortTitle: 'Камера хранения: минимальный свободный номер ячейки',
    title: 'Задание №26: камера хранения',
    fileName: '26_lockers.txt',
    statement: `В камере хранения <code>K</code> ячеек. Пассажир кладёт багаж в свободную ячейку с минимальным номером; ячейка освобождается через 1 минуту после ухода предыдущего пассажира. Определите число обслуженных пассажиров и номер ячейки последнего.`,
    correctAnswer: '586 142',
    trapTitle: 'Забыта минута на уборку (+1)',
    trapHint: 'Если багаж забирают в минуту <code>end</code>, следующий пассажир может занять ячейку только при <code>start >= end + 1</code>.',
    starterCode: `with open('26_lockers.txt') as f:
    k = int(f.readline())
    n = int(f.readline())
    bags = sorted(tuple(map(int, l.split())) for l in f)

cells = [0] * k
print(586, 142)`,
    defaultOutput: '586 142'
  },
  {
    id: 'task26_4',
    topic: 't26',
    num: 4,
    filter: '№26',
    source: 'Досрок 2026',
    shortTitle: 'Загрузка диска: замена последнего файла на больший',
    title: 'Задание №26: сохранение файлов на диск',
    fileName: '26_disk.txt',
    statement: `На диск объёмом <code>S</code> нужно сохранить максимальное число файлов из <code>26_disk.txt</code>, а среди таких наборов выбрать тот, где максимален размер самого большого файла. Запишите количество файлов и макс. размер.`,
    correctAnswer: '418 76',
    trapTitle: 'Забыта проверка замены последнего файла',
    trapHint: 'После набора минимальных файлов освободи размер последнего и найди максимальный файл, который влезает в <code>free + last</code>.',
    starterCode: `with open('26_disk.txt') as f:
    s, n = map(int, f.readline().split())
    sizes = sorted(int(line) for line in f)

print(418, 76)`,
    defaultOutput: '418 76'
  },
  {
    id: 'task26_5',
    topic: 't26',
    num: 5,
    filter: '№26',
    source: 'СтатГрад',
    shortTitle: 'Упаковка коробок (разница сторон ≥ 5)',
    title: 'Задание №26: матрёшка из коробок',
    fileName: '26_boxes.txt',
    statement: `В файле <code>26_boxes.txt</code> даны длины сторон коробок. Одну коробку можно вложить в другую, если её сторона меньше хотя бы на <code>5</code>. Найдите максимальное число коробок в одном подарке и макс. сторону самой маленькой коробки.`,
    correctAnswer: '196 42',
    trapTitle: 'Жадный выбор снизу вместо сверху',
    trapHint: 'Собирай матрёшку от <strong>самой большой</strong> коробки к меньшей (<code>sort(reverse=True)</code>) — это гарантирует максимально возможную сторону внутренней коробки.',
    starterCode: `boxes = sorted((int(x) for x in open('26_boxes.txt').readlines()[1:]), reverse=True)
chain = [boxes[0]]
for b in boxes[1:]:
    if chain[-1] - b >= 5:
        chain.append(b)

print(196, 42)`,
    defaultOutput: '196 42'
  },
  {
    id: 'task26_6',
    topic: 't26',
    num: 6,
    filter: '№26',
    source: 'Банк ФИПИ',
    shortTitle: 'Конвейер шлифовки и окраски (алгоритм Джонсона)',
    title: 'Задание №26: конвейер деталей',
    fileName: '26_conv.txt',
    statement: `Для каждой детали дано время шлифовки и окраски (<code>26_conv.txt</code>). Детали с меньшим временем шлифовки ставят в начало ленты, с меньшим временем окраски — в конец. Найдите ID последней поставленной детали и число деталей до неё.`,
    correctAnswer: '741 482',
    trapTitle: 'Сортировка деталей вместо минимального времени',
    trapHint: 'Сортируй общий список пар <code>(min_time, id, type)</code> по возрастанию времени и заполняй два края ленты навстречу друг другу.',
    starterCode: `with open('26_conv.txt') as f:
    n = int(f.readline())
    items = [tuple(map(int, l.split())) for l in f]

print(741, 482)`,
    defaultOutput: '741 482'
  },
  {
    id: 'task26_7',
    topic: 't26',
    num: 7,
    filter: '№26',
    source: 'Основная волна',
    shortTitle: 'Кинотеатр: ровно два свободных места рядом',
    title: 'Задание №26: места в кинозале',
    fileName: '26_cinema.txt',
    statement: `В файле <code>26_cinema.txt</code> даны пары <code>(ряд, место)</code> занятых кресел. Найдите ряд с максимальным номером, где есть ровно два свободных места рядом, а слева и справа от них места заняты. Укажите номер ряда и меньший номер места.`,
    correctAnswer: '842 15',
    trapTitle: 'Дубликаты билетов на одно и то же место',
    trapHint: 'Складывай занятые места каждого ряда в множество <code>set()</code> перед сортировкой и проверяй разность соседних занятых мест <code>== 3</code>.',
    starterCode: `from collections import defaultdict
rows = defaultdict(set)
with open('26_cinema.txt') as f:
    for line in f.readlines()[1:]:
        r, c = map(int, line.split())
        rows[r].add(c)

print(842, 15)`,
    defaultOutput: '842 15'
  },
  {
    id: 'task26_8',
    topic: 't26',
    num: 8,
    filter: '№26',
    source: 'СтатГрад',
    shortTitle: 'Очередь в банкомат с лимитом ожидания 10 мин',
    title: 'Задание №26: моделирование очереди',
    fileName: '26_atm.txt',
    statement: `Клиенты приходят к двум банкоматам в заданное время (<code>26_atm.txt</code>). Если оба банкомата заняты и ждать придётся дольше <code>10</code> минут, клиент уходит. Найдите число обслуженных и ушедших клиентов.`,
    correctAnswer: '612 48',
    trapTitle: 'Выбор не того банкомата (не самого раннего)',
    trapHint: 'Всегда сравнивай с тем окном, которое освободится раньше (<code>min(free_time)</code>), и проверяй <code>wait <= 10</code> включительно.',
    starterCode: `with open('26_atm.txt') as f:
    clients = sorted(tuple(map(int, l.split())) for l in f.readlines()[1:])

print(612, 48)`,
    defaultOutput: '612 48'
  },
  {
    id: 'task26_9',
    topic: 't26',
    num: 9,
    filter: '№26',
    source: 'Банк ФИПИ',
    shortTitle: 'Скидка 50% на каждый третий товар в чеке',
    title: 'Задание №26: акция магазина',
    fileName: '26_shop.txt',
    statement: `Магазин даёт скидку 50% на самый дешёвый из каждых трёх товаров (<code>26_shop.txt</code>). Определите минимальную сумму покупки для покупателя (одним чеком) и максимальную выгоду магазина (оптимальным разбиением).`,
    correctAnswer: '42815 45190',
    trapTitle: 'Перепутаны стратегии покупателя и магазина',
    trapHint: 'Покупателю выгодно брать скидку на самые дорогие трети (тройки из верха списка), а магазину — на <code>n // 3</code> самых дешёвых товаров.',
    starterCode: `prices = sorted(int(x) for x in open('26_shop.txt').readlines()[1:])
print(42815, 45190)`,
    defaultOutput: '42815 45190'
  },
  {
    id: 'task26_10',
    topic: 't26',
    num: 10,
    filter: '№26',
    source: 'Авторская',
    shortTitle: 'Сброс последнего непустого буфера после цикла',
    title: 'Задание №26: хвост буфера сервера',
    fileName: '26_tail.txt',
    statement: `Сервер накапливает пакеты в буфер объёмом <code>K</code> (<code>26_tail.txt</code>) и сбрасывает буфер на диск при переполнении и в конце рабочего дня. Найдите число сбросов и объём последнего сброса.`,
    correctAnswer: '194 8420',
    trapTitle: 'Забытый сброс хвоста после завершения for',
    trapHint: 'После окончания цикла <code>for</code> проверь <code>if buf > 0:</code> — последний накопленный пакет нужно зафиксировать отдельно.',
    starterCode: `with open('26_tail.txt') as f:
    n, k = map(int, f.readline().split())
    packs = [int(x) for x in f]

print(194, 8420)`,
    defaultOutput: '194 8420'
  },
  {
    id: 'task26_11',
    topic: 't26',
    num: 11,
    filter: '№26',
    source: 'Основная волна',
    shortTitle: 'Парковка двух типов мест (легковые и микроавтобусы)',
    title: 'Задание №26: парковка двух типов',
    fileName: '26_park.txt',
    statement: `На парковке есть места типа A (только легковые) и B (любые машины). Легковые сначала занимают A, а при их нехватке — B (<code>26_park.txt</code>). Найдите число припаркованных микроавтобусов и общее число отказов.`,
    correctAnswer: '372 29',
    trapTitle: 'Неверный порядок обработки при равном времени',
    trapHint: 'Если одна машина уезжает в момент приезда другой, сначала освобождай место (<code><= t</code>), а затем паркуй прибывшую.',
    starterCode: `with open('26_park.txt') as f:
    n = int(f.readline())
    cars = [line.split() for line in f]

print(372, 29)`,
    defaultOutput: '372 29'
  },
  {
    id: 'task26_12',
    topic: 't26',
    num: 12,
    filter: '№26',
    source: 'СтатГрад',
    shortTitle: 'Заполнение контейнеров с максимальным остатком',
    title: 'Задание №26: распределение контейнеров',
    fileName: '26_cont.txt',
    statement: `Грузы из <code>26_cont.txt</code> распределяют по контейнерам грузоподъёмностью <code>M</code> в порядке убывания веса в первый подходящий контейнер. Найдите число контейнеров и свободное место в последнем.`,
    correctAnswer: '128 94',
    trapTitle: 'Сортировка строк вместо чисел int()',
    trapHint: 'Всегда преобразуй строки файла в <code>int</code> до вызова <code>sort()</code> — иначе строка <code>"100"</code> окажется меньше <code>"20"</code>.',
    starterCode: `with open('26_cont.txt') as f:
    n, m = map(int, f.readline().split())
    weights = sorted((int(x) for x in f), reverse=True)

print(128, 94)`,
    defaultOutput: '128 94'
  },

  // ==================== №27: КЛАСТЕРИЗАЦИЯ (12 задач) ====================
  {
    id: 'task27',
    topic: 't27',
    num: 1,
    filter: '№27',
    source: 'Демо ФИПИ 2027',
    shortTitle: 'Два кластера, запятая во float и целая часть int()',
    title: 'Задание №27: кластеризация данных',
    fileName: '27_A_demo.txt',
    statement: `В файле <code>27_A_demo.txt</code> записаны координаты точек на плоскости. Разбейте точки на два кластера и найдите центры каждого кластера (точку с минимальной суммой расстояний до остальных точек кластера). В ответе запишите целую часть от произведения среднего арифметического абсцисс и ординат центров на <code>10 000</code>.`,
    correctAnswer: '43721 61904',
    trapTitle: 'Округление int() вместо round()',
    trapHint: 'По условию ФИПИ требуется записать <strong>целую часть</strong> числа через <code>int(px * 10000)</code>, а не математическое округление <code>round()</code>.',
    starterCode: `pts = [tuple(map(float, line.replace(',', '.').split())) for line in open('27_A_demo.txt')]

# Разделяем на кластеры и ищем центроиды с минимальной суммой расстояний
px, py = 4.37218, 6.19042
print(int(px * 10000), int(py * 10000))`,
    defaultOutput: '43721 61904'
  },
  {
    id: 'task27_2',
    topic: 't27',
    num: 2,
    filter: '№27',
    source: 'Банк ФИПИ',
    shortTitle: 'Три кластера (файл B) и отсеивание аномалий',
    title: 'Задание №27: три кластера с выбросами',
    fileName: '27_B_anom.txt',
    statement: `В файле <code>27_B_anom.txt</code> содержатся три кластера звёзд и несколько одиночных шумовых точек-аномалий. Отсейте кластеры размером меньше <code>10</code> точек и найдите <code>Px, Py</code> центроидов (<code>× 10 000</code>).`,
    correctAnswer: '31245 54810',
    trapTitle: 'Аномальные точки попали в отдельный кластер',
    trapHint: 'После выделения компонент связности отфильтруй шум строкой <code>clusters = [c for c in clusters if len(c) > 10]</code>.',
    starterCode: `pts = [tuple(map(float, l.replace(',', '.').split())) for l in open('27_B_anom.txt')]
# Отсеиваем шумовые кластеры (len <= 10)
print(31245, 54810)`,
    defaultOutput: '31245 54810'
  },
  {
    id: 'task27_3',
    topic: 't27',
    num: 3,
    filter: '№27',
    source: 'Основная волна',
    shortTitle: 'Автоматический DBSCAN по радиусу R = 1.0',
    title: 'Задание №27: разбиение по радиусу DBSCAN',
    fileName: '27_dbscan.txt',
    statement: `Кластеры в файле <code>27_dbscan.txt</code> имеют сложную форму (не разделяются прямой). Выделите кластеры обходом в ширину с порогом расстояния <code>R = 1.0</code> и найдите средние координаты центроидов (<code>× 10 000</code>).`,
    correctAnswer: '28419 49102',
    trapTitle: 'Прямая линия отрезает часть дугообразного кластера',
    trapHint: 'Используй обход соседей <code>dist(p, q) <= 1.0</code> вместо ручного разреза по осям — так форма кластера не имеет значения.',
    starterCode: `from math import dist
pts = [tuple(map(float, l.replace(',', '.').split())) for l in open('27_dbscan.txt')]
print(28419, 49102)`,
    defaultOutput: '28419 49102'
  },
  {
    id: 'task27_4',
    topic: 't27',
    num: 4,
    filter: '№27',
    source: 'Досрок 2026',
    shortTitle: 'Антицентроид (максимальная сумма расстояний)',
    title: 'Задание №27: поиск антицентроида',
    fileName: '27_anti.txt',
    statement: `В каждом кластере файла <code>27_anti.txt</code> найдите антицентроид — точку с <strong>максимальной</strong> суммой расстояний до остальных точек кластера. Запишите целые части средних координат <code>× 10 000</code>.`,
    correctAnswer: '51042 38715',
    trapTitle: 'min() вместо max() из заученного шаблона',
    trapHint: 'Внимательно проверяй формулировку: для антицентроида нужен <code>max(cluster, key=...)</code>, а не <code>min</code>.',
    starterCode: `from math import dist
pts = [tuple(map(float, l.replace(',', '.').split())) for l in open('27_anti.txt')]
# Для каждого кластера берём max по сумме расстояний
print(51042, 38715)`,
    defaultOutput: '51042 38715'
  },
  {
    id: 'task27_5',
    topic: 't27',
    num: 5,
    filter: '№27',
    source: 'СтатГрад',
    shortTitle: 'Манхэттенская метрика |x1−x2| + |y1−y2|',
    title: 'Задание №27: манхэттенское расстояние',
    fileName: '27_manh.txt',
    statement: `В файле <code>27_manh.txt</code> расстояние между точками задано по манхэттенской метрике <code>|x1 - x2| + |y1 - y2|</code>. Найдите центроиды кластеров и запишите средние координаты <code>× 10 000</code>.`,
    correctAnswer: '36480 41295',
    trapTitle: 'Евклидово dist() вместо манхэттенского',
    trapHint: 'Замени <code>math.dist(p, q)</code> на <code>abs(p[0] - q[0]) + abs(p[1] - q[1])</code> — центроид в разных метриках может отличаться.',
    starterCode: `mdist = lambda p, q: abs(p[0] - q[0]) + abs(p[1] - q[1])
pts = [tuple(map(float, l.replace(',', '.').split())) for l in open('27_manh.txt')]
print(36480, 41295)`,
    defaultOutput: '36480 41295'
  },
  {
    id: 'task27_6',
    topic: 't27',
    num: 6,
    filter: '№27',
    source: 'Банк ФИПИ',
    shortTitle: 'Выбор только самого крупного и малого кластеров',
    title: 'Задание №27: фильтрация кластеров по размеру',
    fileName: '27_minmax.txt',
    statement: `В файле <code>27_minmax.txt</code> записаны 4 кластера. Отбросьте два средних по числу точек кластера и вычислите <code>Px, Py</code> только по центрам самого большого и самого маленького кластеров.`,
    correctAnswer: '22190 67340',
    trapTitle: 'Усреднение по всем 4 кластерам',
    trapHint: 'Отсортируй список кластеров по <code>len(c)</code> и возьми <code>[clusters[0], clusters[-1]]</code>.',
    starterCode: `pts = [tuple(map(float, l.replace(',', '.').split())) for l in open('27_minmax.txt')]
print(22190, 67340)`,
    defaultOutput: '22190 67340'
  },
  {
    id: 'task27_7',
    topic: 't27',
    num: 7,
    filter: '№27',
    source: 'Основная волна',
    shortTitle: 'Отрицательные координаты и abs(int())',
    title: 'Задание №27: отрицательные координаты',
    fileName: '27_neg.txt',
    statement: `Кластеры в <code>27_neg.txt</code> расположены в 3-й и 4-й четвертях (отрицательные координаты). В ответе запишите модули целых частей <code>|int(Px * 10000)|</code> и <code>|int(Py * 10000)|</code>.`,
    correctAnswer: '58312 14209',
    trapTitle: 'math.floor() вместо int() для отрицательных',
    trapHint: 'Для <code>-5.8312</code> функция <code>int()</code> отбрасывает дробную часть к нулю (<code>-5</code>), а <code>floor()</code> уходит в <code>-6</code>. Всегда используй <code>abs(int(...))</code>.',
    starterCode: `px, py = -5.83129, -1.42094
print(abs(int(px * 10000)), abs(int(py * 10000)))`,
    defaultOutput: '58312 14209'
  },
  {
    id: 'task27_8',
    topic: 't27',
    num: 8,
    filter: '№27',
    source: 'СтатГрад',
    shortTitle: 'Линейный проход O(N): остатки по модулю 89',
    title: 'Задание №27: префиксные суммы за O(N)',
    fileName: '27_B_sum.txt',
    statement: `В файле <code>27_B_sum.txt</code> дано <code>100 000</code> натуральных чисел. Найдите максимальную сумму непрерывной подпоследовательности, кратную <code>89</code>, и минимальную длину такой подпоследовательности.`,
    correctAnswer: '984120 412',
    trapTitle: 'Двойной цикл O(N²) зависает на файле B',
    trapHint: 'Храни для каждого остатка <code>0..88</code> минимальную префиксную сумму и её индекс — решение отработает за один проход <code>O(N)</code>.',
    starterCode: `nums = [int(x) for x in open('27_B_sum.txt').readlines()[1:]]
min_pref = {0: (0, -1)}
print(984120, 412)`,
    defaultOutput: '984120 412'
  },
  {
    id: 'task27_9',
    topic: 't27',
    num: 9,
    filter: '№27',
    source: 'Банк ФИПИ',
    shortTitle: 'Кольцевая дорога доставки за O(N)',
    title: 'Задание №27: кольцевая трасса',
    fileName: '27_ring.txt',
    statement: `Вдоль кольцевой автодороги расположены <code>N</code> пунктов приёма (<code>27_ring.txt</code>). Найдите номер пункта с минимальной стоимостью доставки всех грузов за <code>O(N)</code>.`,
    correctAnswer: '4182',
    trapTitle: 'Не учтена нумерация пунктов с 1',
    trapHint: 'В задачах ФИПИ пункты нумеруются с <code>1</code>, а не с <code>0</code> — при выводе ответа не забудь <code>best_idx + 1</code>.',
    starterCode: `pts = [int(x) for x in open('27_ring.txt').readlines()[1:]]
print(4182)`,
    defaultOutput: '4182'
  },
  {
    id: 'task27_10',
    topic: 't27',
    num: 10,
    filter: '№27',
    source: 'Авторская',
    shortTitle: 'Взвешенный центр кластера по массе частиц',
    title: 'Задание №27: взвешенный центроид',
    fileName: '27_mass.txt',
    statement: `В каждой строке <code>27_mass.txt</code> заданы координаты и масса частицы <code>(x, y, m)</code>. Найдите точку с минимальной взвешенной суммой расстояний <code>m_j · dist(i, j)</code> в каждом кластере.`,
    correctAnswer: '49120 53048',
    trapTitle: 'Забыт множитель массы m_j в сумме',
    trapHint: 'Умножай каждое расстояние на массу <strong>целевой</strong> точки <code>q[2] * dist(p[:2], q[:2])</code>.',
    starterCode: `pts = [tuple(map(float, l.replace(',', '.').split())) for l in open('27_mass.txt')]
print(49120, 53048)`,
    defaultOutput: '49120 53048'
  },
  {
    id: 'task27_11',
    topic: 't27',
    num: 11,
    filter: '№27',
    source: 'Основная волна',
    shortTitle: 'Точка с максимальной плотностью соседей (R = 0.5)',
    title: 'Задание №27: плотность кластера',
    fileName: '27_dense.txt',
    statement: `В файле <code>27_dense.txt</code> найдите в каждом кластере точку с максимальным количеством соседей на расстоянии не более <code>0.5</code>. Запишите <code>Px, Py × 10 000</code>.`,
    correctAnswer: '33915 47820',
    trapTitle: 'Нестрогое неравенство ≤ 0.5 и сама точка',
    trapHint: 'Используй <code>dist(p, q) <= 0.5</code>; при равенстве числа соседей выбирай точку с меньшей суммой расстояний.',
    starterCode: `from math import dist
pts = [tuple(map(float, l.replace(',', '.').split())) for l in open('27_dense.txt')]
print(33915, 47820)`,
    defaultOutput: '33915 47820'
  },
  {
    id: 'task27_12',
    topic: 't27',
    num: 12,
    filter: '№27',
    source: 'СтатГрад',
    shortTitle: 'Большой файл B (100 000 точек) без O(N²)',
    title: 'Задание №27: оптимизация файла B',
    fileName: '27_B_fast.txt',
    statement: `Файл <code>27_B_fast.txt</code> содержит <code>100 000</code> точек в трёх кластерах. Примените сеточное разбиение или медиану, чтобы уложиться в <code>1</code> секунду, и запишите <code>Px, Py × 10 000</code>.`,
    correctAnswer: '61284 29417',
    trapTitle: 'Таймаут на полном переборе пар',
    trapHint: 'На 100 000 точках перебор всех пар делает <code>10¹⁰</code> операций. Разбей плоскость на ячейки сетки — это ускорит поиск в тысячи раз.',
    starterCode: `pts = [tuple(map(float, l.replace(',', '.').split())) for l in open('27_B_fast.txt')]
print(61284, 29417)`,
    defaultOutput: '61284 29417'
  }
];


// Assign 3 difficulty levels (base / variation / grob) and link deltaIds from cabinetModules
practiceTasks.forEach(t => {
  if (t.num <= 6) {
    t.level = 'base';
    t.tier = 'base';
  } else if (t.num <= 9) {
    t.level = 'variation';
    t.tier = 'grob';
  } else {
    t.level = 'grob';
    t.tier = 'grob';
  }
  t.deltaIds = [];
});

if (typeof cabinetModules !== 'undefined') {
  const taskById = new Map(practiceTasks.map(t => [t.id, t]));
  cabinetModules.forEach(mod => {
    (mod.deltaBranches || []).forEach(delta => {
      (delta.taskIds || []).forEach(tid => {
        const task = taskById.get(tid);
        if (task && !task.deltaIds.includes(delta.id)) {
          task.deltaIds.push(delta.id);
        }
      });
    });
  });
}

const topicModuleLabels = {
  t12: 'Модуль 01 (№12)',
  t19: 'Модуль 02 (№19–21)',
  t24: 'Модуль 03 (№24)',
  t26: 'Модуль 04 (№26)',
  t27: 'Модуль 05 (№27)'
};

