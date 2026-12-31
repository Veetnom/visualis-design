'use strict';

const diffState = {
  tab: 'ref', // 'ref' | 'my-vs-ref' | 'cases'
  caseKey: 't12',
  freeMyDiffTaskId: null
};

function computeLineDiff(userText, refText) {
  const a = String(userText || '').replace(/\r\n/g, '\n').split('\n');
  const b = String(refText || '').replace(/\r\n/g, '\n').split('\n');
  const m = a.length;
  const n = b.length;

  // Build LCS DP table
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j]
        ? dp[i + 1][j + 1] + 1
        : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const out = [];
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      out.push({ type: 'ctx', ln: j + 1, text: b[j] });
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: 'del', ln: i + 1, text: a[i] });
      i++;
    } else {
      out.push({ type: 'add', ln: j + 1, text: b[j] });
      j++;
    }
  }
  while (i < m) {
    out.push({ type: 'del', ln: i + 1, text: a[i] });
    i++;
  }
  while (j < n) {
    out.push({ type: 'add', ln: j + 1, text: b[j] });
    j++;
  }
  return out;
}

function buildSampleBugForTask(task) {
  if (task.topic === 't12') {
    return task.starterCode.replace("tape[pos] = '9'", "# Забыли записать символ при остановке S\n# tape[pos] = '9'")
      .replace("res = '1' +", "res = '' +")
      .replace("tape = '1' + s", "tape = s")
      .replace("bits[i] = '0'", "bits[i - 1] = '0'");
  }
  if (task.topic === 't19') {
    return task.starterCode.replace('any(h) if m % 2 != 0 else all(h)', 'all(h)  # Ошибка: all вместо any')
      .replace('17 + s * 4 >= 133 or 17 * 4 + s >= 133', '17 + s * 2 >= 133  # Забыли второй ход Вани')
      .replace('not f(s, 1) and ', '')
      .replace('not f(s, 2) and ', '');
  }
  if (task.topic === 't24') {
    return task.starterCode.replace("or cur.endswith(('-0', '*0'))", "# Ловушка: не проверяем -0 и *0")
      .replace('.strip()', '# Забыли .strip()')
      .replace('r - l + 1', 'r - l  # Потеряли +1');
  }
  if (task.topic === 't26') {
    return task.starterCode.replace('59 * 60 + 59', '59 * 60 + 58  # Строгое < 11:59:59')
      .replace('key=lambda x: x[1]', 'key=lambda x: x[0]  # По старту вместо конца')
      .replace('reverse=True', 'reverse=False');
  }
  return task.starterCode.replace("replace(',', '.').", "")
    .replace('int(px * 10000), int(py * 10000)', 'round(px * 10000), round(py * 10000)  # round вместо int');
}

function renderDiffRowsHtml(lines) {
  let ln = 0;
  return lines.map(row => {
    if (row.type !== 'del') ln += 1;
    const displayLn = row.ln !== undefined ? row.ln : (row.type === 'del' ? '−' : ln);
    const sign = row.type === 'del' ? '−' : (row.type === 'add' ? '+' : '');
    const cls = row.type === 'del' ? 'is-del' : (row.type === 'add' ? 'is-add' : '');
    return `
      <div class="diff-row ${cls}">
        <span class="diff-ln">${displayLn}</span>
        <span class="diff-sign">${sign}</span>
        <span class="diff-code">${highlightPythonCode(row.text)}</span>
      </div>
    `;
  }).join('');
}

