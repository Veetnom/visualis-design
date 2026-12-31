'use strict';

const csState = {
  activeId: null, // null = Catalog Screen 1, 'cs1'..'cs5' = Document Screen 2
  mode: 'base',   // 'base' | 'diff'
  selectedDiffByCs: {}, // cs.id -> 'grob' | deltaId
  diffLayout: 'unified', // 'unified' | 'split'
  variantByCs: {
    cs2: 'two',
    cs5: 'fileA'
  },
  collapsedTraps: new Set(),
  adaptOpen: false,
  animateAdapt: false,
  search: '',
  copiedId: null,
  copyTimer: null
};

function formatCsDeltaCountLabel(n) {
  if (n === 1) return '1 тип задач';
  if (n >= 2 && n <= 4) return `${n} типа задач`;
  return `${n} типов задач`;
}

function getCsDiffOptions(cs) {
  if (!cs) return [];
  const opts = [];
  if (cs.diff) {
    opts.push({
      key: 'grob',
      shortLabel: 'Главный «гроб»',
      badge: 'ФИПИ',
      title: cs.diff.grobTitle,
      whatChanged: cs.diff.whatChanged,
      lines: cs.diff.lines || [],
      answerTrap: cs.diff.answerTrap,
      baseLabel: 'База ФИПИ-2027',
      deltaLabel: 'Решение «гроба»',
      isDelta: false
    });
  }
  const mod = typeof getModuleByTopic === 'function' ? getModuleByTopic(cs.topic) : null;
  if (mod && Array.isArray(mod.deltaBranches)) {
    mod.deltaBranches.forEach((d, idx) => {
      opts.push({
        key: d.id,
        shortLabel: `${String(idx + 1).padStart(2, '0')} · ${d.title}`,
        badge: d.badge || `Тип ${idx + 1}`,
        title: `Тип ${idx + 1}: ${d.title}`,
        whatChanged: d.condDiff,
        lines: d.diffLines || [],
        answerTrap: d.answerTrap,
        baseLabel: d.baseLabel || 'Базовый шаблон',
        deltaLabel: d.deltaLabel || 'Для этого типа',
        isDelta: true,
        deltaId: d.id,
        modNum: mod.num,
        topic: mod.topic,
        taskCount: d.taskCount || (d.taskIds ? d.taskIds.length : 3)
      });
    });
  }
  return opts;
}

function getActiveCsDiffOption(cs) {
  const opts = getCsDiffOptions(cs);
  if (opts.length === 0) return null;
  const savedKey = csState.selectedDiffByCs[cs.id] || 'grob';
  return opts.find(o => o.key === savedKey) || opts[0];
}

function renderCsGitDiffBodyHtml(activeDiff, layout) {
  const lines = Array.isArray(activeDiff.lines) ? activeDiff.lines : [];
  if (layout === 'split') {
    const leftLines = lines.filter(l => l.type !== 'add');
    const rightLines = lines.filter(l => l.type !== 'del');
    return `
      <div class="cs-git-split">
        <div class="cs-git-split-col">
          <div class="cs-git-split-head is-left">${esc(activeDiff.baseLabel || 'Эталон')}</div>
          <div class="cs-git-lines">
            ${leftLines.map(ln => {
              const cls = ln.type === 'del' ? 'is-del' : '';
              const sign = ln.type === 'del' ? '-' : ' ';
              return `<div class="cs-git-line ${cls}"><span class="cs-git-sign">${sign}</span><span>${esc(ln.text)}</span></div>`;
            }).join('')}
          </div>
        </div>
        <div class="cs-git-split-col">
          <div class="cs-git-split-head is-right">${esc(activeDiff.deltaLabel || 'Патч')}</div>
          <div class="cs-git-lines">
            ${rightLines.map(ln => {
              const cls = ln.type === 'add' ? 'is-add' : '';
              const sign = ln.type === 'add' ? '+' : ' ';
              return `<div class="cs-git-line ${cls}"><span class="cs-git-sign">${sign}</span><span>${esc(ln.text)}</span></div>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }
  return `
    <div class="cs-git-lines">
      ${lines.map(ln => {
        const cls = ln.type === 'del' ? 'is-del' : (ln.type === 'add' ? 'is-add' : '');
        const sign = ln.type === 'del' ? '-' : (ln.type === 'add' ? '+' : ' ');
        return `<div class="cs-git-line ${cls}"><span class="cs-git-sign">${sign}</span><span>${esc(ln.text)}</span></div>`;
      }).join('')}
    </div>
  `;
}

