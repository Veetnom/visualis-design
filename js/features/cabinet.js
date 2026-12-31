'use strict';

function findNextCabinetLesson(doneSet) {
  for (const mod of cabinetModules) {
    if (!isModuleUnlocked(mod.num)) continue;
    for (const lesson of mod.lessons) {
      if (!doneSet.has(lesson.id)) {
        return { mod, lesson };
      }
    }
  }
  return null;
}

function formatPointsLabel(pts) {
  if (pts === 1) return '+1 балл';
  if (pts >= 2 && pts <= 4) return `+${pts} балла`;
  return `+${pts} баллов`;
}

function formatPrimaryPointsLabel(pts) {
  if (pts === 1) return '+1 первичный балл';
  if (pts >= 2 && pts <= 4) return `+${pts} первичных балла`;
  return `+${pts} первичных баллов`;
}

function formatDeltaCountLabel(n) {
  if (n === 1) return '1 тип';
  if (n >= 2 && n <= 4) return `${n} типа`;
  return `${n} типов`;
}

function renderSixSegments(passedCount, activeStep, isDone) {
  return `
    <div class="ws-mini-segs" aria-hidden="true">
      ${[1, 2, 3, 4, 5, 6].map(n => {
        let cls = 'ws-mini-seg';
        if (isDone) cls += ' is-done';
        else if (n <= passedCount) cls += ' is-passed';
        else if (activeStep && n === activeStep) cls += ' is-current';
        return `<span class="${cls}"></span>`;
      }).join('')}
    </div>
  `;
}

let selectedCabinetModNum = null;
let cabinetViewMode = 'map'; // 'map' | 'route' | 'delta'
let selectedRouteNode = null; // { type: 'lesson', idx: 0 } | { type: 'delta', id } | { type: 'ppe' } | { type: 'grob', id }
const grobShelfExpandedByMod = {}; // { [modNum]: true | false }

const GROB_DETAILS = {
  task12_10: {
    badge: '42000 → 42',
    why: 'Базовый цикл проходит всю ленту до левой λ. Здесь нужно остановиться прямо на первой ненулевой цифре, не стирая её и не трогая цифры левее.'
  },
  task12_11: {
    badge: 'q1 ↔ q2',
    why: 'Односостоянный проход применяет одно правило ко всем ячейкам. Здесь автомат переключает режим на каждом шаге, поэтому правило зависит от чётности позиции.'
  },
  task12_12: {
    badge: '9999 + 1',
    why: 'Перенос единицы доходит до самого левого края числа и требует записать разряд в пустую ячейку λ. Без запаса λ слева список уходит в отрицательный индекс.'
  },
  task19_10: {
    badge: '+1, +2, ×2',
    why: 'В задании №20 нужно одновременно отсеять победу за 1 ход и проверить 3 ветки ходов — потеря одного хода или фильтра not f(s, 1) даёт лишние значения S.'
  },
  task19_11: {
    badge: '(10, S) ≥ 82',
    why: 'В условии «неудачный ход» Петя помогает Ване (оба ветвления через any), а строгий знак > вместо ≥ сдвигает минимальное S на единицу.'
  },
  task19_12: {
    badge: '№21 · m % 2',
    why: 'Для победы за 1-й или 2-й ход с тремя операциями легко перепутать чётность шага m % 2 и забыть исключить гарантированную победу ровно 1-м ходом.'
  },
  task24_10: {
    badge: 'A/E ↔ B/C/D',
    why: 'Обычный split по запрещённой паре не работает: при сбое чередования второй символ из конфликтующей пары уже начинает новую цепочку длины 1, а не 0.'
  },
  task24_11: {
    badge: '≤ 80 пар CD',
    why: 'Прямой перебор всех подстрок виснет на миллионном файле, а при скользящем окне граница пары CD из двух символов даёт ошибку ±1 на обоих концах отрезка.'
  },
  task24_12: {
    badge: '16-рич. чётн.',
    why: 'Недостаточно собрать длинную цепочку из символов 0–9 и A–F: нужно отдельно отсекать ведущие нули слева и нечётный хвост справа.'
  },
  task26_10: {
    badge: 'if buf > 0',
    why: 'Цикл сбрасывает буфер только в момент переполнения. Последняя неполная партия в конце файла остаётся в памяти и теряется, если не сбросить её после цикла.'
  },
  task26_11: {
    badge: 'A / B · парковка',
    why: 'Два класса мест и приоритет освобождения: если выезд и заезд приходятся на одну минуту, неверный порядок событий отбирает место у нужной машины.'
  },
  task26_12: {
    badge: 'int() + sort',
    why: 'При чтении весов из файла строки сортируются по алфавиту ("100" < "20"), а при укладке в контейнеры нужно искать первый подходящий, а не последний.'
  },
  task27_10: {
    badge: 'm_j · dist',
    why: 'Обычный центроид минимизирует сумму расстояний, а здесь каждая точка тянет центр пропорционально своей массе — без множителя m_j центр смещается.'
  },
  task27_11: {
    badge: 'R ≤ 0.5',
    why: 'Задача ищет самую плотную точку, а не центр масс: важно нестрогое сравнение ≤ 0.5, исключение самой точки и тай-брейк по сумме расстояний при равенстве.'
  },
  task27_12: {
    badge: '100 000 точек',
    why: 'Базовый двойной цикл O(N²) делает около 10¹⁰ операций и зависает. Чтобы уложиться в секунду, точки нужно сгруппировать по сетке или отсеять по медиане.'
  }
};
let activeDeltaId = null;
let deltaDiffLayout = 'unified'; // 'unified' | 'split'
let deltaAdaptOpen = false;
const deltaFillInValues = {};
const deltaFillInStatus = {}; // null | 'ok' | 'err'
const deltaHintVisible = {};

function getDefaultSelectedModNum(mode) {
  if (mode === 'single') return '04';
  return '01';
}

function getSelectedCabinetModule() {
  const fallback = getDefaultSelectedModNum(savedProgress.accessMode);
  const targetNum = selectedCabinetModNum || fallback;
  return cabinetModules.find(m => m.num === targetNum) || cabinetModules[0];
}

function getPtsToneClass(pts) {
  if (pts >= 3) return 'is-violet-strong';
  if (pts === 2) return 'is-violet';
  return 'is-emerald';
}

