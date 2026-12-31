'use strict';

const pyMemoState = {
  open: false,
  topicKey: 't12',
  tab: 'task', // 'task' | 'all'
  search: '',
  copiedId: null,
  copyTimer: null
};

function highlightPythonLight(code) {
  return highlightPythonCode(code)
    .replace(/class="py-kw"/g, 'class="pm-kw"')
    .replace(/class="py-fn"/g, 'class="pm-fn"')
    .replace(/class="py-str"/g, 'class="pm-str"')
    .replace(/class="py-num"/g, 'class="pm-num"')
    .replace(/class="py-cmt"/g, 'class="pm-cmt"')
    .replace(/class="py-dec"/g, 'class="pm-dec"');
}

function renderPyMemoCard(item) {
  const isCopied = pyMemoState.copiedId === item.id;
  return `
    <article class="py-memo-card">
      <div class="py-memo-card-top">
        <span class="py-memo-name">${esc(item.name)}</span>
        <button type="button" class="py-memo-copy-btn ${isCopied ? 'copied' : ''}" data-action="copy-py-memo" data-mid="${item.id}">
          ${isCopied ? '✓ Скопировано' : 'Скопировать'}
        </button>
      </div>
      <div class="py-memo-desc">${esc(item.desc)}</div>
      <pre class="py-memo-code">${highlightPythonLight(item.code)}</pre>
    </article>
  `;
}

function renderPyMemoBody() {
  const bodyEl = document.getElementById('py-memo-list-body');
  if (!bodyEl) return;

  const q = pyMemoState.search.trim().toLowerCase();
  const matchesQuery = (item) => !q
    || item.name.toLowerCase().includes(q)
    || item.desc.toLowerCase().includes(q)
    || item.code.toLowerCase().includes(q)
    || item.category.toLowerCase().includes(q);

  if (pyMemoState.tab === 'task') {
    const topicLabel = pyMemoTopicLabels[pyMemoState.topicKey] || '№12';
    const filtered = pyMemoItems.filter(it => it.topics.includes(pyMemoState.topicKey) && matchesQuery(it));
    if (filtered.length === 0) {
      bodyEl.innerHTML = `
        <div style="padding: 20px 14px; text-align: center; background: var(--bg-recess); border: 1px solid var(--line); border-radius: 11px; display: flex; flex-direction: column; align-items: center; gap: 10px;">
          <div style="font-size: 13px; color: var(--ink-secondary);">В подборке для Задания ${esc(topicLabel)} по запросу «${esc(pyMemoState.search)}» ничего не найдено.</div>
          <button type="button" class="btn btn-outline btn-sm" data-action="py-memo-tab" data-mtab="all">Искать во всём справочнике →</button>
        </div>
      `;
      return;
    }
    bodyEl.innerHTML = `
      <div class="py-memo-cat-block">
        <div class="py-memo-cat-head">
          <span>Методы для Задания ${esc(topicLabel)}</span>
          <span>${filtered.length} шт.</span>
        </div>
        ${filtered.map(renderPyMemoCard).join('')}
      </div>
    `;
    return;
  }

  // Full reference grouped by 5 categories
  const blocks = pyMemoCategories.map(cat => {
    const catItems = pyMemoItems.filter(it => it.category === cat && matchesQuery(it));
    if (catItems.length === 0) return '';
    return `
      <div class="py-memo-cat-block">
        <div class="py-memo-cat-head">
          <span>${esc(cat)}</span>
          <span>${catItems.length}</span>
        </div>
        ${catItems.map(renderPyMemoCard).join('')}
      </div>
    `;
  }).filter(Boolean);

  if (blocks.length === 0) {
    bodyEl.innerHTML = `
      <div style="padding: 22px 14px; text-align: center; background: var(--bg-recess); border: 1px solid var(--line); border-radius: 11px; font-size: 13px; color: var(--ink-muted);">
        По запросу «${esc(pyMemoState.search)}» методы не найдены.
      </div>
    `;
    return;
  }

  bodyEl.innerHTML = blocks.join('');
}

function renderPyMemoDrawer() {
  const panel = document.getElementById('py-memo-panel');
  if (!panel) return;
  const topicLabel = pyMemoTopicLabels[pyMemoState.topicKey] || '№12';

  panel.innerHTML = `
    <div class="py-memo-head">
      <div>
        <div class="py-memo-title">Памятка Python 3.12</div>
        <div class="py-memo-sub">Синтаксис и приёмы для задач ЕГЭ-2027</div>
      </div>
      <button type="button" class="drawer-close-btn" data-action="close-py-memo" aria-label="Закрыть памятку Python">
        <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>

    <div class="py-memo-controls">
      <div class="py-memo-search-wrap">
        <span class="py-memo-search-ico" aria-hidden="true">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </span>
        <input id="py-memo-search-input" type="search" class="py-memo-search" placeholder="Поиск метода (strip, hypot, lru_cache...)" value="${esc(pyMemoState.search)}" autocomplete="off" data-input="py-memo-search" />
      </div>

      <div class="py-memo-tabs" role="tablist" aria-label="Фильтр памятки Python">
        <button type="button" class="py-memo-tab-btn ${pyMemoState.tab === 'task' ? 'active' : ''}" role="tab" aria-selected="${pyMemoState.tab === 'task' ? 'true' : 'false'}" data-action="py-memo-tab" data-mtab="task">
          Для Задания ${esc(topicLabel)}
        </button>
        <button type="button" class="py-memo-tab-btn ${pyMemoState.tab === 'all' ? 'active' : ''}" role="tab" aria-selected="${pyMemoState.tab === 'all' ? 'true' : 'false'}" data-action="py-memo-tab" data-mtab="all">
          Весь справочник
        </button>
      </div>
    </div>

    <div id="py-memo-list-body" class="py-memo-body"></div>
  `;

  renderPyMemoBody();
}

function openPyMemoDrawer(forcedTopicKey) {
  if (examActive && currentActiveTab === 'practice') return;
  const drawer = document.getElementById('py-memo-drawer');
  if (!drawer) return;

  let resolvedTopic = forcedTopicKey;
  if (!resolvedTopic) {
    if (currentActiveTab === 'lesson') {
      resolvedTopic = 't12';
    } else {
      const curTask = practiceTasks.find(t => t.id === activeTaskId);
      resolvedTopic = curTask ? curTask.topic : (activeTopicKey || 't12');
    }
  }

  pyMemoState.open = true;
  pyMemoState.topicKey = pyMemoTopicLabels[resolvedTopic] ? resolvedTopic : 't12';
  pyMemoState.tab = 'task';
  pyMemoState.search = '';
  renderPyMemoDrawer();
  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');
}

function closePyMemoDrawer() {
  const drawer = document.getElementById('py-memo-drawer');
  if (!drawer) return;
  pyMemoState.open = false;
  drawer.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
}