const CS_STEP_STAGE_LABELS = {
  init: 'Старт',
  lookup: 'Поиск',
  mutate: 'Действие',
  stop: 'Итог'
};

function getActiveCheatsheet() {
  return CHEATSHEETS.find(c => c.id === csState.activeId) || CHEATSHEETS[0];
}

function getActiveCsVariant(cs) {
  if (!cs || !cs.variants || cs.variants.length === 0) return null;
  const savedKey = csState.variantByCs[cs.id];
  return cs.variants.find(v => v.key === savedKey) || cs.variants[0];
}

function getActiveCsCodeText(cs) {
  const variant = getActiveCsVariant(cs);
  if (!variant) return '';
  return csState.mode === 'diff' ? variant.grobCode : variant.baseCode;
}

function formatAdaptLinesRef(lines) {
  if (!Array.isArray(lines) || lines.length === 0) return '';
  if (lines.length === 1) return `стр. ${lines[0]}`;
  return `стр. ${lines[0]}–${lines[lines.length - 1]}`;
}

function setCsHoverLines(linesCsv, tone) {
  const root = document.getElementById('cs-ide-body');
  if (!root) return;
  const targetSet = new Set(
    String(linesCsv || '')
      .split(',')
      .map(s => Number(s.trim()))
      .filter(n => Number.isFinite(n) && n > 0)
  );
  const hoverCls = tone && ['init', 'lookup', 'mutate', 'stop'].includes(tone)
    ? `is-hover-${tone}`
    : 'is-hover-focus';

  root.querySelectorAll('.cs-code-line[data-cs-line]').forEach(row => {
    row.classList.remove('is-hover-focus', 'is-hover-init', 'is-hover-lookup', 'is-hover-mutate', 'is-hover-stop');
    const ln = Number(row.dataset.csLine);
    if (targetSet.has(ln)) {
      row.classList.add(hoverCls);
    }
  });
}

function renderCheatsheetCatalogCardsHtml() {
  const q = csState.search.trim().toLowerCase();
  const filtered = CHEATSHEETS.filter(item => {
    if (!q) return true;
    const inMain =
      item.shortNum.toLowerCase().includes(q) ||
      item.ege.toLowerCase().includes(q) ||
      item.navTitle.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q);
    const inTraps = (item.traps || []).some(
      tr => tr.tag.toLowerCase().includes(q) || tr.desc.toLowerCase().includes(q)
    );
    const inDiff =
      item.diff &&
      (item.diff.grobTitle.toLowerCase().includes(q) || item.diff.whatChanged.toLowerCase().includes(q));
    return inMain || inTraps || inDiff;
  });

  if (filtered.length === 0) {
    return `<div class="cs-catalog-empty">По запросу «${esc(csState.search)}» ничего не найдено.</div>`;
  }

  return filtered.map((item, idx) => {
    const isOpen = isCheatsheetUnlocked(item);
    const isWide = !q && idx < 2;
    const modForItem = typeof getModuleByTopic === 'function' ? getModuleByTopic(item.topic) : null;
    const deltaCount = modForItem && Array.isArray(modForItem.deltaBranches) ? modForItem.deltaBranches.length : 0;
    const matchedTrap = q && (item.traps || []).find(
      tr => tr.tag.toLowerCase().includes(q) || tr.desc.toLowerCase().includes(q)
    );

    return `
      <button type="button" class="cs-cat-card ${isWide ? 'is-wide' : ''} ${isOpen ? 'is-unlocked' : 'is-locked'}" data-action="open-cs" data-id="${item.id}">
        <div class="cs-cat-card-top">
          <div class="cs-cat-meta-row">
            <span class="cs-cat-num">${esc(item.ege)}</span>
          </div>

          <div class="cs-cat-title">${esc(item.title)}</div>
          <div class="cs-cat-desc">${esc(item.subtitle)}</div>

          <div class="cs-cat-tags">
            <span class="cs-cat-tag is-code">${esc(item.fileName)}</span>
            <span class="cs-cat-tag">${item.traps.length} ловушки ФИПИ</span>
            <span class="cs-cat-tag">${deltaCount > 0 ? formatCsDeltaCountLabel(deltaCount) : 'База и «гроб»'}</span>
          </div>

          ${matchedTrap ? `<div class="cs-cat-match">Найдена ловушка: ${esc(matchedTrap.tag)}</div>` : ''}
        </div>

        <div class="cs-cat-foot">
          ${isOpen
        ? '<span class="cs-cat-status is-open">✓ Открыто</span>'
        : '<span class="cs-cat-status is-locked">Алгоритм · код в модуле</span>'}
          <span class="cs-cat-open">${isOpen ? 'Открыть конспект →' : 'Посмотреть →'}</span>
        </div>
      </button>
    `;
  }).join('');
}