function normalizeCodeForCheck(str) {
  return String(str || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s*([(),:=+\-*/[\]])\s*/g, '$1')
    .replace(/"/g, "'");
}

function checkDeltaFillInAnswer(delta, rawValue) {
  if (!delta || !delta.fillIn) return false;
  const normInput = normalizeCodeForCheck(rawValue);
  if (!normInput) return false;
  return (delta.fillIn.accepted || []).some(acc => normalizeCodeForCheck(acc) === normInput);
}

function renderAppSidebarHtml(activeTab) {
  const mode = savedProgress.accessMode;
  const isPro = mode === 'pro';
  const isSingle = mode === 'single';
  const earnedPts = getEarnedPrimaryPoints();
  const daysUntilEge = Math.max(0, Math.ceil((new Date('2027-05-28T09:00:00') - new Date()) / (1000 * 60 * 60 * 24)));
  const mapIco = `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`;

  const leftTariffHtml = isPro
    ? `
      <div class="ws-pro-active-box">
        <span class="dot"></span>
        <span>Pro доступ активен до 31.05.27</span>
      </div>
    `
    : isSingle
      ? `
        <div class="ws-tariff-box">
          <div class="ws-tariff-head">
            <div class="ws-tariff-title">Тариф: 1 модуль (№26)</div>
            <div class="ws-tariff-sub">Открыты №12 (Free) и №26 · оплата 1 790 ₽ зачтена</div>
          </div>
          <button type="button" class="ws-key ws-key-outline ws-key-full ws-key-upsell" data-action="open-modal" data-modal-tab="buy" data-plan="full">
            <span>Открыть все темы · <span class="ws-upsell-price">3 200 ₽</span></span>
          </button>
        </div>
      `
      : `
        <div class="ws-tariff-box">
          <div class="ws-tariff-head">
            <div class="ws-tariff-title">Тариф: Free (№12)</div>
            <div class="ws-tariff-sub">Открыт бесплатный модуль №12</div>
          </div>
          <button type="button" class="ws-key ws-key-outline ws-key-full ws-key-upsell" data-action="open-modal" data-modal-tab="buy" data-plan="full">
            <span>Открыть все темы · <span class="ws-upsell-price">4 990 ₽</span></span>
          </button>
        </div>
      `;

  const darkTheme = isDarkTheme();
  const themeLabel = darkTheme ? 'Включить светлую тему' : 'Включить тёмную тему';

  return `
    <aside class="ws-left" aria-label="Навигация, баллы и тариф">
      <div class="ws-left-top">
        <div class="ws-brand-bar">
          <button type="button" class="ws-brand-row" data-action="nav-home" title="На главную">
            <span class="ws-brand-mark" aria-hidden="true">
              <svg width="19" height="19" viewBox="0 0 20 20" fill="none">
                <path d="M1.6 3.2 L6.25 3.2 L10.23 9.98 L8.03 13.94 L7.67 13.54 Z" fill="currentColor" fill-opacity="0.56"/>
                <path d="M13.75 3.2 L18.4 3.2 L10 17.5 L7.67 13.54 Z" fill="currentColor"/>
              </svg>
            </span>
            <span class="ws-brand-title">Visualis<span class="ws-brand-sep">·</span><span class="ws-brand-sub">ЕГЭ 2027</span></span>
          </button>
          <button type="button" class="ws-theme-btn" data-action="toggle-theme" title="${themeLabel}" aria-label="${themeLabel}" aria-pressed="${darkTheme ? 'true' : 'false'}">
            ${getThemeToggleIconSvg()}
          </button>
        </div>

        <div class="ws-tracker-card">
          <div class="ws-tracker-head">
            <span class="ws-tracker-label">Забрано баллов ЕГЭ</span>
            <div class="ws-tracker-value" aria-label="Забрано ${earnedPts} из 9 баллов">
              <span class="ws-tracker-earned ${earnedPts === 0 ? 'is-zero' : ''}">${earnedPts}</span>
              <span class="ws-tracker-slash">/</span>
              <span class="ws-tracker-total">9</span>
            </div>
          </div>

          <div class="ws-tracker-segs" aria-hidden="true">
            ${Array.from({ length: 9 }, (_, i) => `<span class="ws-tracker-seg ${i < earnedPts ? 'is-earned' : ''}"></span>`).join('')}
          </div>

          <div class="ws-tracker-days">
            <span>До ЕГЭ-2027</span>
            <span class="mono">${daysUntilEge} дн.</span>
          </div>
        </div>

        <nav class="ws-nav" aria-label="Разделы обучения">
          <button type="button" class="ws-nav-item ${activeTab === 'cabinet' ? 'is-active' : ''}" data-action="nav" data-tab="cabinet">
            ${mapIco}
            <span>Карта обучения</span>
          </button>
          <button type="button" class="ws-nav-item ${activeTab === 'practice' ? 'is-active' : ''}" data-action="nav" data-tab="practice">
            ${ICONS.target}
            <span>Нарешивалка</span>
          </button>
          <button type="button" class="ws-nav-item ${activeTab === 'cheatsheet' ? 'is-active' : ''}" data-action="nav" data-tab="cheatsheet">
            ${ICONS.file}
            <span>Шпаргалки</span>
          </button>
          <button type="button" class="ws-nav-item" data-action="cab-start-blitz">
            ${ICONS.zap}
            <span>Блиц-тир</span>
            <span class="ws-nav-badge">7</span>
          </button>
          <button type="button" class="ws-nav-item" data-action="cab-start-exam">
            <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <span>Пробник КЕГЭ</span>
            <span class="ws-nav-badge">40м</span>
          </button>
        </nav>
      </div>

      <div class="ws-left-bottom">
        ${leftTariffHtml}

        <div class="ws-mode-switcher">
          <span class="ws-mode-label">Тест доступа</span>
          <div class="ws-mode-group" role="group" aria-label="Переключатель режима доступа">
            <button type="button" class="ws-mode-btn ${mode === 'free' ? 'active' : ''}" data-action="set-access-mode" data-mode="free">Free</button>
            <button type="button" class="ws-mode-btn ${mode === 'single' ? 'active single-on' : ''}" data-action="set-access-mode" data-mode="single">1 модуль (№26)</button>
            <button type="button" class="ws-mode-btn ${mode === 'pro' ? 'active pro-on' : ''}" data-action="set-access-mode" data-mode="pro">Pro</button>
          </div>
        </div>
      </div>
    </aside>
  `;
}

// ---------------------------------------------------------------------
// LEVEL 2: MODULE BLUEPRINT STUDIO (Visual Branching Graph + Live Inspector)
// ---------------------------------------------------------------------
const LESSON_TACTS_SHORT = [
  { n: '1', name: 'Устройство ленты и головки', desc: 'Лента, головка и ручной джойстик' },
  { n: '2', name: 'Как автомат читает таблицу', desc: 'Читаю → Пишу → Сдвигаю' },
  { n: '3', name: 'Режимы q0/q1 и остановка S', desc: 'Смысл состояний и остановка STOP' },
  { n: '4', name: 'Чтение 2D-матрицы ФИПИ', desc: 'Чтение таблицы как алгоритма' },
  { n: '5', name: 'Аналитика на 1000 символах', desc: 'Инвариант на неизвестном порядке' },
  { n: '6', name: 'Когда логика, а когда Python', desc: 'Когда логика, а когда Python' }
];

const LESSON_TACTS_L2 = [
  { n: '1', name: 'Лента tape и старт головки', desc: 'Лента с λ и старт len(tape) - 1' },
  { n: '2', name: 'Матрица ФИПИ → словарь rules', desc: 'Перевод 2D-матрицы в Python' },
  { n: '3', name: 'Пошаговая трассировка while', desc: 'Живые переменные и 2 прогноза' },
  { n: '4', name: 'Сборка цикла while и вывод без λ', desc: 'Сборка и вывод без λ' },
  { n: '5', name: 'Поиск ошибки и задача ЕГЭ в редакторе', desc: 'Отладка и новая задача 104×200' },
  { n: '6', name: 'Шпаргалка «Условие → Код»', desc: 'Шпаргалка и 3 правила проверки' }
];

const LESSON19_TACTS_L1 = [
  { n: '1', name: 'Сыграй партию против бота', desc: 'Старт с 11 камней → поиск ловушки 12' },
  { n: '2', name: 'Думаем с конца: победа за 1 ход', desc: 'Граница победы 13..24 на шкале' },
  { n: '3', name: 'Ловушка 12 и неудачный ход №19', desc: 'Разница «каждый ход» (all) vs «неудачный» (any)' },
  { n: '4', name: '№20: победа Пети 2-м ходом', desc: 'Поиск ходов в 12 (6 и 11) + ловушка not П1' },
  { n: '5', name: '№21: дерево из числа 10', desc: 'Победа Вани 1-м или 2-м ходом' },
  { n: '6', name: 'Правило кванторов any / all', desc: 'Мост к коду Python' }
];

const LESSON19_TACTS_L2 = [
  { n: '1', name: 'Шкала чётности m и выход из f', desc: 'Почему m % 2 == 0 работает всегда' },
  { n: '2', name: 'Живая трассировка f(12, 2)', desc: 'Обход дерева и 2 паузы-прогноза' },
  { n: '3', name: 'Сборка функции f(s, m)', desc: 'Drag-and-drop из 4 строк' },
  { n: '4', name: 'Отбор ответов и переход на 2 кучи', desc: 'Фильтры №19–21 + f(a, b, m) и @lru_cache' },
  { n: '5', name: 'Поиск ошибки и связка №19–21 в IDE', desc: 'Отладка и боевая задача (10, S; ≥ 77)' },
  { n: '6', name: 'Шпаргалка «Условие → Код»', desc: 'Карта соответствий и 3 правила проверки' }
];

function getDefaultRouteNode(mod) {
  const unlocked = isModuleUnlocked(mod.num);
  const doneSet = getCompletedLessonsSet();
  const doneDeltas = getCompletedDeltasSet();
  const deltas = mod.deltaBranches || [];
  if (!unlocked) return { type: 'lesson', idx: 0 };
  const nextLessonIdx = mod.lessons.findIndex(l => !doneSet.has(l.id));
  if (nextLessonIdx >= 0) return { type: 'lesson', idx: nextLessonIdx };
  const nextDelta = deltas.find(d => !doneDeltas.has(d.id));
  if (nextDelta) return { type: 'delta', id: nextDelta.id };
  return { type: 'ppe' };
}

function getEffectiveRouteNode(mod) {
  if (!selectedRouteNode) return getDefaultRouteNode(mod);
  if (selectedRouteNode.type === 'lesson') {
    const idx = Math.min(mod.lessons.length - 1, Math.max(0, selectedRouteNode.idx || 0));
    return { type: 'lesson', idx };
  }
  if (selectedRouteNode.type === 'delta') {
    const found = (mod.deltaBranches || []).find(d => d.id === selectedRouteNode.id);
    if (found) return { type: 'delta', id: found.id };
  }
  if (selectedRouteNode.type === 'grob') {
    const foundGrob = practiceTasks.find(t => t.id === selectedRouteNode.id && t.topic === mod.topic && t.level === 'grob');
    if (foundGrob) return { type: 'grob', id: foundGrob.id };
  }
  if (selectedRouteNode.type === 'ppe') return { type: 'ppe' };
  return getDefaultRouteNode(mod);
}

function renderRouteModuleTabsHtml(activeModNum) {
  return `
    <nav class="bp-tabbar" role="tablist" aria-label="Переключение модуля">
      ${cabinetModules.map(m => {
        const isActive = m.num === activeModNum;
        return `
          <button type="button" class="bp-tabbar-item ${isActive ? 'is-active' : ''}" role="tab" aria-selected="${isActive ? 'true' : 'false'}" data-action="cab-open-route" data-mod="${m.num}">
            <span>${esc(m.task)}</span>
          </button>
        `;
      }).join('')}
    </nav>
  `;
}

function renderRouteInspectorHtml(mod, node, animCls) {
  const mode = savedProgress.accessMode;
  const unlocked = isModuleUnlocked(mod.num);
  const doneSet = getCompletedLessonsSet();
  const doneDeltas = getCompletedDeltasSet();
  const ppePassed = isModulePpePassed(mod.num);
  const ppeEarned = isModuleEarned(mod);
  const lockSvg12 = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
  const warnSvg14 = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
  const shieldSvg15 = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;

  // 1. INSPECTOR: BASE LESSON NODE
  if (node.type === 'lesson') {
    const idx = node.idx || 0;
    const lesson = mod.lessons[idx] || mod.lessons[0];
    const subTitle = lesson.shortLabel.replace(/^Урок\s+\d+\s*·\s*/, '');
    const lessonDone = unlocked && doneSet.has(lesson.id);
    const lKey = lesson.lessonKey || (idx === 1 ? 'l2' : 'l1');
    const tactsList = mod.num === '02'
      ? (lKey === 'l2' ? LESSON19_TACTS_L2 : LESSON19_TACTS_L1)
      : (mod.num === '01' && lKey === 'l2' ? LESSON_TACTS_L2 : LESSON_TACTS_SHORT);
    const lessonDesc = mod.num === '01'
      ? (lKey === 'l2'
        ? 'Соберёшь короткий шаблон на Python и решишь задачу формата ЕГЭ в редакторе.'
        : 'Разберёшься, как работает лента и таблица команд, и научишься решать задачи на 1000 символов логически.')
      : (mod.num === '02'
        ? (lKey === 'l2'
          ? 'Переведёшь игру в 8 строк рекурсии f(s, m), расширишь на 2 кучи и решишь связку №19–21 в редакторе.'
          : 'Сыграешь против бота, разберёшь позиции с конца и поймёшь разницу между any и all без единой строчки кода.')
        : mod.desc);
    const m1StepRaw = savedProgress.lessonStep || 1;
    const m1Step = typeof getLessonStageFromStep === 'function' ? getLessonStageFromStep(m1StepRaw, lKey) : Math.min(6, m1StepRaw);
    const activeStep = unlocked && !lessonDone && mod.hasInteractiveLesson && currentLessonModNum === mod.num && currentLessonKey === lKey ? m1Step : (lessonDone ? 6 : 0);

    return `
      <div class="bp-insp-body${animCls}">
        <div class="bp-insp-head">
          <div class="bp-insp-kicker">
            <span class="bp-node-chip is-core">Урок ${idx + 1}</span>
            <span class="bp-insp-time mono">${esc(lesson.mins)}</span>
          </div>
          <h2 class="bp-insp-title">${esc(subTitle)}</h2>
          <p class="bp-insp-desc">${esc(lessonDesc)}</p>
        </div>

        <div class="bp-insp-cta-wrap">
          ${!unlocked
            ? `<button type="button" class="ws-key ws-key-primary ws-key-full" data-action="cab-unlock-module" data-mod-select="${esc(mod.selectVal)}">${lockSvg12}<span>Открыть модуль · 1 790 ₽</span></button>`
            : `<button type="button" class="ws-key ws-key-primary ws-key-full" data-action="${mod.hasInteractiveLesson ? 'cab-open-lesson' : 'cab-to-practice'}" data-mod="${mod.num}" data-lesson="${esc(lKey)}" data-filter="${mod.task}" data-task="${mod.taskId}">
                ${lessonDone ? 'Повторить урок →' : 'Начать урок →'}
              </button>`}
        </div>

        <div class="bp-insp-divider"></div>

        <div class="bp-insp-sec">
          <div class="bp-insp-sec-head">
            <span>Что внутри</span>
            <span class="mono">${unlocked ? `${activeStep} / 6` : '6 шагов'}</span>
          </div>
          <ol class="bp-tacts-list">
            ${tactsList.map((t, tIdx) => {
              const stepN = tIdx + 1;
              const isDone = unlocked && (lessonDone || (activeStep > stepN));
              const isCurr = unlocked && !lessonDone && activeStep === stepN;
              return `
                <li class="bp-tact-row ${isDone ? 'is-done' : (isCurr ? 'is-curr' : '')}">
                  <span class="bp-tact-num mono">${isDone ? '✓' : t.n}</span>
                  <span class="bp-tact-name">${t.name}</span>
                </li>
              `;
            }).join('')}
          </ol>
        </div>

        ${mod.hasTimeoutLab && typeof renderTimeoutLabWidgetHtml === 'function' ? renderTimeoutLabWidgetHtml(mod.topic) : ''}
      </div>
    `;
  }

  // 2. INSPECTOR: TASK TYPE NODE (CODE PREVIEW)
  if (node.type === 'delta') {
    const deltas = mod.deltaBranches || [];
    const dIdx = Math.max(0, deltas.findIndex(d => d.id === node.id));
    const delta = deltas[dIdx] || deltas[0];
    const isDone = unlocked && doneDeltas.has(delta.id);

    const previewLinesHtml = (delta.diffLines || []).slice(0, 7).map((ln) => {
      const sign = ln.type === 'del' ? '−' : (ln.type === 'add' ? '+' : ' ');
      const cls = ['bp-diff-line', ln.type === 'del' ? 'is-del' : (ln.type === 'add' ? 'is-add' : '')].filter(Boolean).join(' ');
      return `
        <div class="${cls}">
          <span class="bp-diff-sign mono">${sign}</span>
          <span class="bp-diff-src">${highlightPythonCode(ln.text)}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="bp-insp-body${animCls}">
        <div class="bp-insp-head">
          <div class="bp-insp-kicker">
            <span class="bp-node-chip is-delta">Тип ${dIdx + 1} · ${esc(delta.badge)}</span>
            <span class="bp-insp-time mono">${esc(delta.mins)}</span>
          </div>
          <h2 class="bp-insp-title">${isDone ? '<span class="mr-check-ok">✓</span> ' : ''}${esc(delta.title)}</h2>
          <p class="bp-insp-desc">${esc(delta.condDiff)}</p>
        </div>

        <div class="bp-insp-cta-wrap">
          ${!unlocked
            ? `<button type="button" class="ws-key ws-key-primary ws-key-full" data-action="cab-unlock-module" data-mod-select="${esc(mod.selectVal)}">${lockSvg12}<span>Открыть модуль · 1 790 ₽</span></button>`
            : `
              <button type="button" class="ws-key ws-key-primary ws-key-full" data-action="cab-open-delta" data-delta="${esc(delta.id)}">
                ${isDone ? 'Повторить разбор →' : 'Разобрать тип →'}
              </button>
              <button type="button" class="bp-secondary-btn" data-action="delta-to-practice" data-delta="${esc(delta.id)}">
                Решить ${delta.taskCount} задачи →
              </button>
            `}
        </div>

        <div class="bp-insp-divider"></div>

        <div class="bp-insp-sec">
          <div class="bp-insp-sec-head">
            <span>Что меняется в коде</span>
          </div>

          <div class="bp-mini-ide ${!unlocked ? 'is-blurred' : ''}">
            <div class="bp-mini-ide-head">
              <span class="bp-mini-ide-file mono">task_${esc(mod.topic)}.py</span>
            </div>
            <div class="bp-mini-ide-body">
              ${previewLinesHtml}
            </div>
            ${!unlocked ? `
              <div class="bp-mini-ide-lock">
                <span>${lockSvg12} Разбор открыт в модуле ${esc(mod.task)}</span>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="bp-trap-minimal">
          <div class="bp-trap-minimal-title">На что обратить внимание</div>
          <p class="bp-trap-minimal-text">${esc(delta.answerTrap)}</p>
        </div>
      </div>
    `;
  }

  // 3. INSPECTOR: OPTIONAL GROB (ADVANCED) TASK NODE
  if (node.type === 'grob') {
    const gTask = practiceTasks.find(t => t.id === node.id && t.topic === mod.topic) || null;
    if (gTask) {
      const gState = typeof userTaskState !== 'undefined' ? userTaskState[gTask.id] : null;
      const gSolved = Boolean(gState && gState.status === 'correct');
      const gCode = typeof getTaskCodeNumber === 'function' ? getTaskCodeNumber(gTask) : `#${gTask.num}`;
      const gMeta = GROB_DETAILS[gTask.id] || {
        badge: gCode,
        why: 'В этой задаче стандартное шаблонное решение не срабатывает целиком — нужно учесть дополнительное ограничение из условия.'
      };
      return `
        <div class="bp-insp-body${animCls}">
          <div class="bp-insp-head">
            <div class="bp-insp-kicker">
              <span class="bp-node-chip is-grob">Гроб · ${esc(gMeta.badge)}</span>
              <span class="bp-insp-meta-txt">${esc(gCode)} · ${esc(gTask.source || 'СтатГрад')}</span>
              ${gSolved ? `<span class="bp-insp-done">✓ Решено</span>` : ''}
            </div>
            <h2 class="bp-insp-title">${esc(gTask.shortTitle)}</h2>
            <p class="bp-insp-desc">Сложная задача уровня СтатГрада и авторских вариантов — для зачёта модуля не обязательна.</p>
          </div>

          <div class="bp-insp-cta-wrap">
            ${!unlocked
              ? `<button type="button" class="ws-key ws-key-primary ws-key-full" data-action="cab-unlock-module" data-mod-select="${esc(mod.selectVal)}">${lockSvg12}<span>Открыть модуль · 1 790 ₽</span></button>`
              : `<button type="button" class="ws-key ws-key-primary ws-key-full" data-action="cab-to-grob" data-id="${esc(gTask.id)}">${gSolved ? 'Открыть задачу снова →' : 'Решать в Нарешивалке →'}</button>`}
          </div>

          <div class="bp-insp-divider"></div>

          <div class="bp-insp-sec">
            <div class="bp-insp-sec-head">
              <span>На чём тут валятся</span>
            </div>
            <div class="bp-grob-trap-box">
              <strong>${esc(gTask.trapTitle)}</strong>
              <p>${esc(gMeta.why)}</p>
            </div>
          </div>

          <details class="bp-grob-idea">
            <summary>Подсказка: куда думать</summary>
            <div class="bp-grob-idea-body">${gTask.trapHint}</div>
          </details>
        </div>
      `;
    }
  }

  // 4. INSPECTOR: PPE FINAL EXAM GATE NODE
  const ppeMins = typeof KEGE_MODULE_SECONDS !== 'undefined' && KEGE_MODULE_SECONDS[mod.num]
    ? Math.round(KEGE_MODULE_SECONDS[mod.num] / 60)
    : 20;
  return `
    <div class="bp-insp-body${animCls}">
      <div class="bp-insp-head">
        <div class="bp-insp-kicker">
          <span class="bp-node-chip is-ppe">${shieldSvg15}<span>Зачёт · ${esc(mod.task)}</span></span>
          ${renderPointsWeightHtml(mod.pts, { locked: !unlocked })}
        </div>
        <h2 class="bp-insp-title">Зачёт по теме ${esc(mod.task)}</h2>
        <p class="bp-insp-desc">
          ${ppeEarned
            ? `Зачёт сдан — ${formatPointsLabel(mod.pts)} уже в твоём результате.`
            : `Станция КЕГЭ: 2 задачи (эталон + вариация ФИПИ) за ${ppeMins} мин без подсказок и подсветки кода.`}
        </p>
      </div>

      <div class="bp-insp-cta-wrap">
        ${!unlocked
          ? `<button type="button" class="ws-key ws-key-primary ws-key-full" data-action="cab-unlock-module" data-mod-select="${esc(mod.selectVal)}">${lockSvg12}<span>Открыть модуль · 1 790 ₽</span></button>`
          : `<button type="button" class="ws-key ws-key-primary ws-key-full" data-action="cab-start-mod-ppe" data-mod="${mod.num}">
              ${ppePassed ? 'Пройти ещё раз →' : 'Начать зачёт · 2 задачи →'}
            </button>`}
      </div>

      <div class="bp-insp-divider"></div>

      <div class="bp-insp-sec">
        <div class="bp-insp-sec-head">
          <span>Правила зачёта</span>
        </div>
        <ul class="bp-ppe-rules">
          <li><span>✕</span><span>Без подсказок, шпаргалок и подсветки кода</span></li>
          <li><span>✓</span><span>2 задачи: Эталон + Вариация (${ppeMins} мин, нужно 2 из 2)</span></li>
          <li><span>✓</span><span>Сданный зачёт засчитывает <strong>${formatPrimaryPointsLabel(mod.pts)}</strong></span></li>
        </ul>
      </div>
    </div>
  `;
}

function renderDeltaRingSvg(code, isDone, isSelected) {
  const r = 13;
  const c = 2 * Math.PI * r;
  const pct = isDone ? 1 : (isSelected ? 0.35 : 0);
  const offset = c * (1 - pct);
  const strokeColor = isDone ? '#10B981' : (isSelected ? '#2563EB' : 'transparent');
  const trackColor = isDone ? '#D1FAE5' : (isSelected ? '#BFDBFE' : '#E2E8F0');

  return `
    <span class="bp-dn-ring ${isDone ? 'is-done' : ''} ${isSelected ? 'is-selected' : ''}" aria-hidden="true">
      <svg width="32" height="32" viewBox="0 0 32 32">
        <circle cx="16" cy="16" r="${r}" fill="none" stroke="${trackColor}" stroke-width="2.2"/>
        ${pct > 0 ? `<circle cx="16" cy="16" r="${r}" fill="none" stroke="${strokeColor}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 16 16)"/>` : ''}
      </svg>
      <span class="bp-dn-ring-txt mono">${isDone ? '✓' : esc(code)}</span>
    </span>
  `;
}

function renderLessonVisualSceneSvg(lessonId) {
  if (lessonId === 'm1_1') {
    return `<svg class="bp-scene-svg" viewBox="0 0 264 88" fill="none" aria-hidden="true">
      <g class="bp-anim-head">
        <rect x="176" y="4" width="28" height="16" rx="4" fill="#2563EB"/>
        <text x="190" y="15" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">q1</text>
        <path d="M190 20V28M186.5 25L190 28.5L193.5 25" stroke="#2563EB" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <rect x="26" y="31" width="32" height="28" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.3"/>
      <text x="42" y="49" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600">λ</text>
      <rect x="63" y="31" width="32" height="28" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.3"/>
      <text x="79" y="49" text-anchor="middle" fill="#334155" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700">2</text>
      <rect x="100" y="31" width="32" height="28" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.3"/>
      <text x="116" y="49" text-anchor="middle" fill="#334155" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700">0</text>
      <rect x="137" y="31" width="32" height="28" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.3"/>
      <text x="153" y="49" text-anchor="middle" fill="#334155" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700">2</text>
      <rect x="174" y="31" width="32" height="28" rx="6" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.7"/>
      <text x="190" y="49" text-anchor="middle" fill="#1D4ED8" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700">7</text>
      <rect x="211" y="31" width="27" height="28" rx="6" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1.2" stroke-dasharray="3 2"/>
      <text x="224.5" y="49" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="600">λ</text>
      <rect x="64" y="66" width="136" height="18" rx="5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.1"/>
      <text x="132" y="78.5" text-anchor="middle" fill="#475569" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">(q1, 7) → 8, L ←, q1</text>
    </svg>`;
  }
  if (lessonId === 'm1_2') {
    return `<svg class="bp-scene-svg" viewBox="0 0 264 88" fill="none" aria-hidden="true">
      <rect x="14" y="6" width="236" height="76" rx="7" fill="#09090B" stroke="#27272A" stroke-width="1.2"/>
      <rect x="15" y="7" width="234" height="17" rx="6" fill="#141418"/>
      <line x1="15" y1="24" x2="249" y2="24" stroke="#27272A" stroke-width="1"/>
      <text x="25" y="18.5" fill="#A1A1AA" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600">solve_12.py</text>
      <text x="239" y="18.5" text-anchor="end" fill="#52525B" font-family="JetBrains Mono, monospace" font-size="8">Python</text>
      <text x="25" y="38" fill="#C084FC" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">while</text>
      <text x="58" y="38" fill="#E4E4E7" font-family="JetBrains Mono, monospace" font-size="9.5">state !=</text>
      <text x="108" y="38" fill="#6EE7B7" font-family="JetBrains Mono, monospace" font-size="9.5">'STOP'</text>
      <text x="143" y="38" fill="#E4E4E7" font-family="JetBrains Mono, monospace" font-size="9.5">:</text>
      <rect x="20" y="44" width="224" height="14" rx="3" fill="rgba(37,99,235,0.18)"/>
      <text x="33" y="54" fill="#93C5FD" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">tape[i] = sym</text>
      <text x="118" y="54" fill="#71717A" font-family="JetBrains Mono, monospace" font-size="8.5"># запись</text>
      <text x="33" y="70" fill="#C084FC" font-family="JetBrains Mono, monospace" font-size="9.5">if</text>
      <text x="48" y="70" fill="#E4E4E7" font-family="JetBrains Mono, monospace" font-size="9.5">move ==</text>
      <text x="93" y="70" fill="#6EE7B7" font-family="JetBrains Mono, monospace" font-size="9.5">'L'</text>
      <text x="111" y="70" fill="#E4E4E7" font-family="JetBrains Mono, monospace" font-size="9.5">: i -=</text>
      <text x="148" y="70" fill="#FCD34D" font-family="JetBrains Mono, monospace" font-size="9.5">1</text>
      <g class="bp-anim-out">
        <rect x="193" y="59" width="49" height="17" rx="4" fill="#064E3B" stroke="#10B981" stroke-width="1"/>
        <text x="217.5" y="70.5" text-anchor="middle" fill="#6EE7B7" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">→ 2002</text>
      </g>
    </svg>`;
  }
  if (lessonId === 'm2_1') {
    return `<svg class="bp-scene-svg" viewBox="0 0 264 88" fill="none" aria-hidden="true">
      <path d="M132 30L76 58M132 30L188 58" stroke="#CBD5E1" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="112" y="10" width="40" height="24" rx="6" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.4"/>
      <text x="132" y="25.5" text-anchor="middle" fill="#0F172A" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">s</text>
      <rect x="85" y="34" width="24" height="14" rx="3" fill="#F8FAFC"/>
      <text x="97" y="44" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600">+1</text>
      <rect x="155" y="34" width="24" height="14" rx="3" fill="#F8FAFC"/>
      <text x="167" y="44" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600">×2</text>
      <rect x="48" y="54" width="56" height="26" rx="6" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
      <text x="76" y="71" text-anchor="middle" fill="#047857" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">W1</text>
      <rect x="160" y="54" width="56" height="26" rx="6" fill="#FFF1F2" stroke="#F43F5E" stroke-width="1.5"/>
      <text x="188" y="71" text-anchor="middle" fill="#BE123C" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">L1</text>
    </svg>`;
  }
  if (lessonId === 'm2_2') {
    return `<svg class="bp-scene-svg" viewBox="0 0 264 88" fill="none" aria-hidden="true">
      <rect x="26" y="14" width="76" height="26" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4"/>
      <text x="64" y="30.5" text-anchor="middle" fill="#0F172A" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">(a, b)</text>
      <path d="M102 27H134M134 27L154 20M134 27L154 58" stroke="#94A3B8" stroke-width="1.5" stroke-linecap="round"/>
      <rect x="154" y="10" width="84" height="28" rx="6" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.5"/>
      <text x="196" y="28" text-anchor="middle" fill="#1D4ED8" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">any(h)</text>
      <rect x="154" y="48" width="84" height="28" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4"/>
      <text x="196" y="66" text-anchor="middle" fill="#334155" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">all(h)</text>
      <text x="64" y="62" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="9.5">m % 2 == 1</text>
    </svg>`;
  }
  if (lessonId === 'm3_1') {
    return `<svg class="bp-scene-svg" viewBox="0 0 264 88" fill="none" aria-hidden="true">
      <g class="bp-anim-win">
        <rect x="64" y="26" width="132" height="36" rx="7" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.6"/>
      </g>
      <rect x="24" y="31" width="28" height="26" rx="5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
      <text x="38" y="48" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600">A</text>
      <rect x="70" y="31" width="28" height="26" rx="5" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.2"/>
      <text x="84" y="48" text-anchor="middle" fill="#1E293B" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">X</text>
      <rect x="102" y="31" width="28" height="26" rx="5" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.2"/>
      <text x="116" y="48" text-anchor="middle" fill="#1E293B" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">B</text>
      <rect x="134" y="31" width="28" height="26" rx="5" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.2"/>
      <text x="148" y="48" text-anchor="middle" fill="#1E293B" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">X</text>
      <rect x="166" y="31" width="24" height="26" rx="5" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1.2"/>
      <text x="178" y="48" text-anchor="middle" fill="#1E293B" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">C</text>
      <rect x="210" y="31" width="28" height="26" rx="5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
      <text x="224" y="48" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600">X</text>
      <text x="76" y="18" text-anchor="middle" fill="#2563EB" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700">left ↓</text>
      <text x="184" y="18" text-anchor="middle" fill="#2563EB" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700">↓ right</text>
      <text x="132" y="78" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="9">окно ≤ K символов</text>
    </svg>`;
  }
  if (lessonId === 'm3_2') {
    return `<svg class="bp-scene-svg" viewBox="0 0 264 88" fill="none" aria-hidden="true">
      <rect x="52" y="10" width="160" height="20" rx="5" fill="#09090B"/>
      <text x="132" y="23" text-anchor="middle" fill="#6EE7B7" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">r'(?:0|[1-9]\d*)(?:[-*]...)'</text>
      <rect x="18" y="42" width="228" height="32" rx="7" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.3"/>
      <rect x="26" y="47" width="66" height="22" rx="4" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.3"/>
      <text x="59" y="61.5" text-anchor="middle" fill="#1D4ED8" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">12*0-4</text>
      <text x="106" y="61.5" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="10.5">--</text>
      <rect x="122" y="47" width="52" height="22" rx="4" fill="#ECFDF5" stroke="#10B981" stroke-width="1.3"/>
      <text x="148" y="61.5" text-anchor="middle" fill="#047857" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">35*7</text>
      <text x="189" y="61.5" text-anchor="middle" fill="#E11D48" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600">00</text>
      <rect x="206" y="47" width="32" height="22" rx="4" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.2"/>
      <text x="222" y="61.5" text-anchor="middle" fill="#1D4ED8" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">9</text>
    </svg>`;
  }
  if (lessonId === 'm4_1') {
    return `<svg class="bp-scene-svg" viewBox="0 0 264 88" fill="none" aria-hidden="true">
      <line x1="22" y1="70" x2="242" y2="70" stroke="#CBD5E1" stroke-width="1.4" stroke-linecap="round"/>
      <rect x="28" y="16" width="58" height="16" rx="4" fill="#2563EB"/>
      <rect x="66" y="38" width="64" height="16" rx="4" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.2" stroke-dasharray="3 2"/>
      <rect x="96" y="16" width="62" height="16" rx="4" fill="#2563EB"/>
      <rect x="168" y="16" width="66" height="16" rx="4" fill="#10B981"/>
      <text x="57" y="27" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700">✓ #1</text>
      <text x="127" y="27" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700">✓ #2</text>
      <text x="201" y="27" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700">✓ #3</text>
      <text x="132" y="83" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="9">sort(key = end)</text>
    </svg>`;
  }
  if (lessonId === 'm4_2') {
    return `<svg class="bp-scene-svg" viewBox="0 0 264 88" fill="none" aria-hidden="true">
      <line x1="22" y1="70" x2="242" y2="70" stroke="#CBD5E1" stroke-width="1.4" stroke-linecap="round"/>
      <rect x="28" y="20" width="52" height="16" rx="4" fill="#94A3B8"/>
      <rect x="88" y="20" width="52" height="16" rx="4" fill="#94A3B8"/>
      <rect x="148" y="16" width="44" height="16" rx="4" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="3 2"/>
      <rect x="164" y="42" width="72" height="18" rx="4" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.6"/>
      <text x="200" y="54" text-anchor="middle" fill="#1D4ED8" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">max старт</text>
      <path d="M170 33V40" stroke="#2563EB" stroke-width="1.5" stroke-linecap="round"/>
      <text x="132" y="83" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="9">замена последнего слота</text>
    </svg>`;
  }
  if (lessonId === 'm5_1') {
    return `<svg class="bp-scene-svg" viewBox="0 0 264 88" fill="none" aria-hidden="true">
      <rect x="24" y="10" width="216" height="68" rx="6" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>
      <circle cx="68" cy="30" r="3" fill="#93C5FD"/><circle cx="88" cy="24" r="3" fill="#93C5FD"/>
      <circle cx="60" cy="46" r="3" fill="#93C5FD"/><circle cx="92" cy="48" r="3" fill="#93C5FD"/>
      <circle cx="76" cy="56" r="3" fill="#93C5FD"/>
      <circle cx="76" cy="40" r="5" fill="#2563EB"/>
      <circle cx="172" cy="30" r="3" fill="#6EE7B7"/><circle cx="196" cy="26" r="3" fill="#6EE7B7"/>
      <circle cx="166" cy="52" r="3" fill="#6EE7B7"/><circle cx="204" cy="48" r="3" fill="#6EE7B7"/>
      <circle cx="186" cy="58" r="3" fill="#6EE7B7"/>
      <circle cx="186" cy="42" r="5" fill="#059669"/>
      <line x1="132" y1="14" x2="132" y2="74" stroke="#CBD5E1" stroke-width="1.2" stroke-dasharray="3 3"/>
    </svg>`;
  }
  return `<svg class="bp-scene-svg" viewBox="0 0 264 88" fill="none" aria-hidden="true">
    <path d="M36 14V70H236" stroke="#CBD5E1" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M40 66Q110 62 152 14" stroke="#E11D48" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <path d="M40 66L224 46" stroke="#10B981" stroke-width="2" stroke-linecap="round" fill="none"/>
    <text x="156" y="21" fill="#E11D48" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">O(N²)</text>
    <text x="200" y="40" fill="#059669" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">O(N)</text>
    <text x="136" y="83" text-anchor="middle" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="9">файл B · 100 000 строк</text>
  </svg>`;
}

function renderModuleRouteHtml(mod, animCls, opts) {
  const mode = savedProgress.accessMode;
  const isSingle = mode === 'single';
  const unlocked = isModuleUnlocked(mod.num);
  const summary = getModuleStudySummary(mod);
  const doneSet = getCompletedLessonsSet();
  const doneDeltas = getCompletedDeltasSet();
  const deltasReady = isDeltaBranchUnlockedByProgress(mod);
  const ptsTone = getPtsToneClass(mod.pts);
  const ppePassed = isModulePpePassed(mod.num);
  const deltas = mod.deltaBranches || [];
  const allDeltasDone = deltas.length > 0 && summary.deltasDone === deltas.length;
  const activeNode = getEffectiveRouteNode(mod);
  const inspAnimCls = opts && opts.animateInspector ? ' step-fade' : '';

  const m1StepRaw = savedProgress.lessonStep || 1;
  const m1Step = typeof getLessonStageFromStep === 'function' ? getLessonStageFromStep(m1StepRaw) : Math.min(6, m1StepRaw);
  const m1Started = m1StepRaw > 1 || Boolean(savedProgress.step1Choice) || Boolean(savedProgress.step3Solved) || Boolean(savedProgress.step4Solved);
  const m4InProgStep = 2;

  const lockSvg12 = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
  const shieldSvg16 = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;

  // Tier 1: Light Engineering Visual Scene Cards (Matches Learning Map DNA)
  const coreNodesHtml = mod.lessons.map((l, idx) => {
    const lessonDone = unlocked && doneSet.has(l.id);
    const lKey = l.lessonKey || (idx === 1 ? 'l2' : 'l1');
    const lessonM1Active = unlocked && !lessonDone && mod.hasInteractiveLesson && m1Started && currentLessonKey === lKey;
    const lessonM4Active = unlocked && !lessonDone && mod.num === '04' && isSingle && idx === 0;
    const lessonActive = lessonM1Active || lessonM4Active;
    const activeStepVal = lessonM1Active ? m1Step : (lessonM4Active ? m4InProgStep : 0);
    const stepNum = lessonDone ? 6 : activeStepVal;
    const passedSegs = lessonDone ? 6 : (lessonActive ? Math.max(0, activeStepVal - 1) : 0);
    const subTitle = l.shortLabel.replace(/^Урок\s+\d+\s*·\s*/, '');
    const isSel = activeNode.type === 'lesson' && activeNode.idx === idx;
    const idxCode = String(idx + 1).padStart(2, '0');

    const cls = ['bp-vis-card'];
    if (isSel) cls.push('is-selected');
    if (lessonDone) cls.push('is-done');
    if (!unlocked) cls.push('is-locked');

    return `
      <button type="button" class="${cls.join(' ')}" data-action="cab-route-pick-node" data-node-type="lesson" data-lesson-idx="${idx}">
        <div class="bp-vis-stage">
          <div class="bp-vis-stage-top mono">
            <span class="bp-vis-num">${idxCode}</span>
            <span class="bp-vis-meta">${lessonDone ? '<span class="bp-vis-done">✓ Пройден</span>' : esc(l.mins)}</span>
          </div>
          <div class="bp-vis-art">
            ${renderLessonVisualSceneSvg(l.id)}
          </div>
        </div>

        <div class="bp-vis-body">
          <div class="bp-vis-title">${esc(subTitle)}</div>
          <div class="bp-vis-foot">
            ${renderSixSegments(unlocked ? passedSegs : 0, unlocked && lessonActive ? activeStepVal : 0, lessonDone)}
            <span class="bp-vis-step mono">${unlocked ? `${stepNum} / 6` : 'В модуле'}</span>
          </div>
        </div>
      </button>
    `;
  }).join('');

  // Section 2: Clean 1-Column Registry List (Linear / GitHub Style — distinct form-factor from visual lesson cards)
  const deltaNodesHtml = deltas.map((d, idx) => {
    const isDone = unlocked && doneDeltas.has(d.id);
    const isSel = activeNode.type === 'delta' && activeNode.id === d.id;
    const code = String(idx + 1).padStart(2, '0');
    const cls = ['bp-type-row'];
    if (isSel) cls.push('is-selected');
    if (isDone) cls.push('is-done');
    if (!unlocked) cls.push('is-locked');

    return `
      <button type="button" class="${cls.join(' ')}" data-action="cab-route-pick-node" data-node-type="delta" data-delta="${esc(d.id)}">
        <span class="bp-type-left">
          <span class="bp-type-idx mono">${isDone ? '✓' : code}</span>
          <span class="bp-type-title">${esc(d.title)}</span>
        </span>
        <span class="bp-type-right">
          <span class="bp-type-tag">${esc(d.badge)}</span>
          <span class="bp-type-time mono">${esc(d.mins)}</span>
          ${!unlocked ? `<span class="bp-type-lock">${lockSvg12}</span>` : '<span class="bp-type-arrow" aria-hidden="true">→</span>'}
        </span>
      </button>
    `;
  }).join('');

  const ppeSelected = activeNode.type === 'ppe';
  const totalReadyUnits = summary.lessonsTotal + summary.deltasTotal;
  const doneReadyUnits = unlocked ? (summary.lessonsDone + summary.deltasDone) : 0;
  const readyPct = ppePassed && unlocked
    ? 100
    : (totalReadyUnits > 0 ? Math.round((doneReadyUnits / totalReadyUnits) * 100) : 0);
  const readyLabel = !unlocked
    ? 'Откроется вместе с модулем'
    : (ppePassed
      ? 'Зачёт сдан'
      : `Готовность · ${doneReadyUnits} из ${totalReadyUnits}`);

  const ppeMinsRoute = typeof KEGE_MODULE_SECONDS !== 'undefined' && KEGE_MODULE_SECONDS[mod.num]
    ? Math.round(KEGE_MODULE_SECONDS[mod.num] / 60)
    : 20;
  const grobTasks = practiceTasks.filter(t => t.topic === mod.topic && t.level === 'grob');
  const grobSolvedCnt = grobTasks.filter(t => typeof userTaskState !== 'undefined' && userTaskState[t.id] && userTaskState[t.id].status === 'correct').length;
  const isGrobShelfOpen = grobShelfExpandedByMod[mod.num] !== undefined
    ? Boolean(grobShelfExpandedByMod[mod.num])
    : ((ppePassed && unlocked) || activeNode.type === 'grob');
  const grobCardsHtml = grobTasks.map(gt => {
    const gSel = activeNode.type === 'grob' && activeNode.id === gt.id;
    const gSolved = unlocked && typeof userTaskState !== 'undefined' && userTaskState[gt.id] && userTaskState[gt.id].status === 'correct';
    const gCode = typeof getTaskCodeNumber === 'function' ? getTaskCodeNumber(gt) : `#${gt.num}`;
    const gMeta = GROB_DETAILS[gt.id] || { badge: gCode };
    return `
      <button type="button" class="bp-grob-card ${gSel ? 'is-selected' : ''} ${gSolved ? 'is-done' : ''} ${!unlocked ? 'is-locked' : ''}" data-action="cab-route-pick-node" data-node-type="grob" data-grob-id="${esc(gt.id)}">
        <div class="bp-grob-card-top">
          <span class="bp-grob-case mono">${esc(gMeta.badge)}</span>
          <span class="bp-grob-status mono ${gSolved ? 'is-ok' : ''}">${gSolved ? '✓' : esc(gCode)}</span>
        </div>
        <div class="bp-grob-card-title">${esc(gt.shortTitle)}</div>
        <div class="bp-grob-card-foot">
          <span class="bp-grob-src">${esc(gt.source || 'СтатГрад')}</span>
          <span class="bp-grob-arrow" aria-hidden="true">→</span>
        </div>
      </button>
    `;
  }).join('');

  return `
    <div class="ws-shell is-route-shell">
      ${renderAppSidebarHtml('cabinet')}

      <div class="bp-workspace${animCls}">
        <!-- Clean 56px Topbar with Unified Underline Tab-Bar (No Duplicate Badges) -->
        <header class="bp-topbar">
          <div class="bp-topbar-inner">
            <button type="button" class="mr-top-back" data-action="cab-back-map">← Карта обучения</button>
            ${renderRouteModuleTabsHtml(mod.num)}
            <div class="bp-topbar-right">
              <button type="button" class="mr-top-cs-btn" data-action="${unlocked ? 'cab-to-cs' : 'cab-unlock-module'}" data-cs="${esc(mod.csId)}" data-mod-select="${esc(mod.selectVal)}">
                ${ICONS.file}
                <span>Шпаргалка</span>
              </button>
            </div>
          </div>
        </header>

        <!-- Full-Height Split Studio: Left Clean Sections on #EEF2F6 | Right Calm Inspector -->
        <div class="bp-split">
          <section class="bp-canvas" aria-label="Маршрут модуля ${esc(mod.task)}">
            <div class="bp-canvas-inner">
              <div class="bp-canvas-head">
                <div>
                  <div class="bp-canvas-kicker mono">Модуль ${esc(mod.num)} · ${esc(mod.task)}</div>
                  <h1 class="bp-canvas-title">${esc(mod.title)}</h1>
                </div>
                ${renderPointsWeightHtml(mod.pts, { locked: !unlocked })}
              </div>

              <!-- 3-STAGE ROUTE SPINE (LINEAR / STRIPE STYLE — NO GENERIC HR DIVIDERS) -->
              <div class="bp-route-spine">
                <!-- STAGE 01: FOUNDATION LESSONS -->
                <div class="bp-stage ${summary.baseDone && unlocked ? 'is-done' : (unlocked ? 'is-active' : 'is-locked')}">
                  <div class="bp-stage-rail" aria-hidden="true">
                    <span class="bp-stage-node mono">${summary.baseDone && unlocked ? '✓' : '01'}</span>
                    <span class="bp-stage-line"></span>
                  </div>
                  <div class="bp-stage-body">
                    <div class="bp-stage-head">
                      <span class="bp-section-title">Базовые уроки</span>
                      <span class="bp-stage-rule" aria-hidden="true"></span>
                      <span class="bp-section-meta mono">${esc(mod.totalMins)}</span>
                    </div>
                    <div class="bp-vis-grid ${mod.lessons.length === 1 ? 'is-single' : ''}">
                      ${coreNodesHtml}
                    </div>
                  </div>
                </div>

                <!-- STAGE 02: FIPI TASK TYPES -->
                <div class="bp-stage ${allDeltasDone && unlocked ? 'is-done' : (summary.baseDone && unlocked ? 'is-active' : (!unlocked ? 'is-locked' : ''))}">
                  <div class="bp-stage-rail" aria-hidden="true">
                    <span class="bp-stage-node mono">${allDeltasDone && unlocked ? '✓' : '02'}</span>
                    <span class="bp-stage-line"></span>
                  </div>
                  <div class="bp-stage-body">
                    <div class="bp-stage-head">
                      <span class="bp-section-title">Типы задач ФИПИ</span>
                      <span class="bp-stage-rule" aria-hidden="true"></span>
                      <span class="bp-section-meta mono">${unlocked ? summary.deltasDone : 0} / ${deltas.length}</span>
                    </div>
                    <div class="bp-type-list ${!unlocked ? 'is-locked' : ''}">
                      ${deltaNodesHtml}
                    </div>
                  </div>
                </div>

                <!-- STAGE 03: PPE EXAM GATE -->
                <div class="bp-stage is-last ${ppePassed && unlocked ? 'is-done' : (allDeltasDone && unlocked ? 'is-active' : (!unlocked ? 'is-locked' : ''))}">
                  <div class="bp-stage-rail" aria-hidden="true">
                    <span class="bp-stage-node mono">${ppePassed && unlocked ? '✓' : '03'}</span>
                  </div>
                  <div class="bp-stage-body">
                    <div class="bp-stage-head">
                      <span class="bp-section-title">Контроль ППЭ</span>
                      <span class="bp-stage-rule" aria-hidden="true"></span>
                      <span class="bp-section-meta mono">${ppePassed && unlocked ? '✓ Сдан' : `${readyPct}%`}</span>
                    </div>
                    <button type="button" class="bp-ppe-gate ${ppeSelected ? 'is-selected' : ''} ${ppePassed && unlocked ? 'is-passed' : ''} ${!unlocked ? 'is-locked' : ''}" data-action="cab-route-pick-node" data-node-type="ppe">
                      <div class="bp-ppe-top">
                        <div class="bp-ppe-gate-left">
                          <span class="bp-ppe-gate-ico">${shieldSvg16}</span>
                          <div>
                            <div class="bp-ppe-gate-title">Зачёт по теме без подсказок</div>
                            <div class="bp-ppe-gate-sub">
                              ${!unlocked ? `2 задачи (эталон + вариация) · ${ppeMinsRoute} мин · в модуле` : (ppePassed ? 'Зачёт сдан (2 из 2) — можно пройти ещё раз' : `2 задачи (эталон + вариация) · ${ppeMinsRoute} мин → зачёт балла ЕГЭ`)}
                            </div>
                          </div>
                        </div>
                        ${renderPointsWeightHtml(mod.pts, { locked: !unlocked, passed: ppePassed && unlocked })}
                      </div>

                      <div class="bp-ppe-ready">
                        <div class="bp-ppe-ready-meta">
                          <span>${readyLabel}</span>
                          <span class="mono ${readyPct === 100 ? 'is-ok' : ''}">${readyPct}%</span>
                        </div>
                        <div class="bp-ppe-track" aria-hidden="true">
                          <div class="bp-ppe-fill ${readyPct === 100 ? 'is-done' : ''}" style="width: ${readyPct}%;"></div>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              ${grobTasks.length > 0 ? `
                <div class="bp-bonus-sec ${isGrobShelfOpen ? 'is-open' : ''}">
                  <button type="button" class="bp-grob-toggle" data-action="cab-toggle-grobs" data-mod="${mod.num}" aria-expanded="${isGrobShelfOpen ? 'true' : 'false'}">
                    <span class="bp-grob-toggle-left">
                      <span class="bp-grob-lvl mono">95+</span>
                      <span class="bp-grob-toggle-title">Гробы по теме · ${grobTasks.length} задачи</span>
                      <span class="bp-grob-toggle-note">на зачёт не влияют</span>
                    </span>
                    <span class="bp-grob-toggle-right">
                      <span class="bp-section-meta mono">${unlocked ? grobSolvedCnt : 0} / ${grobTasks.length}</span>
                      <span class="bp-grob-chev" aria-hidden="true">${isGrobShelfOpen ? '▴' : '▾'}</span>
                    </span>
                  </button>
                  ${isGrobShelfOpen ? `
                    <div class="bp-grob-grid ${!unlocked ? 'is-locked' : ''}">
                      ${grobCardsHtml}
                    </div>
                  ` : ''}
                </div>
              ` : ''}
            </div>
          </section>

          <!-- RIGHT: SPACIOUS LIVE INSPECTOR (#FFFFFF) -->
          <aside class="bp-inspector" aria-label="Детали выбранного узла">
            ${renderRouteInspectorHtml(mod, activeNode, inspAnimCls)}
          </aside>
        </div>
      </div>
    </div>
  `;
}

// ---------------------------------------------------------------------
// LEVEL 2B: 3-STEP DELTA BRANCH DIFF PLAYER (Unified / Split + Fill-in)
// ---------------------------------------------------------------------
function renderDeltaCodeUnifiedHtml(delta) {
  const adaptMap = {};
  (delta.adaptNotes || []).forEach(note => {
    if (!adaptMap[note.line]) adaptMap[note.line] = [];
    adaptMap[note.line].push(note);
  });

  return (delta.diffLines || []).map((ln, idx) => {
    const lineNum = idx + 1;
    const isDel = ln.type === 'del';
    const isAdd = ln.type === 'add';
    const sign = isDel ? '−' : (isAdd ? '+' : ' ');
    const cls = ['dl-code-line'];
    if (isDel) cls.push('is-del');
    else if (isAdd) cls.push('is-add');
    const hasAdapt = Boolean(adaptMap[lineNum]);
    if (hasAdapt) cls.push('is-adapt-mark');
    if (hasAdapt && deltaAdaptOpen) cls.push('is-adapt-target');

    const notesHtml = deltaAdaptOpen && adaptMap[lineNum]
      ? adaptMap[lineNum].map(n => `
          <div class="dl-inline-note fade-in">
            <span class="dl-inline-arrow" aria-hidden="true">↳</span>
            <span><strong>${esc(n.label)}:</strong> ${esc(n.hint)}</span>
          </div>
        `).join('')
      : '';

    return `
      <div class="${cls.join(' ')}">
        <span class="dl-code-ln mono">${lineNum}</span>
        <span class="dl-code-sign mono">${sign}</span>
        <span class="dl-code-src">${highlightPythonCode(ln.text)}</span>
      </div>
      ${notesHtml}
    `;
  }).join('');
}

function renderDeltaCodeSplitHtml(delta) {
  const leftLines = [];
  const rightLines = [];
  let lNum = 0;
  let rNum = 0;
  (delta.diffLines || []).forEach(ln => {
    if (ln.type === 'ctx') {
      lNum++;
      rNum++;
      leftLines.push({ num: lNum, type: 'ctx', text: ln.text });
      rightLines.push({ num: rNum, type: 'ctx', text: ln.text });
    } else if (ln.type === 'del') {
      lNum++;
      leftLines.push({ num: lNum, type: 'del', text: ln.text });
    } else if (ln.type === 'add') {
      rNum++;
      rightLines.push({ num: rNum, type: 'add', text: ln.text });
    }
  });

  const renderCol = (rows) => rows.map(r => {
    const sign = r.type === 'del' ? '−' : (r.type === 'add' ? '+' : ' ');
    const cls = ['dl-code-line', r.type === 'del' ? 'is-del' : (r.type === 'add' ? 'is-add' : '')].filter(Boolean).join(' ');
    return `
      <div class="${cls}">
        <span class="dl-code-ln mono">${r.num}</span>
        <span class="dl-code-sign mono">${sign}</span>
        <span class="dl-code-src">${highlightPythonCode(r.text)}</span>
      </div>
    `;
  }).join('');

  return `
    <div class="dl-split-grid">
      <div class="dl-split-col">
        <div class="dl-split-col-head">${esc(delta.baseLabel || 'Эталонный код')}</div>
        <div class="dl-split-col-body">${renderCol(leftLines)}</div>
      </div>
      <div class="dl-split-col">
        <div class="dl-split-col-head is-new">${esc(delta.deltaLabel || 'Код нового типа')}</div>
        <div class="dl-split-col-body">${renderCol(rightLines)}</div>
      </div>
    </div>
  `;
}

function renderDeltaPlayerHtml(mod, delta, animCls) {
  const doneDeltas = getCompletedDeltasSet();
  const isDone = doneDeltas.has(delta.id);
  const adaptCount = (delta.adaptNotes || []).length;
  const fillVal = deltaFillInValues[delta.id] !== undefined ? deltaFillInValues[delta.id] : '';
  const fillStatus = deltaFillInStatus[delta.id] || null;
  const showHint = Boolean(deltaHintVisible[delta.id]);

  const linkedTasks = (delta.taskIds || [])
    .map(tid => (typeof practiceTasks !== 'undefined' ? practiceTasks.find(t => t.id === tid) : null))
    .filter(Boolean);

  const switcherHtml = (mod.deltaBranches || []).map((d, idx) => {
    const active = d.id === delta.id;
    const dDone = doneDeltas.has(d.id);
    return `
      <button type="button" class="dl-tab-btn ${active ? 'is-active' : ''} ${dDone ? 'is-done' : ''}" data-action="cab-open-delta" data-delta="${esc(d.id)}">
        <span class="mono">${idx + 1}.</span>
        <span>${esc(d.title)}</span>
        ${dDone ? '<span class="dl-tab-ok">✓</span>' : ''}
      </button>
    `;
  }).join('');

  return `
    <div class="ws-shell is-route-shell">
      ${renderAppSidebarHtml('cabinet')}

      <div class="mr-scroll-area${animCls}">
        <!-- Sticky 56px Topbar (Unified with Module Route & Cheatsheets) -->
        <header class="mr-sticky-topbar">
          <div class="mr-sticky-inner">
            <button type="button" class="mr-top-back" data-action="cab-open-route" data-mod="${mod.num}">← Маршрут ${esc(mod.task)}</button>
            <div class="mr-top-delta-ctx">
              <span class="mono">${esc(mod.task)}</span>
              <span class="mr-ed-dot" aria-hidden="true">·</span>
              <span>Разбор типа</span>
            </div>
            <span class="dl-status-pill ${isDone ? 'is-done' : ''}">
              ${isDone ? '✓ Разобрано' : esc(delta.mins)}
            </span>
          </div>
        </header>

        <main class="mr-page" aria-label="Дельта-ветка: ${esc(delta.title)}">
          <!-- Horizontal Switcher Across Module Deltas -->
          <div class="dl-tabs-strip" role="tablist" aria-label="Дельта-типы модуля ${esc(mod.task)}">
            ${switcherHtml}
          </div>

          <!-- Header -->
          <header class="dl-head">
            <div class="dl-head-meta">
              <span class="mr-delta-badge">${esc(delta.badge)}</span>
              <span class="dl-head-time mono">${esc(delta.mins)} · ${delta.taskCount} задачи</span>
            </div>
            <h1 class="dl-head-title">${esc(delta.title)}</h1>
          </header>

          <!-- STEP 1: CONDITION DIFFERENCE -->
          <section class="dl-card" aria-label="Шаг 1: сравнение условия">
            <div class="dl-step-head">
              <span class="dl-step-num mono">Шаг 1 · 30 сек</span>
              <h2 class="dl-step-title">Что изменилось в условии</h2>
            </div>
            <div class="dl-compare-strip">
              <div class="dl-compare-pill is-base">
                <span class="dl-compare-lbl">Было в эталоне</span>
                <strong>${esc(delta.baseLabel)}</strong>
              </div>
              <span class="dl-compare-arrow" aria-hidden="true">→</span>
              <div class="dl-compare-pill is-new">
                <span class="dl-compare-lbl">Стало в этом типе</span>
                <strong>${esc(delta.deltaLabel)}</strong>
              </div>
            </div>
            <p class="dl-step-text">${esc(delta.condDiff)}</p>
          </section>

          <!-- STEP 2: DIFF PLAYER + KEYBOARD FILL-IN -->
          <section class="dl-card" aria-label="Шаг 2: правка шаблона">
            <div class="dl-step-head-row">
              <div class="dl-step-head">
                <span class="dl-step-num mono">Шаг 2 · 1–2 мин</span>
                <h2 class="dl-step-title">Что меняется в коде</h2>
              </div>

              <div class="dl-diff-controls">
                <div class="dl-seg-group" role="group" aria-label="Вид сравнения кода">
                  <button type="button" class="dl-seg-btn ${deltaDiffLayout === 'unified' ? 'is-active' : ''}" data-action="delta-set-layout" data-layout="unified">Сплошной</button>
                  <button type="button" class="dl-seg-btn ${deltaDiffLayout === 'split' ? 'is-active' : ''}" data-action="delta-set-layout" data-layout="split">Рядом</button>
                </div>
                ${adaptCount > 0 && deltaDiffLayout === 'unified' ? `
                  <button type="button" class="dl-adapt-btn ${deltaAdaptOpen ? 'is-active' : ''}" data-action="delta-toggle-adapt" aria-pressed="${deltaAdaptOpen ? 'true' : 'false'}">
                    <span>Что менять (${adaptCount})</span>
                  </button>
                ` : ''}
              </div>
            </div>

            <div class="dl-ide">
              <div class="dl-ide-head">
                <span class="dl-ide-file mono">task_${esc(mod.topic)}.py</span>
                <span class="dl-ide-legend">
                  <span class="is-del">− было</span>
                  <span class="is-add">+ стало</span>
                </span>
              </div>
              <div class="dl-ide-body">
                ${deltaDiffLayout === 'split' ? renderDeltaCodeSplitHtml(delta) : renderDeltaCodeUnifiedHtml(delta)}
              </div>
            </div>

            <div class="dl-trap-note">
              <strong>Важно:</strong> ${esc(delta.answerTrap)}
            </div>

            ${delta.fillIn ? `
              <div class="dl-fill-box">
                <div class="dl-fill-head">
                  <span class="dl-fill-label">Допиши ключевую строку сам</span>
                  <button type="button" class="dl-hint-link" data-action="delta-toggle-hint" data-delta="${esc(delta.id)}">
                    ${showHint ? 'Скрыть подсказку' : 'Подсказка'}
                  </button>
                </div>
                <p class="dl-fill-prompt">${esc(delta.fillIn.prompt)}</p>

                <div class="dl-fill-editor">
                  ${delta.fillIn.before ? `<pre class="dl-fill-ctx">${highlightPythonCode(delta.fillIn.before.replace(/\n$/, ''))}</pre>` : ''}
                  <div class="dl-fill-input-row">
                    <span class="dl-fill-caret mono">&gt;</span>
                    <input
                      type="text"
                      id="delta-fillin-input"
                      class="dl-fill-input mono ${fillStatus === 'ok' ? 'is-ok' : (fillStatus === 'err' ? 'is-err' : '')}"
                      value="${esc(fillVal)}"
                      placeholder="${esc(delta.fillIn.placeholder)}"
                      spellcheck="false"
                      autocomplete="off"
                      data-input="delta-fillin"
                      data-delta="${esc(delta.id)}"
                      aria-label="Ввод ключевой строки Python"
                    />
                  </div>
                  ${delta.fillIn.after ? `<pre class="dl-fill-ctx">${highlightPythonCode(delta.fillIn.after.replace(/^\n/, ''))}</pre>` : ''}
                </div>

                <div class="dl-fill-actions">
                  <button type="button" class="ws-key ws-key-primary" data-action="delta-check-fillin" data-delta="${esc(delta.id)}">
                    Проверить строку
                  </button>
                  <button type="button" class="ws-key ws-key-outline" data-action="delta-insert-example" data-delta="${esc(delta.id)}">
                    Подставить образец
                  </button>
                </div>

                ${showHint ? `<div class="dl-fill-feedback is-info fade-in">${esc(delta.fillIn.hint)}</div>` : ''}
                ${fillStatus === 'ok' ? `<div class="dl-fill-feedback is-ok fade-in"><strong>✓ Верно!</strong> Строка принята, тип отмечен как разобранный.</div>` : ''}
                ${fillStatus === 'err' ? `<div class="dl-fill-feedback is-err fade-in"><strong>Пока не совпадает.</strong> ${esc(delta.fillIn.hint)}</div>` : ''}
              </div>
            ` : ''}
          </section>

          <!-- STEP 3: PRACTICE SERIES OF 3 TASKS -->
          <section class="dl-card" aria-label="Шаг 3: отработка на 3 задачах">
            <div class="dl-step-head">
              <span class="dl-step-num mono">Шаг 3 · 2–3 мин</span>
              <h2 class="dl-step-title">Закрепление на серии из ${linkedTasks.length || delta.taskCount} задач</h2>
            </div>

            ${linkedTasks.length > 0 ? `
              <div class="dl-task-list">
                ${linkedTasks.map((t, idx) => `
                  <button type="button" class="dl-task-row" data-action="delta-open-task" data-delta="${esc(delta.id)}" data-task="${esc(t.id)}">
                    <span class="dl-task-num mono">0${idx + 1}</span>
                    <span class="dl-task-name">${esc(t.shortTitle)}</span>
                    <span class="dl-task-go">Решить →</span>
                  </button>
                `).join('')}
              </div>
            ` : ''}

            <div class="dl-step3-foot">
              <button type="button" class="ws-key ws-key-primary" data-action="delta-to-practice" data-delta="${esc(delta.id)}">
                Отработать ${linkedTasks.length || delta.taskCount} задачи в Нарешивалке →
              </button>
              ${!isDone ? `
                <button type="button" class="ws-key ws-key-outline" data-action="delta-mark-done" data-delta="${esc(delta.id)}">
                  Отметить разобранным ✓
                </button>
              ` : `
                <button type="button" class="ws-key ws-key-outline" data-action="cab-open-route" data-mod="${mod.num}">
                  Вернуться к маршруту модуля
                </button>
              `}
            </div>
          </section>
        </main>
      </div>
    </div>
  `;
}

// ---------------------------------------------------------------------
// LEVEL 1: LEARNING MAP (BENTO GRID + INSPECTOR) + ROUTER
// ---------------------------------------------------------------------
function renderCabinet(opts) {
  const root = document.getElementById('cabinet-root');
  if (!root) return;
  const animateSection = Boolean(opts && opts.animateSection);
  const animateInspector = Boolean(opts && opts.animateInspector);
  const secAnimCls = animateSection ? ' section-enter' : '';

  const mode = savedProgress.accessMode;
  const isSingle = mode === 'single';
  const doneSet = getCompletedLessonsSet();
  const doneDeltas = getCompletedDeltasSet();

  if (!selectedCabinetModNum) {
    selectedCabinetModNum = getDefaultSelectedModNum(mode);
  }

  const selMod = getSelectedCabinetModule();

  // Level 2B: Delta Diff Player
  if (cabinetViewMode === 'delta' && activeDeltaId) {
    const found = getDeltaById(activeDeltaId);
    if (found && isModuleUnlocked(found.mod.num)) {
      selectedCabinetModNum = found.mod.num;
      root.innerHTML = renderDeltaPlayerHtml(found.mod, found.delta, animateSection ? ' section-enter' : ' step-fade');
      return;
    }
    cabinetViewMode = 'route';
  }

  // Level 2: Module Blueprint Studio
  if (cabinetViewMode === 'route') {
    root.innerHTML = renderModuleRouteHtml(selMod, animateSection ? ' section-enter' : '', { animateInspector });
    return;
  }

  // Level 1: Bento Learning Map
  const m1StepRaw = savedProgress.lessonStep || 1;
  const m1Step = typeof getLessonStageFromStep === 'function' ? getLessonStageFromStep(m1StepRaw) : Math.min(6, m1StepRaw);
  const m1Started = m1StepRaw > 1 || Boolean(savedProgress.step1Choice) || Boolean(savedProgress.step3Solved) || Boolean(savedProgress.step4Solved);
  const m4InProgStep = 2;

  const selUnlocked = isModuleUnlocked(selMod.num);
  const selSummary = getModuleStudySummary(selMod);
  const selAllDone = selUnlocked && selSummary.baseDone;
  const selIsM1InProg = selUnlocked && !selAllDone && selMod.hasInteractiveLesson && m1Started;
  const selIsM4InProg = selUnlocked && !selAllDone && selMod.num === '04' && isSingle && selSummary.lessonsDone === 0;

  const lockSvg12 = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
  const warnSvg14 = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;

  const detailTagTone = !selUnlocked
    ? 'is-locked'
    : (selMod.pts === 1 ? 'is-emerald' : 'is-violet');

  // Primary CTA enters Module Route (or unlocks module)
  const rightPrimaryCtaHtml = !selUnlocked
    ? `
      <div class="ws-cta-stack">
        <button type="button" class="ws-key ws-key-primary ws-key-full" data-action="cab-unlock-module" data-mod-select="${esc(selMod.selectVal)}">
          ${lockSvg12}
          <span>Открыть модуль · 1 790 ₽</span>
        </button>
        <button type="button" class="ws-key ws-key-outline ws-key-full" data-action="cab-open-route" data-mod="${selMod.num}">
          Посмотреть программу модуля →
        </button>
      </div>
    `
    : `
      <button type="button" class="ws-key ws-key-primary ws-key-full" data-action="cab-open-route" data-mod="${selMod.num}">
        Открыть маршрут модуля →
      </button>
    `;

  const rightLessonsHtml = selMod.lessons.map((l, idx) => {
    const lessonDone = selUnlocked && doneSet.has(l.id);
    const lessonM1Active = selUnlocked && !lessonDone && selIsM1InProg;
    const lessonM4Active = selUnlocked && !lessonDone && selIsM4InProg && idx === 0;
    const lessonActive = lessonM1Active || lessonM4Active;
    const activeStepVal = lessonM1Active ? m1Step : (lessonM4Active ? m4InProgStep : 0);
    const stepNum = lessonDone ? 6 : activeStepVal;
    const passedSegs = lessonDone ? 6 : (lessonActive ? Math.max(0, activeStepVal - 1) : 0);
    const lessonSubText = l.shortLabel.replace(/^Урок\s+\d+\s*·\s*/, '');
    const lessonTitleLine = `Урок ${idx + 1}. ${lessonSubText}`;

    if (!selUnlocked) {
      return `
        <button type="button" class="ws-lesson-item is-locked" data-action="cab-unlock-module" data-mod-select="${esc(selMod.selectVal)}">
          <div class="ws-lesson-row-top">
            <span class="ws-lesson-name">${lockSvg12}<span>${esc(lessonTitleLine)}</span></span>
            <span class="ws-lesson-meta">${l.mins}</span>
          </div>
          ${renderSixSegments(0, 0, false)}
        </button>
      `;
    }

    const itemCls = ['ws-lesson-item'];
    if (lessonDone) itemCls.push('is-done');
    else if (lessonActive) itemCls.push('is-active');

    return `
      <button type="button" class="${itemCls.join(' ')}" data-action="${selMod.hasInteractiveLesson ? 'cab-open-lesson' : 'cab-open-route'}" data-lesson="${esc(l.lessonKey || (idx === 1 ? 'l2' : 'l1'))}" data-mod="${selMod.num}">
        <div class="ws-lesson-row-top">
          <span class="ws-lesson-name">${lessonDone ? '<span style="color:#059669;">✓</span>' : ''}<span>${esc(lessonTitleLine)}</span></span>
          <span class="ws-lesson-meta">Шаг ${stepNum}/6 · ${l.mins}</span>
        </div>
        ${renderSixSegments(passedSegs, lessonActive ? activeStepVal : 0, lessonDone)}
      </button>
    `;
  }).join('');

  const selDeltas = selMod.deltaBranches || [];
  const rightDeltasHtml = selDeltas.map(d => {
    const dDone = selUnlocked && doneDeltas.has(d.id);
    const actionAttrs = selUnlocked
      ? `data-action="cab-open-delta" data-delta="${esc(d.id)}"`
      : `data-action="cab-open-route" data-mod="${selMod.num}"`;
    return `
      <button type="button" class="ws-delta-mini-row ${dDone ? 'is-done' : ''} ${!selUnlocked ? 'is-locked' : ''}" ${actionAttrs}>
        <span class="ws-delta-mini-left">
          ${dDone ? '<span class="ws-delta-mini-ok">✓</span>' : ''}
          <span class="ws-delta-mini-title">${esc(d.title)}</span>
        </span>
        <span class="ws-delta-mini-meta mono">${esc(d.mins)}</span>
      </button>
    `;
  }).join('');

  const rightTrapsHtml = (selMod.traps || []).map(trapText => `
    <li class="ws-trap-item">
      <span class="ws-trap-ico">${warnSvg14}</span>
      <span>${trapText}</span>
    </li>
  `).join('');

  const rightBottomCtaHtml = !selUnlocked
    ? `
      <button type="button" class="ws-key ws-key-outline ws-key-full" data-action="cab-unlock-module" data-mod-select="${esc(selMod.selectVal)}">
        ${ICONS.file}
        <span>Шпаргалка по ${selMod.task} · в модуле</span>
      </button>
    `
    : `
      <button type="button" class="ws-key ws-key-outline ws-key-full" data-action="cab-to-cs" data-cs="${selMod.csId}">
        ${ICONS.file}
        <span>Шпаргалка по ${selMod.task}</span>
      </button>
    `;

  root.innerHTML = `
    <div class="ws-shell">
      <!-- ==================== 1. LEFT SIDEBAR (252px) ==================== -->
      ${renderAppSidebarHtml('cabinet')}

      <!-- ==================== 2. CENTER WORKSPACE (BENTO GRID) ==================== -->
      <section class="ws-center${secAnimCls}" aria-label="Карта подготовки">
        <header class="ws-center-head">
          <div class="ws-breadcrumb">Обучение</div>
          <h1 class="ws-center-title">Карта подготовки: 5 сложных тем ЕГЭ</h1>
          <p class="ws-center-sub">10 уроков и 19 типов задач · доступ открыт до 31 мая 2027</p>
        </header>

        <div class="ws-bento-grid" role="list" aria-label="Пять сложных тем ЕГЭ">
          ${cabinetModules.map((mod, idx) => {
            const unlocked = isModuleUnlocked(mod.num);
            const isSelected = mod.num === selMod.num;
            const modSum = getModuleStudySummary(mod);
            const isM1InProg = unlocked && !modSum.baseDone && mod.hasInteractiveLesson && m1Started;
            const isM4InProg = unlocked && !modSum.baseDone && mod.num === '04' && isSingle && modSum.lessonsDone === 0;
            const isOtherInProg = unlocked && !modSum.baseDone && !mod.hasInteractiveLesson && modSum.lessonsDone > 0;
            const spanClass = idx < 2 ? 'span-3' : 'span-2';
            const ptsTone = getPtsToneClass(mod.pts);

            const cardClasses = [
              'ws-bento-card',
              spanClass,
              unlocked ? 'is-unlocked' : 'is-locked',
              isSelected ? 'is-selected' : ''
            ].filter(Boolean).join(' ');

            let statusHtml = '';
            if (!unlocked) {
              statusHtml = `<span class="ws-bento-status is-locked">В модуле</span>`;
            } else if (modSum.ppePassed) {
              statusHtml = `<span class="ws-bento-status is-open">✓ Зачёт ППЭ</span>`;
            } else if (modSum.baseDone) {
              statusHtml = `<span class="ws-bento-status is-progress">Типы: ${modSum.deltasDone}/${modSum.deltasTotal}</span>`;
            } else if (isM1InProg) {
              statusHtml = `<span class="ws-bento-status is-progress">Шаг ${m1Step} из 6</span>`;
            } else if (isM4InProg) {
              statusHtml = `<span class="ws-bento-status is-progress">Шаг ${m4InProgStep} из 6</span>`;
            } else if (isOtherInProg) {
              statusHtml = `<span class="ws-bento-status is-progress">Урок ${modSum.lessonsDone} из ${modSum.lessonsTotal}</span>`;
            } else {
              statusHtml = `<span class="ws-bento-status is-open">✓ Открыто</span>`;
            }

            const lessonsCountTxt = mod.lessons.length === 1 ? '1 урок' : `${mod.lessons.length} урока`;
            const deltasCountTxt = formatDeltaCountLabel((mod.deltaBranches || []).length);
            const twoLessonSegsHtml = mod.lessons.length === 2
              ? `
                <span class="ws-card-lesson-segs" title="Модуль состоит из 2 микро-уроков" aria-hidden="true">
                  ${mod.lessons.map((l, lIdx) => {
                    const lDone = unlocked && doneSet.has(l.id);
                    const lActive = isM4InProg && lIdx === 0;
                    const segCls = lDone ? 'is-done' : (lActive ? 'is-active' : (unlocked ? 'is-ready' : ''));
                    return `<span class="ws-card-lesson-seg ${segCls}"></span>`;
                  }).join('')}
                </span>
              `
              : '';

            return `
              <button type="button" class="${cardClasses}" role="listitem" aria-pressed="${isSelected ? 'true' : 'false'}" data-action="cab-select-mod" data-mod="${mod.num}">
                <div class="ws-bento-top">
                  <div class="ws-bento-title-wrap">
                    <div class="ws-bento-num">${!unlocked ? lockSvg12 : ''}<span>${mod.task}</span></div>
                    <div class="ws-bento-title">${mod.title}</div>
                  </div>
                  ${renderPointsWeightHtml(mod.pts, { locked: !unlocked, extraClass: 'ws-bento-pts' })}
                </div>

                <div class="ws-bento-svg-box">${mod.svg}</div>

                <div class="ws-bento-foot">
                  ${statusHtml}
                  <div class="ws-bento-foot-right">
                    ${twoLessonSegsHtml}
                    <span class="ws-bento-lessons-cnt">${lessonsCountTxt} · ${deltasCountTxt}</span>
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </div>

        <!-- Calm Light Exam Bar -->
        <div class="ws-exam-bar">
          <div class="ws-exam-bar-left">
            <span class="ws-exam-bar-dot" aria-hidden="true"></span>
            <div class="ws-exam-bar-text">
              <strong>Контрольный прогон ППЭ</strong> · 40 минут без подсказок для зачёта баллов ЕГЭ
            </div>
          </div>
          <button type="button" class="ws-key ws-key-outline" data-action="cab-start-exam">
            Запустить →
          </button>
        </div>
      </section>

      <!-- ==================== 3. RIGHT INSPECTOR PANEL (344px) ==================== -->
      <aside class="ws-right${secAnimCls}" aria-label="Инспектор выбранной темы">
        <div class="ws-right-top${animateInspector ? ' step-fade' : ''}">
          <div class="ws-detail-header">
            <div class="ws-detail-tag-row">
              <span class="ws-detail-num mono">${selMod.task}</span>
              ${renderPointsWeightHtml(selMod.pts, { locked: !selUnlocked, label: formatPrimaryPointsLabel(selMod.pts) })}
            </div>
            <h2 class="ws-detail-title">${selMod.title}</h2>
            <p class="ws-detail-desc">${selMod.desc}</p>
            <div>
              ${rightPrimaryCtaHtml}
            </div>
          </div>

          <div class="ws-detail-divider" role="separator"></div>

          <div class="ws-inspector-sec">
            <div class="ws-lessons-head">
              <span>Базовые уроки модуля</span>
              <span>${selMod.totalMins}</span>
            </div>
            <div class="ws-lessons-list">
              ${rightLessonsHtml}
            </div>
          </div>

          <div class="ws-inspector-sec">
            <div class="ws-lessons-head">
              <span>Ловушки ФИПИ в этом номере</span>
              <span>${selMod.traps.length} риска</span>
            </div>
            <ul class="ws-traps-list">
              ${rightTrapsHtml}
            </ul>
          </div>
        </div>

        <div class="ws-right-bottom">
          ${rightBottomCtaHtml}
        </div>
      </aside>
    </div>
  `;
}
