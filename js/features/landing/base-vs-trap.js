'use strict';

// ---------------------------------------------------------------------
// 5. SYNCHRONIZED «БАЗА ФИПИ ↔ ЛОВУШКА» INTERACTIVE LAB (LANDING)
// ---------------------------------------------------------------------
(function () {
  function gameF(s, m, mix) {
    if (s >= 29) return m % 2 === 0;
    if (m === 0) return false;
    const h = [gameF(s + 1, m - 1, mix), gameF(s * 2, m - 1, mix)];
    if (mix && m % 2 === 0) return h[0] && h[1];
    return h[0] || h[1];
  }

  function gameSet(mix) {
    const res = [];
    for (let s = 1; s <= 28; s++) {
      if (gameF(s, 2, mix)) res.push(s);
    }
    return res;
  }

  const S24 = 'CABACCBABCCABBCACAB';
  function solve24Base(str) {
    let best = 0;
    let cur = 0;
    let bs = 0;
    for (let i = 0; i < str.length; i++) {
      if (str[i] !== 'B') {
        cur += 1;
        if (cur > best) {
          best = cur;
          bs = i - cur + 1;
        }
      } else {
        cur = 0;
      }
    }
    return { v: best, from: bs, to: bs + best - 1 };
  }

  function solve24Trap(str) {
    let best = 0;
    let left = 0;
    let cnt = 0;
    let bl = 0;
    let br = -1;
    for (let r = 0; r < str.length; r++) {
      if (str[r] === 'B') cnt += 1;
      while (cnt > 2) {
        if (str[left] === 'B') cnt -= 1;
        left += 1;
      }
      if (r - left + 1 > best) {
        best = r - left + 1;
        bl = left;
        br = r;
      }
    }
    return { v: best, from: bl, to: br };
  }

  const S26 = 100;
  const A26 = [12, 30, 12, 25, 18, 40, 25, 7, 60, 33];
  function solve26(uniq) {
    let arr = A26.slice();
    if (uniq) arr = arr.filter((x, i) => arr.indexOf(x) === i);
    arr.sort((x, y) => x - y);
    let cnt = 0;
    let total = 0;
    for (let i = 0; i < arr.length; i++) {
      if (total + arr[i] > S26) break;
      total += arr[i];
      cnt += 1;
    }
    const free = S26 - (total - arr[cnt - 1]);
    let big = -1;
    for (let j = cnt - 1; j < arr.length; j++) {
      if (arr[j] <= free && arr[j] > big) big = arr[j];
    }
    return { cnt, big, total: total - arr[cnt - 1] + big, sorted: arr };
  }

  const CL27 = [
    [[1.0, 2.0], [1.4, 2.6], [1.2, 2.2], [1.6, 2.1], [1.3, 1.7], [2.4, 2.3], [3.6, 2.5], [4.2, 2.0]],
    [[6.5, 5.5], [7.0, 6.1], [6.8, 5.2], [7.4, 5.6], [6.9, 5.7], [7.6, 6.3]]
  ];

  function dist2D(p, q) {
    return Math.hypot(p[0] - q[0], p[1] - q[1]);
  }

  function findCenter(cl, useMax) {
    let best = null;
    let bv = Infinity;
    cl.forEach(p => {
      let v = 0;
      cl.forEach(q => {
        const d = dist2D(p, q);
        v = useMax ? Math.max(v, d) : v + d;
      });
      if (v < bv) {
        bv = v;
        best = p;
      }
    });
    return { p: best, v: bv };
  }

  function solve27(useMax) {
    const cs = CL27.map(c => findCenter(c, useMax));
    const px = (cs[0].p[0] + cs[1].p[0]) / 2;
    const py = (cs[0].p[1] + cs[1].p[1]) / 2;
    return { cs, px: Math.trunc(px * 10000), py: Math.trunc(py * 10000) };
  }

  const BVT_CASES = [
    {
      id: 'g19',
      num: '№19–21',
      tab: 'Теория игр',
      file: 'game_19.py',
      vizTitle: 'Подходящие значения S (1 ≤ S ≤ 28)',
      common: 'Два игрока, Петя и Ваня, по очереди ходят (первым ходит Петя). За ход можно добавить 1 камень или удвоить кучу. Игра заканчивается при S ≥ 29. ',
      base: 'Известно, что <span class="bvt-chg">Ваня выиграл первым ходом после неудачного хода Пети</span>. Укажите минимальное S.',
      trap: 'Известно, что <span class="bvt-chg">у Вани есть выигрышная стратегия на 1-й ход при любой игре Пети</span>. Укажите минимальное S.',
      code: [
        ['s', 'def f(s, m):'],
        ['s', '    if s >= 29:'],
        ['s', '        return m % 2 == 0'],
        ['s', '    if m == 0:'],
        ['s', '        return False'],
        ['s', '    h = [f(s + 1, m - 1), f(s * 2, m - 1)]'],
        ['d', '    return any(h)                      # неудачный ход: хватит одной ветки'],
        ['a', '    return any(h) if m % 2 else all(h) # ход Пети: должны подойти все ветки'],
        ['s', ''],
        ['s', 'print(min(s for s in range(1, 29) if f(s, 2)))']
      ],
      compute: () => {
        const b = gameSet(false);
        const t = gameSet(true);
        return { b, t, bv: b[0], tv: t[0] };
      },
      results: r => [String(r.bv), String(r.tv), String(r.bv)],
      note: {
        base: r => `<strong>Неудачный ход — это не стратегия.</strong> Достаточно хотя бы одной партии, где Ваня выигрывает первым ходом: <code>any</code> на обоих уровнях. Ответ — ${r.bv}.`,
        trap: r => `<strong>«При любой игре Пети» — это стратегия.</strong> На ходах Пети должны подходить все ветки (<code>all</code>), на ходах Вани — хотя бы одна (<code>any</code>). Старый шаблон с <code>any</code> выдаст ${r.bv} вместо ${r.tv}.`
      },
      viz: (r, trap) => {
        const set = trap ? r.t : r.b;
        const mn = set[0];
        let h = '<div class="bvt-strip">';
        for (let s = 1; s <= 28; s++) {
          const cls = s === mn ? 'is-min' : (set.indexOf(s) >= 0 ? 'is-win' : '');
          h += `<span class="${cls}">${s}</span>`;
        }
        h += '</div>';
        const cap = trap
          ? `Подходит только S = ${set.join(', ')}: из 14 оба хода Пети (15 и 28) ведут в победу Вани.`
          : `Подходят S от ${mn} до ${set[set.length - 1]} — у Пети есть хотя бы один «неудачный» ход в 15–28.`;
        return `${h}<div class="bvt-viz-cap">${cap}</div>`;
      }
    },
    {
      id: 's24',
      num: '№24',
      tab: 'Строки',
      file: 'task_24.py',
      vizTitle: 'Фрагмент строки и найденное окно',
      common: 'Текстовый файл состоит из символов A, B и C (до 10⁶ знаков). ',
      base: 'Найдите максимальную длину подряд идущих символов, <span class="bvt-chg">среди которых нет ни одной буквы B</span>.',
      trap: 'Найдите максимальную длину подряд идущих символов, <span class="bvt-chg">среди которых не более двух букв B</span>.',
      code: [
        ['s', "s = open('24.txt').read().strip()"],
        ['d', 'best = cur = 0'],
        ['d', 'for c in s:'],
        ['d', "    if c != 'B':"],
        ['d', '        cur += 1'],
        ['d', '        best = max(best, cur)'],
        ['d', '    else:'],
        ['d', '        cur = 0                 # сброс на каждой B'],
        ['a', 'best = left = cnt = 0'],
        ['a', 'for right, c in enumerate(s):'],
        ['a', "    if c == 'B': cnt += 1"],
        ['a', '    while cnt > 2:              # сжимаем окно слева'],
        ['a', "        if s[left] == 'B': cnt -= 1"],
        ['a', '        left += 1'],
        ['a', '    best = max(best, right - left + 1)'],
        ['s', 'print(best)']
      ],
      compute: () => ({ b: solve24Base(S24), t: solve24Trap(S24) }),
      results: r => [String(r.b.v), String(r.t.v), String(r.b.v)],
      note: {
        base: r => `<strong>Счётчик со сбросом.</strong> Каждая буква B обнуляет текущую длину, максимум обновляется на лету. Ответ — ${r.b.v}.`,
        trap: r => `<strong>Сброс ломается на «не более двух».</strong> Нужно скользящее окно двумя указателями: при третьей B двигаем <code>left</code>, а не обнуляем всё. Шаблон выдаст ${r.b.v} вместо ${r.t.v}.`
      },
      viz: (r, trap) => {
        const w = trap ? r.t : r.b;
        let h = '<div class="bvt-strip">';
        for (let i = 0; i < S24.length; i++) {
          const cls = (i >= w.from && i <= w.to) ? 'is-win' : (S24[i] === 'B' ? 'is-b' : '');
          h += `<span class="${cls}">${S24[i]}</span>`;
        }
        h += '</div>';
        return `${h}<div class="bvt-viz-cap">Выделена самая длинная подстрока: позиции ${w.from + 1}–${w.to + 1}, длина ${w.v}.</div>`;
      }
    },
    {
      id: 'k26',
      num: '№26',
      tab: 'Сортировка',
      file: 'task_26.py',
      vizTitle: 'Размеры файлов после сортировки (объём S = 100)',
      common: 'В файле даны объём архива S и размеры файлов пользователей. Нужно сохранить файлы максимального числа пользователей. ',
      base: 'Укажите их количество и максимальный размер файла, который можно сохранить.',
      trap: '<span class="bvt-chg">В архиве не может быть двух файлов одинакового размера.</span> Укажите количество и максимальный размер.',
      code: [
        ['s', "f = open('26.txt')"],
        ['s', 'S, N = map(int, f.readline().split())'],
        ['d', 'a = sorted(int(x) for x in f)'],
        ['a', 'a = sorted(set(int(x) for x in f))  # убираем повторы'],
        ['s', 'cnt = total = 0'],
        ['s', 'for x in a:'],
        ['s', '    if total + x > S: break'],
        ['s', '    total += x; cnt += 1'],
        ['s', 'free = S - (total - a[cnt - 1])     # место под замену'],
        ['s', 'big = max(x for x in a[cnt - 1:] if x <= free)'],
        ['s', 'print(cnt, big)']
      ],
      compute: () => ({ b: solve26(false), t: solve26(true) }),
      results: r => [`${r.b.cnt} ${r.b.big}`, `${r.t.cnt} ${r.t.big}`, `${r.b.cnt} ${r.b.big}`],
      note: {
        base: r => `<strong>Жадный выбор + замена последнего.</strong> Берём самые маленькие файлы, затем последний заменяем на максимально крупный из оставшихся. Ответ — ${r.b.cnt} ${r.b.big}.`,
        trap: r => `<strong>Одна фраза — одна строка патча.</strong> Повторы нужно убрать через <code>set()</code> до сортировки. Старый шаблон отвечает ${r.b.cnt} ${r.b.big} вместо ${r.t.cnt} ${r.t.big}.`
      },
      viz: (r, trap) => {
        const x = trap ? r.t : r.b;
        const all = A26.slice().sort((a, b) => a - b);
        const seen = {};
        const takeSet = x.sorted.slice(0, x.cnt - 1);
        let bigShown = false;
        let h = '<div class="bvt-chips">';
        all.forEach(v => {
          const dup = trap && seen[v];
          seen[v] = 1;
          let cls = '';
          if (dup) {
            cls = 'is-dup';
          } else {
            const k = takeSet.indexOf(v);
            if (k >= 0) {
              cls = 'is-take';
              takeSet.splice(k, 1);
            } else if (!bigShown && v === x.big) {
              cls = 'is-take is-big';
              bigShown = true;
            }
          }
          h += `<span class="${cls}">${v}</span>`;
        });
        h += `</div><div class="bvt-fill"><i style="width: ${x.total}%"></i></div>`;
        h += `<div class="bvt-viz-cap">Сохранено ${x.cnt} файлов, занято ${x.total} из ${S26}. Рамкой выделен заменённый файл${trap ? ', зачёркнуты дубликаты.' : '.'}</div>`;
        return h;
      }
    },
    {
      id: 'c27',
      num: '№27',
      tab: 'Кластеры',
      file: 'task_27.py',
      vizTitle: 'Два кластера на плоскости и смещение центров',
      common: 'Точки разбиты на кластеры. Найдите центр каждого кластера, затем целые части Px·10000 и Py·10000. ',
      base: 'Центр — точка кластера, <span class="bvt-chg">сумма расстояний</span> от которой до остальных точек минимальна.',
      trap: 'Центр — точка кластера, <span class="bvt-chg">максимальное расстояние</span> от которой до остальных точек минимально.',
      code: [
        ['s', 'from math import dist'],
        ['s', ''],
        ['s', 'def center(cl):'],
        ['d', '    return min(cl, key=lambda p: sum(dist(p, q) for q in cl))'],
        ['a', '    return min(cl, key=lambda p: max(dist(p, q) for q in cl))'],
        ['s', ''],
        ['s', 'centers = [center(cl) for cl in clusters]'],
        ['s', 'px = sum(c[0] for c in centers) / len(centers)'],
        ['s', 'py = sum(c[1] for c in centers) / len(centers)'],
        ['s', 'print(int(px * 10000), int(py * 10000))']
      ],
      compute: () => ({ b: solve27(false), t: solve27(true) }),
      results: r => [`${r.b.px} ${r.b.py}`, `${r.t.px} ${r.t.py}`, `${r.b.px} ${r.b.py}`],
      note: {
        base: () => `<strong>Сумма расстояний</strong> тянет центр в самую плотную часть кластера — редкие крайние точки почти не влияют.`,
        trap: r => `<strong>Минимакс</strong> сдвигает центр к геометрической середине, чтобы до самой дальней точки было ближе. Меняется одна функция: <code>sum</code> → <code>max</code>. Старый шаблон отвечает ${r.b.px} ${r.b.py} вместо ${r.t.px} ${r.t.py}.`
      },
      viz: (r, trap) => {
        const K = 38;
        const W = 24 + 9 * K + 16;
        const H = 20 + 6 * K + 16;
        const sx = x => 24 + x * K;
        const sy = y => H - 20 - (y - 1) * K;
        const col = trap ? '#D97706' : '#2563EB';
        let g = '';
        for (let gx = 0; gx <= 9; gx++) {
          g += `<line x1="${sx(gx)}" y1="${sy(1)}" x2="${sx(gx)}" y2="${sy(7)}" stroke="#E2E8F0" stroke-width="1"/>`;
        }
        for (let gy = 1; gy <= 7; gy++) {
          g += `<line x1="${sx(0)}" y1="${sy(gy)}" x2="${sx(9)}" y2="${sy(gy)}" stroke="#E2E8F0" stroke-width="1"/>`;
        }
        let pts = '';
        CL27.forEach(cl => {
          cl.forEach(p => {
            pts += `<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="3.5" fill="#64748B"/>`;
          });
        });
        const cur = trap ? r.t : r.b;
        const other = trap ? r.b : null;
        let marks = '';
        cur.cs.forEach(c => {
          if (trap) {
            const rad = c.v * K;
            marks += `<circle cx="${sx(c.p[0])}" cy="${sy(c.p[1])}" r="${rad}" fill="none" stroke="${col}" stroke-opacity="0.35" stroke-dasharray="4 4"/>`;
          }
          marks += `<circle cx="${sx(c.p[0])}" cy="${sy(c.p[1])}" r="8.5" fill="none" stroke="${col}" stroke-width="2"/>`;
          marks += `<circle cx="${sx(c.p[0])}" cy="${sy(c.p[1])}" r="3.5" fill="${col}"/>`;
          marks += `<text x="${sx(c.p[0]) + 11}" y="${sy(c.p[1]) - 9}" font-family="JetBrains Mono,monospace" font-size="11" font-weight="600" fill="${col}">(${c.p[0].toFixed(1)}; ${c.p[1].toFixed(1)})</text>`;
        });
        if (other) {
          other.cs.forEach(c => {
            marks += `<circle cx="${sx(c.p[0])}" cy="${sy(c.p[1])}" r="8.5" fill="none" stroke="#2563EB" stroke-opacity="0.45" stroke-dasharray="2 3" stroke-width="1.5"/>`;
          });
        }
        const cap = trap
          ? 'Пунктирный круг — радиус до самой дальней точки. Синее пунктирное кольцо — прежний центр из базового условия.'
          : 'Синим кольцом отмечен центр каждого кластера по минимальной сумме расстояний.';
        return `<svg class="bvt-scatter" viewBox="0 0 ${W} ${H}" role="img" aria-label="Два кластера и их центры">${g}${pts}${marks}</svg><div class="bvt-viz-cap">${cap}</div>`;
      }
    }
  ];

  BVT_CASES.forEach(item => {
    item.r = item.compute();
  });

  window.bvtState = {
    activeId: 's24',
    isTrap: false
  };

  window.setBvtCase = function (id) {
    if (!BVT_CASES.some(c => c.id === id)) return;
    window.bvtState.activeId = id;
    window.renderBaseVsTrap();
  };

  window.setBvtMode = function (isTrap) {
    window.bvtState.isTrap = Boolean(isTrap);
    window.renderBaseVsTrap();
  };

  window.renderBaseVsTrap = function () {
    const root = document.getElementById('bvt-root');
    const tabsEl = document.getElementById('bvt-tabs');
    const condEl = document.getElementById('bvt-cond');
    const badgeEl = document.getElementById('bvt-badge');
    const vizTitleEl = document.getElementById('bvt-viz-title');
    const vizEl = document.getElementById('bvt-viz');
    const outEl = document.getElementById('bvt-out');
    const fileEl = document.getElementById('bvt-file');
    const legendEl = document.getElementById('bvt-legend');
    const codeEl = document.getElementById('bvt-code');
    const noteEl = document.getElementById('bvt-note');
    const switchEl = document.getElementById('bvt-switch');
    const optBase = document.getElementById('bvt-opt-base');
    const optTrap = document.getElementById('bvt-opt-trap');

    if (!root || !tabsEl || !codeEl) return;

    const ex = BVT_CASES.find(c => c.id === window.bvtState.activeId) || BVT_CASES[0];
    const t = window.bvtState.isTrap;
    const r = ex.r;

    tabsEl.innerHTML = BVT_CASES.map(item => `
      <button type="button" class="bvt-tab-btn ${item.id === ex.id ? 'active' : ''}" role="tab" aria-selected="${item.id === ex.id ? 'true' : 'false'}" data-action="bvt-select" data-bvt-id="${item.id}">
        <span class="bvt-tab-num">${item.num}</span>
        <span>${item.tab}</span>
      </button>
    `).join('');

    root.classList.toggle('is-trap', t);
    root.classList.toggle('is-base', !t);
    if (switchEl) switchEl.setAttribute('aria-checked', t ? 'true' : 'false');
    if (optBase) optBase.classList.toggle('active', !t);
    if (optTrap) optTrap.classList.toggle('active', t);

    if (badgeEl) badgeEl.textContent = `Задание ${ex.num}`;
    if (condEl) condEl.innerHTML = ex.common + (t ? ex.trap : ex.base);
    if (vizTitleEl) vizTitleEl.textContent = ex.vizTitle;
    if (vizEl) vizEl.innerHTML = ex.viz(r, t);
    if (fileEl) fileEl.textContent = ex.file;

    const vals = ex.results(r);
    if (outEl) {
      outEl.innerHTML = t
        ? `
          <span class="bvt-out-bad">Старый шаблон: <strong>${esc(vals[2])}</strong> ✕</span>
          <span class="bvt-out-arrow" aria-hidden="true">→</span>
          <span class="bvt-out-ok">С патчем: <strong>${esc(vals[1])}</strong> ✓</span>
        `
        : `
          <span class="bvt-out-base">Вывод кода: <strong>${esc(vals[0])}</strong></span>
          <span class="bvt-out-ok">✓ Верно для базы ФИПИ</span>
        `;
    }

    let lineNo = 0;
    codeEl.innerHTML = ex.code.map(([kind, text]) => {
      if (!t && kind === 'a') return '';
      if (!t) {
        lineNo += 1;
        const will = kind === 'd';
        return `
          <div class="bvt-ln ${will ? 'is-will' : ''}">
            <span class="bvt-ln-no">${lineNo}</span>
            <span class="bvt-ln-sg">${will ? '~' : ''}</span>
            <span class="bvt-ln-src">${text ? highlightPythonCode(text) : '&nbsp;'}</span>
          </div>
        `;
      }
      if (kind === 'd') {
        return `
          <div class="bvt-ln is-del">
            <span class="bvt-ln-no"></span>
            <span class="bvt-ln-sg">−</span>
            <span class="bvt-ln-src">${esc(text)}</span>
          </div>
        `;
      }
      lineNo += 1;
      return `
        <div class="bvt-ln ${kind === 'a' ? 'is-add' : ''}">
          <span class="bvt-ln-no">${lineNo}</span>
          <span class="bvt-ln-sg">${kind === 'a' ? '+' : ''}</span>
          <span class="bvt-ln-src">${text ? highlightPythonCode(text) : '&nbsp;'}</span>
        </div>
      `;
    }).join('');

    if (legendEl) {
      legendEl.innerHTML = t
        ? '<span><i class="bvt-dot-del"></i>сломалось</span><span><i class="bvt-dot-add"></i>патч</span>'
        : '<span><i class="bvt-dot-will"></i>изменится в ловушке</span>';
    }
    if (noteEl) {
      noteEl.innerHTML = (t ? ex.note.trap : ex.note.base)(r);
    }
  };
})();