function renderDiffPaywallHtml(title, reason, previewLines) {
  return `
    <div class="practice-paywall-curtain">
      <div class="practice-paywall-preview-wrap" style="padding: 0; background: #0B1223;">
        <div class="diff-lines practice-paywall-blurred" aria-hidden="true">
          ${renderDiffRowsHtml(previewLines.slice(0, 5))}
        </div>
        <div class="practice-paywall-badge-overlay" style="background: rgba(11, 18, 35, 0.48);">
          <span class="practice-paywall-pill">
            ${ICONS.lock}
            <span>${esc(title)}</span>
          </span>
        </div>
      </div>
      <div class="practice-paywall-body">
        <div style="font-size: 13.5px; color: var(--ink-secondary); line-height: 1.5;">
          ${esc(reason)}
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
          <button type="button" class="btn btn-accent btn-sm" data-action="open-modal" data-modal-tab="buy">
            Открыть полный доступ Pro
          </button>
          <button type="button" class="btn btn-outline btn-sm" data-action="diff-select-case" data-case="t12">
            Открыть бесплатный кейс №12
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderDiffLabPanelHtml(task, st, isProMode) {
  const isMod1 = task.topic === 't12';
  const curTab = diffState.tab;

  // Determine Free-mode lock for «Мой код vs Эталон»
  let myDiffLocked = false;
  if (!isProMode && curTab === 'my-vs-ref') {
    if (!diffState.freeMyDiffTaskId) {
      diffState.freeMyDiffTaskId = task.id;
    }
    if (diffState.freeMyDiffTaskId !== task.id) {
      myDiffLocked = true;
    }
  }

  const refLocked = !isProMode && !isMod1;
  const activeCase = diffLabCases.find(c => c.key === diffState.caseKey) || diffLabCases[0];
  const caseLocked = !isProMode && !activeCase.freeOpen;

  let bodyHtml = '';
  if (curTab === 'ref') {
    if (refLocked) {
      bodyHtml = renderDiffPaywallHtml(
        `Эталонный код · ${topicModuleLabels[task.topic] || task.filter}`,
        `В бесплатном доступе открыт код и разбор по Заданию №12. Решения по №19–21, №24, №26 и №27 входят в тариф Pro.`,
        diffLabCases.find(c => c.key === task.topic)?.lines || diffLabCases[0].lines
      );
    } else {
      const refCode = getReferenceCodeForTask(task);
      bodyHtml = `
        <div class="stack-sm">
          <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;">
            <span style="font-size: 12.5px; font-weight: 700; color: var(--ink-secondary);">Эталонное решение Python 3.12 · Задача #${task.num}</span>
            <div style="display: inline-flex; align-items: center; gap: 6px;">
              <button type="button" class="btn btn-outline btn-sm" style="min-height: 30px; padding: 4px 10px; font-size: 12px;" data-action="practice-apply-ref">Вставить в редактор</button>
              <button type="button" class="btn btn-outline btn-sm" style="min-height: 30px; padding: 4px 10px; font-size: 12px;" data-action="practice-copy-ref">Скопировать</button>
            </div>
          </div>
          <pre class="practice-ref-pre">${highlightPythonCode(refCode)}</pre>
        </div>
      `;
    }
  } else if (curTab === 'my-vs-ref') {
    if (myDiffLocked) {
      bodyHtml = renderDiffPaywallHtml(
        'Лимит Free: 1 разбор «Мой код vs Эталон»',
        'Ты уже проверил первый разбор «Мой код vs Эталон» в бесплатном режиме. Безлимитное сравнение своего кода по всем 60 задачам открыто в тарифе Pro.',
        diffLabCases.find(c => c.key === task.topic)?.lines || diffLabCases[0].lines
      );
    } else {
      bodyHtml = `<div id="diff-my-code-live">${renderMyCodeVsRefInner(task, st)}</div>`;
    }
  } else {
    // Mode 3: База ФИПИ vs Гроб
    const casePillsHtml = `
      <div class="diff-case-strip" role="tablist" aria-label="Кейсы Diff-лаборатории">
        ${diffLabCases.map(c => {
          const lockedPill = !isProMode && !c.freeOpen;
          return `
            <button type="button" class="diff-case-pill ${c.key === activeCase.key ? 'active' : ''}" role="tab" aria-selected="${c.key === activeCase.key ? 'true' : 'false'}" data-action="diff-select-case" data-case="${c.key}">
              ${lockedPill ? ICONS.lock : ''}
              <span>${esc(c.chip)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    if (caseLocked) {
      bodyHtml = `
        <div class="stack-sm">
          ${casePillsHtml}
          <div class="diff-case-subtitle">
            <span>${esc(activeCase.ege)}: ${esc(activeCase.title)}</span>
          </div>
          ${renderDiffPaywallHtml(
            `Кейс «${activeCase.title}» · Тариф Pro`,
            `В Free-режиме полностью открыт кейс по Заданию №12. Сложные кейсы по №19–21, №24, №26 и №27 с проверкой на боевых файлах открываются в тарифе Pro.`,
            activeCase.lines
          )}
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="stack-sm">
          ${casePillsHtml}
          <div class="diff-case-subtitle">
            <span>${esc(activeCase.ege)}: ${esc(activeCase.title)}</span>
            <span class="mono" style="font-size: 11.5px; color: var(--ink-muted);">${esc(activeCase.file)}</span>
          </div>

          <div class="diff-viewer">
            <div class="diff-viewer-bar">
              <span>Сравнение кода: ошибка и верное решение</span>
              <span class="diff-legend">
                <span class="diff-legend-del">− ошибка / долго</span>
                <span class="diff-legend-add">+ верно</span>
              </span>
            </div>
            <div class="diff-lines">
              ${renderDiffRowsHtml(activeCase.lines)}
            </div>
          </div>

          <div class="diff-edge-box">
            <div class="diff-edge-head">
              <span class="diff-edge-label">Проверка на сложном тесте</span>
              <span class="mono" style="font-size: 11px; color: var(--accent); font-weight: 700;">${esc(activeCase.ege)}</span>
            </div>
            <div class="diff-edge-input">${esc(activeCase.edgeInput)}</div>
            <div class="diff-edge-compare">
              <div class="diff-verdict bad">
                <div class="diff-verdict-top">
                  <span>− С ошибкой</span>
                  <span class="diff-verdict-time">${esc(activeCase.badTime)}</span>
                </div>
                <div class="diff-verdict-val">${esc(activeCase.badOut)}</div>
                <div style="font-size: 11.5px; color: #9F1239; font-weight: 600;">${esc(activeCase.badMeta)}</div>
              </div>
              <div class="diff-verdict good">
                <div class="diff-verdict-top">
                  <span>+ Эталонное решение</span>
                  <span class="diff-verdict-time">${esc(activeCase.goodTime)}</span>
                </div>
                <div class="diff-verdict-val">${esc(activeCase.goodOut)}</div>
                <div style="font-size: 11.5px; color: #065F46; font-weight: 600;">${esc(activeCase.goodMeta)}</div>
              </div>
            </div>
            <div class="diff-edge-reason">${esc(activeCase.reason)}</div>
          </div>
        </div>
      `;
    }
  }

  return `
    <div id="practice-diff-panel" class="diff-lab-panel">
      <div class="diff-lab-head">
        <span class="diff-lab-title">
          ${ICONS.diff}
          <span>Сравнение кода</span>
        </span>
        <button type="button" style="font-size: 12px; color: var(--ink-muted);" data-action="practice-close-help">Скрыть</button>
      </div>

      <div class="diff-mode-tabs" role="tablist" aria-label="Режимы сравнения кода">
        <button type="button" class="diff-mode-btn ${curTab === 'ref' ? 'active' : ''}" role="tab" aria-selected="${curTab === 'ref' ? 'true' : 'false'}" data-action="diff-mode" data-dmode="ref">
          ${(!isProMode && !isMod1) ? ICONS.lock : ''}
          <span>Эталонный код</span>
        </button>
        <button type="button" class="diff-mode-btn ${curTab === 'my-vs-ref' ? 'active' : ''}" role="tab" aria-selected="${curTab === 'my-vs-ref' ? 'true' : 'false'}" data-action="diff-mode" data-dmode="my-vs-ref">
          ${(!isProMode && diffState.freeMyDiffTaskId && diffState.freeMyDiffTaskId !== task.id) ? ICONS.lock : ''}
          <span>Мой код vs Эталон</span>
        </button>
        <button type="button" class="diff-mode-btn ${curTab === 'cases' ? 'active' : ''}" role="tab" aria-selected="${curTab === 'cases' ? 'true' : 'false'}" data-action="diff-mode" data-dmode="cases">
          <span>База ФИПИ vs Гроб</span>
        </button>
      </div>

      ${bodyHtml}
    </div>
  `;
}

function renderMyCodeVsRefInner(task, st) {
  const userCode = st.code || '';
  const refCode = task.starterCode || '';
  const diffRows = computeLineDiff(userCode, refCode);
  const delCount = diffRows.filter(r => r.type === 'del').length;
  const addCount = diffRows.filter(r => r.type === 'add').length;
  const isIdentical = delCount === 0 && addCount === 0;

  const userRun = executePythonPreview(userCode, task);
  const userMatchesAnswer = userRun.ok && userRun.out.trim() === task.correctAnswer.trim();

  return `
    <div class="stack-sm">
      ${isIdentical ? `
        <div class="diff-match-banner">
          <span><strong>Строка в строку с эталоном.</strong> Отредактируй код справа или смоделируй баг, чтобы увидеть живой diff.</span>
          <button type="button" class="btn btn-outline btn-sm" style="min-height: 30px; padding: 4px 10px; font-size: 12px;" data-action="diff-inject-bug">Смоделировать ошибку</button>
        </div>
      ` : `
        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 12.5px; color: var(--ink-secondary);">
          <span>Найдено отличий от эталона: <strong style="color: var(--err);">−${delCount}</strong> / <strong style="color: var(--ok);">+${addCount}</strong></span>
          <button type="button" class="btn btn-outline btn-sm" style="min-height: 28px; padding: 3px 10px; font-size: 12px;" data-action="practice-apply-ref">Заменить на эталон</button>
        </div>
      `}

      <div class="diff-viewer">
        <div class="diff-viewer-bar">
          <span>solution.py (редактор справа) ↔ эталон</span>
          <span class="diff-legend">
            <span class="diff-legend-del">− твой код</span>
            <span class="diff-legend-add">+ эталон</span>
          </span>
        </div>
        <div class="diff-lines">
          ${renderDiffRowsHtml(diffRows)}
        </div>
      </div>

      <div class="diff-edge-box">
        <div class="diff-edge-head">
          <span class="diff-edge-label">Проверка на краевом тесте ФИПИ</span>
          <span class="mono" style="font-size: 11px; color: var(--ink-muted);">${esc(task.fileName || task.filter)}</span>
        </div>
        <div class="diff-edge-compare">
          <div class="diff-verdict ${userMatchesAnswer ? 'good' : 'bad'}">
            <div class="diff-verdict-top">
              <span>${userMatchesAnswer ? '✓ Твой код' : '− Твой код'}</span>
              <span class="diff-verdict-time">${userRun.ok ? '0.03 сек' : 'Error'}</span>
            </div>
            <div class="diff-verdict-val">${esc(userRun.out)}</div>
            <div style="font-size: 11.5px; font-weight: 600; color: ${userMatchesAnswer ? '#065F46' : '#9F1239'};">
              ${userMatchesAnswer ? 'Совпадает с эталоном' : `Не совпадает (проверь: ${esc(task.trapTitle)})`}
            </div>
          </div>
          <div class="diff-verdict good">
            <div class="diff-verdict-top">
              <span>+ Эталонный вывод</span>
              <span class="diff-verdict-time">0.02 сек</span>
            </div>
            <div class="diff-verdict-val">${esc(task.correctAnswer)}</div>
            <div style="font-size: 11.5px; font-weight: 600; color: #065F46;">Зачтено · ФИПИ 2027</div>
          </div>
        </div>
        <div class="diff-edge-reason">${task.trapHint}</div>
      </div>
    </div>
  `;
}