function updateCheatsheetCatalogGrid() {
  const grid = document.querySelector('#cheatsheet-root .cs-catalog-grid');
  if (grid && !csState.activeId) {
    grid.innerHTML = renderCheatsheetCatalogCardsHtml();
  } else {
    renderCheatsheets();
  }
}

function updateCheatsheetCopyButton() {
  const btn = document.querySelector('#cheatsheet-root .cs-copy-btn');
  if (!btn || !csState.activeId) return;
  const cs = getActiveCheatsheet();
  const variant = getActiveCsVariant(cs);
  const copyKey = `${cs.id}:${variant ? variant.key : 'def'}:${csState.mode}`;
  const isCopied = csState.copiedId === copyKey;
  btn.classList.toggle('is-copied', isCopied);
  btn.innerHTML = isCopied
    ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg><span>✓ Скопировано</span>'
    : '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>Копировать код</span>';
}

function renderCheatsheets(opts) {
  const root = document.getElementById('cheatsheet-root');
  if (!root) return;

  const animateSection = Boolean(opts && opts.animateSection);
  const animateContent = Boolean(opts && opts.animateContent);
  const animateMode = Boolean(opts && opts.animateMode);
  const mainAnimCls = animateSection ? ' section-enter' : (animateContent ? ' step-fade' : '');
  const shouldAnimateAdapt = csState.animateAdapt;
  csState.animateAdapt = false;

  const prevMain = root.querySelector('.cs-app-main');
  const prevScrollTop = prevMain && root.dataset.lastCsId === String(csState.activeId || '')
    ? prevMain.scrollTop
    : 0;
  root.dataset.lastCsId = String(csState.activeId || '');

  const mode = savedProgress.accessMode;

  // ==================== SCREEN 1: CATALOG (5 TOPICS GRID) ====================
  if (!csState.activeId) {
    const catalogSubtitle = mode === 'pro'
      ? 'Открыты все 5 конспектов: алгоритмы, шаблоны Python и разборы сложных типов.'
      : (mode === 'single'
        ? 'Открыты №12 и купленный модуль №26. В остальных темах доступна схема алгоритма.'
        : 'Шпаргалка по №12 открыта полностью. В остальных 4 темах — схема алгоритма.');

    root.innerHTML = `
      <div class="cs-app-shell">
        ${renderAppSidebarHtml('cheatsheet')}
        <div class="cs-app-main${mainAnimCls}">
          <section class="cs-catalog" aria-label="Каталог шпаргалок ЕГЭ-2027">
          <div class="cs-catalog-head">
            <div class="cs-catalog-head-left">
              <h1 class="cs-catalog-title">Шпаргалки и разбор усложнений</h1>
              <p class="cs-catalog-sub">${catalogSubtitle}</p>
            </div>

            <div class="cs-catalog-search">
              <span class="cs-catalog-search-ico" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </span>
              <input type="text" class="cs-catalog-search-input" placeholder="Поиск по номеру или ловушке..." value="${esc(csState.search)}" data-input="cs-search" aria-label="Поиск по номеру задания или ловушке" />
            </div>
          </div>

          <div class="cs-catalog-grid">
            ${renderCheatsheetCatalogCardsHtml()}
          </div>
        </section>
        </div>
      </div>
    `;
    return;
  }

  // ==================== SCREEN 2: SINGLE-COLUMN DOCUMENT READER ====================
  const cs = getActiveCheatsheet();
  const variant = getActiveCsVariant(cs);
  const unlocked = isCheatsheetUnlocked(cs);
  const isDiffMode = csState.mode === 'diff';
  const activeCode = getActiveCsCodeText(cs);
  const codeLines = activeCode.split('\n');
  const patchLineSet = new Set(isDiffMode && variant && Array.isArray(variant.patchLines) ? variant.patchLines : []);
  const adaptItems = variant ? (isDiffMode ? variant.adaptGrob : variant.adaptBase) : [];
  const stepLinesArr = variant ? (isDiffMode ? variant.stepLinesGrob : variant.stepLinesBase) : [];
  const isCopied = csState.copiedId === `${cs.id}:${variant ? variant.key : 'def'}:${csState.mode}`;

  // 1. Horizontal 5-topic tabs in topbar
  const topicTabsHtml = CHEATSHEETS.map(item => {
    const isActive = item.id === cs.id;
    const isDemo = item.id === 'cs1' && mode !== 'pro';
    return `
      <button type="button" class="cs-topic-tab ${isActive ? 'active' : ''}" role="tab" aria-selected="${isActive ? 'true' : 'false'}" data-action="cs-select-topic" data-id="${item.id}">
        ${isDemo ? '<span class="cs-topic-tab-dot" aria-hidden="true"></span>' : ''}
        <span>${esc(item.shortNum)}</span>
      </button>
    `;
  }).join('');

  // 2. Visually Connected 4-Step Algorithm Pipeline with Semantic Colors & Hover-to-Code
  const flowPipelineHtml = (cs.flowSteps || []).map((st, idx) => {
    const tone = st.tone || ['init', 'lookup', 'mutate', 'stop'][idx] || 'lookup';
    const linkedLines = (stepLinesArr && stepLinesArr[idx]) ? stepLinesArr[idx] : [];
    const stageWord = CS_STEP_STAGE_LABELS[tone] || '';
    const cardHtml = `
      <button type="button" class="cs-flow-card tone-${tone}" data-cs-hover-lines="${linkedLines.join(',')}" data-cs-hover-tone="${tone}">
        <div class="cs-flow-card-top">
          <span class="cs-flow-num tone-${tone}">${esc(st.num)}</span>
          <span class="cs-flow-stage-hint">${esc(stageWord)}</span>
        </div>
        <div class="cs-flow-title">${esc(st.title)}</div>
        <div class="cs-flow-vars">
          ${(st.vars || []).map(v => `<span class="cs-var-tag">${esc(v)}</span>`).join('')}
        </div>
        <div class="cs-flow-desc">${esc(st.desc)}</div>
      </button>
    `;
    const connectorHtml = idx < cs.flowSteps.length - 1
      ? `
        <div class="cs-flow-vconnector" aria-hidden="true">
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2.5 4L6 8.5L9.5 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
      `
      : '';
    return cardHtml + connectorHtml;
  }).join('');

  // 3. Light-surface Mode & Subtype controls (above the clean IDE block)
  const variantSwitchHtml = cs.variants.length > 1
    ? `
      <div class="cs-seg-group" role="tablist" aria-label="Подтип задания">
        ${cs.variants.map(v => `
          <button type="button" class="cs-seg-btn ${variant && v.key === variant.key ? 'active' : ''}" role="tab" aria-selected="${variant && v.key === variant.key ? 'true' : 'false'}" data-action="cs-set-variant" data-variant="${esc(v.key)}">
            ${esc(v.label)}
          </button>
        `).join('')}
      </div>
    `
    : '';

  const adaptMarkSet = new Set();
  const adaptLineSet = new Set();
  const adaptAfterLine = {};
  adaptItems.forEach(item => {
    if (Array.isArray(item.lines) && item.lines.length > 0) {
      item.lines.forEach(ln => adaptMarkSet.add(ln));
      if (csState.adaptOpen) {
        item.lines.forEach(ln => adaptLineSet.add(ln));
        const endLine = item.lines[item.lines.length - 1];
        if (!adaptAfterLine[endLine]) adaptAfterLine[endLine] = [];
        adaptAfterLine[endLine].push(item);
      }
    }
  });

  const ideLinesHtml = codeLines.map((lineText, idx) => {
    const lineNum = idx + 1;
    const isPatch = patchLineSet.has(lineNum);
    const isAdaptMark = adaptMarkSet.has(lineNum);
    const isAdapt = adaptLineSet.has(lineNum);
    const rendered = lineText.length > 0 ? highlightPythonCode(lineText) : '&nbsp;';
    const lineHtml = `
      <div class="cs-code-line ${isAdaptMark ? 'is-adapt-mark' : ''} ${isPatch ? 'is-patch' : ''} ${isAdapt ? 'is-adapt-target' : ''}" data-cs-line="${lineNum}">
        <span class="cs-code-ln">${isPatch ? `+${lineNum}` : lineNum}</span>
        <span class="cs-code-src">${rendered}</span>
      </div>
    `;
    const notes = adaptAfterLine[lineNum];
    const notesHtml = notes
      ? notes.map(item => `
          <div class="cs-inline-note${shouldAnimateAdapt ? ' fade-in' : ''}">
            <span class="cs-inline-note-arrow" aria-hidden="true">↳</span>
            <span><strong>${esc(item.label)}:</strong> ${esc(item.hint)}</span>
          </div>
        `).join('')
      : '';
    return lineHtml + notesHtml;
  }).join('');

  // 4. Lower section: Traps (Base) or Diff Breakdown (Grob)
  let lowerSectionHtml = '';
  if (!isDiffMode) {
    lowerSectionHtml = `
      <section aria-label="Частые ошибки на экзамене"${animateMode ? ' class="step-fade"' : ''}>
        <div class="cs-sec-head">
          <div class="cs-sec-head-text">
            <h2 class="cs-sec-title">Частые ошибки на экзамене</h2>
            <p class="cs-sec-sub">${cs.traps.length} краевых случая ФИПИ, на которых чаще всего теряют балл</p>
          </div>
        </div>
        <div class="cs-traps-stack">
          ${(cs.traps || []).map(tr => `
            <article class="cs-trap-card">
              <div class="cs-trap-top">
                <div class="cs-trap-title">${esc(tr.tag)}</div>
                <div class="cs-trap-desc">${esc(tr.desc)}</div>
              </div>
              <div class="cs-compare-grid">
                <div class="cs-compare-col">
                  <span class="cs-compare-head is-bad">✕ Частая ошибка</span>
                  <pre class="cs-compare-code is-bad">${esc(tr.bad)}</pre>
                </div>
                <div class="cs-compare-col">
                  <span class="cs-compare-head is-good">✓ Как правильно</span>
                  <pre class="cs-compare-code is-good">${esc(tr.good)}</pre>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </section>
    `;
  } else {
    const diffOpts = getCsDiffOptions(cs);
    const activeDiff = getActiveCsDiffOption(cs);
    const layout = csState.diffLayout === 'split' ? 'split' : 'unified';
    const deltaOnlyCount = diffOpts.filter(o => o.isDelta).length;

    const deltaSwitcherHtml = diffOpts.length > 1
      ? `
        <div class="cs-delta-switcher" role="tablist" aria-label="Выбор дельта-вариации модуля">
          ${diffOpts.map(opt => `
            <button type="button" class="cs-delta-tab ${activeDiff && opt.key === activeDiff.key ? 'active' : ''}" role="tab" aria-selected="${activeDiff && opt.key === activeDiff.key ? 'true' : 'false'}" data-action="cs-select-diff" data-diff="${esc(opt.key)}">
              <span>${esc(opt.shortLabel)}</span>
            </button>
          `).join('')}
        </div>
      `
      : '';

    const diffInnerHtml = activeDiff ? `
      <div class="cs-diff-box">
        <div class="cs-diff-box-head">
          <div class="cs-diff-box-title">${esc(activeDiff.title)}</div>
          <span class="cs-diff-badge">${esc(activeDiff.badge)}</span>
        </div>
        <div class="cs-diff-box-text">${esc(activeDiff.whatChanged)}</div>
        ${activeDiff.isDelta && unlocked ? `
          <div class="cs-diff-box-links">
            <button type="button" class="cs-diff-link-btn" data-action="cab-open-delta" data-mod="${esc(activeDiff.modNum)}" data-delta="${esc(activeDiff.deltaId)}">
              Открыть разбор типа →
            </button>
            <button type="button" class="cs-diff-link-btn is-primary" data-action="delta-to-practice" data-delta="${esc(activeDiff.deltaId)}" data-topic="${esc(activeDiff.topic)}">
              Решить ${activeDiff.taskCount} задачи этого типа →
            </button>
          </div>
        ` : ''}
      </div>

      <div class="cs-git-card">
        <div class="cs-git-head">
          <span class="cs-git-head-file">${esc(cs.fileName)}${activeDiff.isDelta ? ` · ${esc(activeDiff.baseLabel)} → ${esc(activeDiff.deltaLabel)}` : ''}</span>
          <span class="cs-git-legend">
            <span class="is-del">− было</span>
            <span class="is-add">+ стало</span>
          </span>
        </div>
        ${renderCsGitDiffBodyHtml(activeDiff, layout)}
      </div>

      <div class="cs-answer-trap-box">
        <div class="cs-answer-trap-head">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <span>На что смотреть в ответе</span>
        </div>
        <div class="cs-answer-trap-text">${esc(activeDiff.answerTrap)}</div>
      </div>
    ` : '';

    lowerSectionHtml = `
      <section aria-label="Разбор сложных типов и усложнений"${animateMode ? ' class="step-fade"' : ''}>
        <div class="cs-sec-head">
          <div class="cs-sec-head-text">
            <h2 class="cs-sec-title">Разбор сложных типов: «гроб» и ${deltaOnlyCount > 0 ? formatCsDeltaCountLabel(deltaOnlyCount) : 'вариации'}</h2>
            <p class="cs-sec-sub">Выбери тип задачи, чтобы увидеть, какие строки меняются в базовом шаблоне</p>
          </div>

          <div class="cs-seg-group cs-diff-layout-seg" role="tablist" aria-label="Вид сравнения кода">
            <button type="button" class="cs-seg-btn ${layout === 'unified' ? 'active' : ''}" role="tab" aria-selected="${layout === 'unified' ? 'true' : 'false'}" data-action="cs-set-diff-layout" data-layout="unified">Сплошной</button>
            <button type="button" class="cs-seg-btn ${layout === 'split' ? 'active' : ''}" role="tab" aria-selected="${layout === 'split' ? 'true' : 'false'}" data-action="cs-set-diff-layout" data-layout="split">Рядом</button>
          </div>
        </div>
        ${deltaSwitcherHtml}
        ${unlocked
        ? `<div class="cs-diff-stage">${diffInnerHtml}</div>`
        : `
            <div class="cs-diff-stage" style="min-height: 320px;">
              <div class="cs-blurred-content" aria-hidden="true" style="display:flex; flex-direction:column; gap:14px;">
                ${diffInnerHtml}
              </div>
              <div class="cs-center-lock-overlay">
                <div class="cs-center-lock-card">
                  <span class="cs-center-lock-ico" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  </span>
                  <div class="cs-center-lock-text">Полный разбор сложных типов доступен в модуле или в тарифе Pro</div>
                  <button type="button" class="pr-lock-cta" data-action="cab-unlock-module" data-mod-select="${esc(cs.modSelect)}">
                    Открыть доступ к модулю · 1 790 ₽
                  </button>
                </div>
              </div>
            </div>
          `}
      </section>
    `;
  }

  root.innerHTML = `
    <div class="cs-app-shell">
      ${renderAppSidebarHtml('cheatsheet')}
      <div class="cs-app-main${mainAnimCls}">
      <!-- ==================== 1. STICKY SUB-BAR (52px) ==================== -->
      <header class="cs-topbar">
        <div class="cs-topbar-inner">
          <div class="cs-topbar-left">
            <button type="button" class="pr-back-btn" data-action="close-cs">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              <span>Все шпаргалки</span>
            </button>
          </div>

          <nav class="cs-topic-tabs" role="tablist" aria-label="Пять тем ЕГЭ-2027">
            ${topicTabsHtml}
          </nav>

          <div class="cs-topbar-right">
            <button type="button" class="cs-top-pdf-btn" data-action="cs-download-pdf">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span>Скачать PDF</span>
            </button>
          </div>
        </div>
      </header>

      <!-- ==================== 2. SINGLE-COLUMN DOCUMENT SHEET ==================== -->
      <article class="cs-doc">
        <!-- A. Header -->
        <header class="cs-doc-head">
          <div class="cs-doc-head-left">
            <div class="cs-doc-meta">
              <span class="cs-doc-ege">${esc(cs.ege)}</span>
            </div>
            <h1 class="cs-doc-title">${esc(cs.title)}</h1>
            <p class="cs-doc-sub">${esc(cs.subtitle)}</p>
          </div>

          <button type="button" class="cs-practice-cta" data-action="cs-to-practice" data-filter="${esc(cs.practiceFilter)}" data-task="${esc(cs.practiceTaskId)}">
            <span>Отработать в Нарешивалке →</span>
          </button>
        </header>

        <!-- B + C. Side-by-Side Connected Algorithm (Left) & Sticky Reference Python Code (Right) -->
        <section aria-label="Алгоритм и эталонный код на Python">
          <div class="cs-sec-head">
            <div class="cs-sec-head-text">
              <h2 class="cs-sec-title">Алгоритм и эталонный код на Python</h2>
              <p class="cs-sec-sub">${isDiffMode ? 'Наведи на шаг слева — в коде справа подсветятся соответствующие строки (патч отмечен +)' : 'Наведи на любой шаг слева, чтобы сразу увидеть нужные строки кода справа'}</p>
            </div>

            <div class="cs-sec-controls">
              ${variantSwitchHtml}
              <div class="cs-seg-group" role="tablist" aria-label="Версия шаблона">
                <button type="button" class="cs-seg-btn ${!isDiffMode ? 'active' : ''}" role="tab" aria-selected="${!isDiffMode ? 'true' : 'false'}" data-action="cs-set-mode" data-mode="base">
                  База ФИПИ-2027
                </button>
                <button type="button" class="cs-seg-btn ${isDiffMode ? 'active is-grob' : ''}" role="tab" aria-selected="${isDiffMode ? 'true' : 'false'}" data-action="cs-set-mode" data-mode="diff">
                  Разбор «гроба»
                </button>
              </div>
            </div>
          </div>

          <div class="cs-algo-code-split">
            <div class="cs-flow-rail">${flowPipelineHtml}</div>

            <div class="cs-ide-sticky">
              <div class="cs-ide-card">
                <div class="cs-ide-topbar">
                  <div class="cs-ide-file">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                    <span>${esc(cs.fileName)}</span>
                  </div>

                  ${unlocked ? `
                    <div class="cs-ide-topbar-actions">
                      <button type="button" class="cs-adapt-toggle-btn ${csState.adaptOpen ? 'is-active' : ''}" data-action="cs-toggle-adapt" aria-pressed="${csState.adaptOpen ? 'true' : 'false'}">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                        <span>Что менять (${adaptItems.length})</span>
                      </button>
                      <button type="button" class="cs-copy-btn ${isCopied ? 'is-copied' : ''}" data-action="copy-cs-tpl" data-id="${cs.id}">
                        ${isCopied
        ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg><span>✓ Скопировано</span>'
        : '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>Копировать код</span>'}
                      </button>
                    </div>
                  ` : ''}
                </div>

                <div class="${unlocked ? '' : 'cs-blurred-content'}" ${unlocked ? '' : 'aria-hidden="true"'}>
                  <div id="cs-ide-body" class="cs-ide-body">${ideLinesHtml}</div>
                </div>

                ${!unlocked ? `
                  <div class="cs-ide-lock-overlay">
                    <div class="pr-lock-card">
                      <span class="pr-lock-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                      </span>
                      <div class="pr-lock-text">Полный разбор прототипов доступен в модуле или тарифе Pro</div>
                      <button type="button" class="pr-lock-cta" data-action="cab-unlock-module" data-mod-select="${esc(cs.modSelect)}">
                        Открыть доступ к модулю · 1 790 ₽
                      </button>
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        </section>

        <!-- D. Traps (Base) or Diff Breakdown (Grob) -->
        ${lowerSectionHtml}

        <!-- Quiet bottom CTA -->
        <footer class="cs-doc-foot">
          <span class="cs-doc-foot-text">Закрепи ${esc(cs.ege)} на прототипах из банка ФИПИ</span>
          <div class="cs-doc-foot-actions">
            <button type="button" class="cs-top-pdf-btn" data-action="cs-download-pdf">Скачать в PDF</button>
            <button type="button" class="cs-practice-cta" data-action="cs-to-practice" data-filter="${esc(cs.practiceFilter)}" data-task="${esc(cs.practiceTaskId)}">
              <span>Открыть в Нарешивалке →</span>
            </button>
          </div>
        </footer>
      </article>
      </div>
    </div>
  `;

  if (prevScrollTop > 0) {
    const nextMain = root.querySelector('.cs-app-main');
    if (nextMain) nextMain.scrollTop = prevScrollTop;
  }
}
