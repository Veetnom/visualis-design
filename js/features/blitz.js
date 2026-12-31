'use strict';

const BLITZ_AUTO_NEXT_MS = 1400;

const blitzState = {
  active: false,
  index: 0,
  streak: 0,
  bestStreak: 0,
  score: 0,
  answered: false,
  selectedIdx: null,
  timedOut: false,
  finished: false,
  remainingMs: BLITZ_ROUND_MS,
  timerId: null,
  autoNextTimer: null,
  autoNextRemainingMs: 0,
  autoNextStartedAt: 0,
  autoNextPaused: false,
  missed: [],
  freeCompletedRuns: 0
};

function stopBlitzAutoNext() {
  if (blitzState.autoNextTimer) {
    clearTimeout(blitzState.autoNextTimer);
    blitzState.autoNextTimer = null;
  }
  blitzState.autoNextRemainingMs = 0;
  blitzState.autoNextStartedAt = 0;
  blitzState.autoNextPaused = false;
}

function startBlitzAutoNext(delayMs) {
  stopBlitzAutoNext();
  const ms = typeof delayMs === 'number' && delayMs > 0 ? delayMs : BLITZ_AUTO_NEXT_MS;
  blitzState.autoNextRemainingMs = ms;
  blitzState.autoNextStartedAt = Date.now();
  blitzState.autoNextPaused = false;
  blitzState.autoNextTimer = setTimeout(() => {
    blitzState.autoNextTimer = null;
    if (blitzState.active && blitzState.answered && !blitzState.finished) {
      advanceBlitzRound();
    }
  }, ms);
}

function pauseBlitzAutoNext() {
  if (!blitzState.autoNextTimer || blitzState.autoNextPaused) return;
  clearTimeout(blitzState.autoNextTimer);
  blitzState.autoNextTimer = null;
  const elapsed = Date.now() - blitzState.autoNextStartedAt;
  blitzState.autoNextRemainingMs = Math.max(400, blitzState.autoNextRemainingMs - elapsed);
  blitzState.autoNextPaused = true;
  const btn = document.querySelector('.blitz-next-btn.is-auto');
  if (btn) btn.classList.add('is-paused');
}

function resumeBlitzAutoNext() {
  if (!blitzState.autoNextPaused || !blitzState.active || !blitzState.answered || blitzState.finished) return;
  const rem = Math.max(400, blitzState.autoNextRemainingMs);
  blitzState.autoNextPaused = false;
  blitzState.autoNextStartedAt = Date.now();
  const btn = document.querySelector('.blitz-next-btn.is-auto');
  if (btn) btn.classList.remove('is-paused');
  blitzState.autoNextTimer = setTimeout(() => {
    blitzState.autoNextTimer = null;
    if (blitzState.active && blitzState.answered && !blitzState.finished) {
      advanceBlitzRound();
    }
  }, rem);
}

function advanceBlitzRound() {
  stopBlitzAutoNext();
  if (!blitzState.active || blitzState.finished) return;
  if (blitzState.index < blitzRounds.length - 1) {
    blitzState.index += 1;
    blitzState.answered = false;
    blitzState.selectedIdx = null;
    blitzState.timedOut = false;
    renderBlitzStage({ animateRound: true });
    startBlitzRoundTimer();
  } else {
    stopBlitzTimer();
    blitzState.finished = true;
    if (savedProgress.accessMode === 'free') {
      blitzState.freeCompletedRuns += 1;
    }
    renderBlitzStage({ animateRound: true });
  }
}

function stopBlitzTimer() {
  if (blitzState.timerId) {
    clearInterval(blitzState.timerId);
    blitzState.timerId = null;
  }
}

function updateBlitzTimerUI() {
  const fill = document.getElementById('blitz-timer-fill');
  const clock = document.getElementById('blitz-clock-pill');
  const pct = Math.max(0, Math.min(100, (blitzState.remainingMs / BLITZ_ROUND_MS) * 100));
  const secLeft = Math.ceil(blitzState.remainingMs / 1000);
  const isDanger = blitzState.remainingMs <= 3000;
  const isWarn = !isDanger && blitzState.remainingMs <= 5500;

  if (fill) {
    fill.style.width = `${pct.toFixed(1)}%`;
    fill.classList.toggle('is-warn', isWarn);
    fill.classList.toggle('is-danger', isDanger);
  }
  if (clock) {
    clock.textContent = `${secLeft} с`;
    clock.classList.toggle('is-warn', isWarn);
    clock.classList.toggle('is-danger', isDanger);
  }
}

function startBlitzRoundTimer() {
  stopBlitzTimer();
  blitzState.remainingMs = BLITZ_ROUND_MS;
  updateBlitzTimerUI();
  const startedAt = Date.now();
  blitzState.timerId = setInterval(() => {
    const elapsed = Date.now() - startedAt;
    blitzState.remainingMs = Math.max(0, BLITZ_ROUND_MS - elapsed);
    updateBlitzTimerUI();
    if (blitzState.remainingMs <= 0) {
      stopBlitzTimer();
      handleBlitzAnswer(null, true);
    }
  }, 100);
}

function handleBlitzAnswer(optIdx, isTimeout) {
  if (blitzState.answered || blitzState.finished) return;
  stopBlitzTimer();
  const round = blitzRounds[blitzState.index];
  blitzState.answered = true;
  blitzState.selectedIdx = optIdx;
  blitzState.timedOut = Boolean(isTimeout);

  const isCorrect = !isTimeout && optIdx === round.correctIdx;
  if (isCorrect) {
    blitzState.score += 1;
    blitzState.streak += 1;
    if (blitzState.streak > blitzState.bestStreak) {
      blitzState.bestStreak = blitzState.streak;
    }
  } else {
    blitzState.streak = 0;
    blitzState.missed.push({
      round,
      reason: isTimeout ? 'Вышло время (15 с)' : 'Неверный ответ'
    });
  }
  renderBlitzStage({ animateFeedback: true });
  if (isCorrect) {
    startBlitzAutoNext(BLITZ_AUTO_NEXT_MS);
  }
}

function renderBlitzVisualStimulusHtml(round) {
  const kind = round.kind || 'code';
  const kindMeta = BLITZ_KIND_META[kind] || BLITZ_KIND_META.code;

  if (kind === 'translate') {
    return `
      <div class="blitz-quote-card">
        <div class="blitz-stimulus-head">
          <span>Формулировка из КИМ ФИПИ</span>
          <span>${esc(kindMeta.prompt)}</span>
        </div>
        <blockquote class="blitz-quote-body">
          «${esc(round.quotePrefix || '')}<mark class="blitz-quote-mark">${esc(round.quoteHighlight || '')}</mark>${esc(round.quoteSuffix || '')}»
        </blockquote>
        <div class="blitz-stimulus-q">${esc(round.question || '')}</div>
      </div>
    `;
  }

  if (kind === 'state') {
    const stData = round.stateData || {};
    let frameHtml = '';
    if (round.stateType === 'tape') {
      const cells = Array.isArray(stData.cells) ? stData.cells : [];
      const headIdx = Number.isInteger(stData.headIdx) ? stData.headIdx : 0;
      frameHtml = `
        <div class="blitz-tape-stage">
          <div class="blitz-tape-row" role="img" aria-label="Кадр ленты Машины Тьюринга">
            ${cells.map((val, idx) => `
              <div class="blitz-tape-cell-col">
                <div class="blitz-tape-head-slot">${idx === headIdx ? `<span class="blitz-tape-head">${esc(stData.stateLabel || 'q1')}</span>` : ''}</div>
                <div class="blitz-tape-cell ${idx === headIdx ? 'is-active' : ''} ${val === 'λ' ? 'is-blank' : ''}">${esc(val)}</div>
                <div class="blitz-tape-idx">#${idx}</div>
              </div>
            `).join('')}
          </div>
          <div class="blitz-rule-bar">
            <span class="blitz-rule-label">Активное правило</span>
            <code class="blitz-rule-code">${esc(stData.ruleText || '')}</code>
          </div>
        </div>
      `;
    } else if (round.stateType === 'clusters') {
      frameHtml = `
        <div class="blitz-cluster-stage">
          <svg class="blitz-cluster-svg" viewBox="0 0 360 118" fill="none" role="img" aria-label="Два плотных кластера и два одиночных выброса">
            <rect x="0.5" y="0.5" width="359" height="117" rx="7" fill="#FFFFFF" stroke="#E2E8F0"/>
            <line x1="22" y1="100" x2="344" y2="100" stroke="#E2E8F0" stroke-width="1"/>
            <line x1="22" y1="16" x2="22" y2="100" stroke="#E2E8F0" stroke-width="1"/>
            <circle cx="96" cy="54" r="32" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.2" stroke-dasharray="3 3"/>
            <circle cx="84" cy="48" r="3" fill="#2563EB"/><circle cx="95" cy="42" r="3" fill="#2563EB"/>
            <circle cx="106" cy="50" r="3" fill="#2563EB"/><circle cx="91" cy="58" r="3" fill="#2563EB"/>
            <circle cx="102" cy="63" r="3" fill="#2563EB"/><circle cx="86" cy="62" r="3" fill="#2563EB"/>
            <circle cx="98" cy="52" r="3.4" fill="#1D4ED8"/>
            <text x="96" y="96" text-anchor="middle" fill="#1E40AF" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">cl_1 (28 т.)</text>

            <circle cx="242" cy="58" r="32" fill="#ECFDF5" stroke="#6EE7B7" stroke-width="1.2" stroke-dasharray="3 3"/>
            <circle cx="230" cy="52" r="3" fill="#059669"/><circle cx="241" cy="46" r="3" fill="#059669"/>
            <circle cx="254" cy="54" r="3" fill="#059669"/><circle cx="236" cy="64" r="3" fill="#059669"/>
            <circle cx="248" cy="67" r="3" fill="#059669"/><circle cx="243" cy="57" r="3.4" fill="#047857"/>
            <text x="242" y="96" text-anchor="middle" fill="#065F46" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600">cl_2 (31 т.)</text>

            <circle cx="168" cy="28" r="4" fill="#E11D48"/>
            <text x="168" y="20" text-anchor="middle" fill="#BE123C" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600">шум (1 т.)</text>
            <circle cx="318" cy="34" r="4" fill="#E11D48"/>
            <text x="318" y="26" text-anchor="middle" fill="#BE123C" font-family="JetBrains Mono, monospace" font-size="9" font-weight="600">шум (1 т.)</text>
          </svg>
          ${stData.codeLine ? `<div class="blitz-state-code">${highlightPythonCode(stData.codeLine)}</div>` : ''}
        </div>
      `;
    }

    return `
      <div class="blitz-state-card">
        <div class="blitz-stimulus-head">
          <span>Схема задачи</span>
          <span>${esc(kindMeta.prompt)}</span>
        </div>
        ${frameHtml}
        <div class="blitz-stimulus-q">${esc(round.question || '')}</div>
      </div>
    `;
  }

  return `
    <div class="blitz-code-wrap">
      <div class="blitz-code-head">
        <span>${esc(round.fileLabel || 'solution.py')}</span>
        <span>${esc(kindMeta.prompt)}</span>
      </div>
      <pre class="blitz-code-pre">${highlightPythonCode(round.code || '')}</pre>
    </div>
  `;
}

function startNewBlitzSeries() {
  stopBlitzTimer();
  stopBlitzAutoNext();
  blitzState.index = 0;
  blitzState.streak = 0;
  blitzState.bestStreak = 0;
  blitzState.score = 0;
  blitzState.answered = false;
  blitzState.selectedIdx = null;
  blitzState.timedOut = false;
  blitzState.finished = false;
  blitzState.missed = [];
  blitzState.remainingMs = BLITZ_ROUND_MS;
  renderBlitzStage({ animateRound: true });
  startBlitzRoundTimer();
}

function syncBlitzModeView() {
  const toggleBtn = document.getElementById('blitz-toggle-btn');
  const stdBody = document.getElementById('practice-standard-body');
  const blitzShell = document.getElementById('blitz-view-shell');

  if (toggleBtn) {
    toggleBtn.classList.toggle('active', blitzState.active);
    toggleBtn.setAttribute('aria-pressed', blitzState.active ? 'true' : 'false');
  }
  if (stdBody) stdBody.classList.toggle('hidden', blitzState.active);
  if (blitzShell) blitzShell.classList.toggle('hidden', !blitzState.active);
}

function openBlitzMode() {
  if (examActive) {
    finishExamSession();
  }
  closePracticeDrawer();
  blitzState.active = true;
  syncBlitzModeView();
  startNewBlitzSeries();
}

function closeBlitzMode() {
  stopBlitzTimer();
  stopBlitzAutoNext();
  blitzState.active = false;
  syncBlitzModeView();
  renderPracticeBank();
}

function renderBlitzStage(opts) {
  const container = document.getElementById('blitz-stage-container');
  if (!container) return;

  const animateRound = Boolean(opts && opts.animateRound);
  const animateFeedback = Boolean(opts && opts.animateFeedback);
  const shellAnimCls = animateRound ? ' step-fade' : '';
  const fbAnimCls = animateFeedback ? ' fade-in' : '';

  if (blitzState.finished) {
    const total = blitzRounds.length;
    const isPro = savedProgress.accessMode === 'pro';
    const weakest = blitzState.missed.length > 0 ? blitzState.missed[0].round : null;
    const weakTopicKey = weakest ? weakest.topicKey : 't24';
    const weakTaskId = weakest ? weakest.taskId : 'task24';
    const weakLabel = weakest ? weakest.ege : '№24';

    const headline = blitzState.score === total
      ? 'Идеальная серия — все ловушки ФИПИ распознаны'
      : (blitzState.score >= 5
        ? 'Сильный темп — осталась пара точечных ловушек'
        : 'Хорошая разведка — теперь видно, где теряются баллы');

    container.innerHTML = `
      <div class="blitz-shell${shellAnimCls}">
        <div class="blitz-card">
          <div class="blitz-timer-track">
            <div class="blitz-timer-fill" style="width: 100%; background: ${blitzState.score >= 5 ? 'var(--ok)' : 'var(--accent)'};"></div>
          </div>
          <div class="blitz-card-body">
            <div class="blitz-top-meta">
              <span class="tag ${blitzState.score >= 5 ? 'tag-ok' : 'tag-accent'}">Итоги Блиц-тира</span>
              <button type="button" class="btn btn-outline btn-sm" data-action="blitz-exit">Вернуться к задачам</button>
            </div>

            <div>
              <h2 class="blitz-summary-title">${headline}</h2>
              <p class="blitz-summary-sub">
                Серия из ${total} раундов по заданиям №12, №19–21, №24, №26 и №27 завершена.
              </p>
            </div>

            <div class="blitz-summary-grid">
              <div class="blitz-stat-box">
                <div class="blitz-stat-val">${blitzState.score} из ${total}</div>
                <div class="blitz-stat-label">Верных ответов</div>
              </div>
              <div class="blitz-stat-box">
                <div class="blitz-stat-val">${blitzState.bestStreak}</div>
                <div class="blitz-stat-label">Макс. серия без ошибок</div>
              </div>
              <div class="blitz-stat-box">
                <div class="blitz-stat-val">${blitzState.missed.length}</div>
                <div class="blitz-stat-label">Ошибок для разбора</div>
              </div>
            </div>

            ${blitzState.missed.length > 0 ? `
              <div class="stack-sm">
                <div style="font-size: 13px; font-weight: 700; color: var(--ink);">Ловушки, на которых случился промах:</div>
                <div class="blitz-missed-list">
                  ${blitzState.missed.map(item => `
                    <div class="blitz-missed-row">
                      <div style="display: flex; flex-direction: column; gap: 3px; min-width: 0;">
                        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                          <span class="tag tag-err" style="font-size: 11px; padding: 2px 7px;">${esc(item.round.ege)}</span>
                          <span style="font-size: 13.5px; font-weight: 700; color: var(--ink);">${esc(item.round.trapName)}</span>
                        </div>
                        <div style="font-size: 12.5px; color: var(--ink-muted);">${esc(item.reason)}</div>
                      </div>
                      <button type="button" class="btn btn-outline btn-sm" data-action="blitz-to-topic" data-topic="${item.round.topicKey}" data-task="${item.round.taskId}">
                        Разобрать →
                      </button>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : `
              <div class="callout-ok">
                <strong>Ни одного промаха.</strong> Ты уверенно отличаешь рабочий код от всех ключевых ловушек ФИПИ-2027.
              </div>
            `}

            <div class="blitz-summary-actions">
              <button type="button" class="btn btn-accent" data-action="blitz-to-topic" data-topic="${weakTopicKey}" data-task="${weakTaskId}">
                ${weakest ? `Отработать ${esc(weakLabel)} в Нарешивалке` : 'Перейти в Нарешивалку'}
              </button>
              <button type="button" class="btn btn-outline" data-action="blitz-restart">
                ${!isPro && blitzState.freeCompletedRuns >= 1 ? `${ICONS.lock}<span>Пройти ещё раз (Pro)</span>` : 'Пройти ещё раз'}
              </button>
              ${!isPro && blitzState.missed.length > 0 ? `
                <button type="button" class="btn btn-soft-tech btn-sm" data-action="blitz-pro-breakdown">
                  ${ICONS.lock}
                  <span>Полный визуальный разбор ловушек</span>
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
    return;
  }

  const round = blitzRounds[blitzState.index];
  const roundKind = round.kind || 'code';
  const kindMeta = BLITZ_KIND_META[roundKind] || BLITZ_KIND_META.code;
  const isLast = blitzState.index === blitzRounds.length - 1;
  const pct = Math.max(0, Math.min(100, (blitzState.remainingMs / BLITZ_ROUND_MS) * 100));
  const secLeft = Math.ceil(blitzState.remainingMs / 1000);
  const isDanger = blitzState.remainingMs <= 3000;
  const isWarn = !isDanger && blitzState.remainingMs <= 5500;
  const isRoundCorrect = blitzState.answered && !blitzState.timedOut && blitzState.selectedIdx === round.correctIdx;

  container.innerHTML = `
    <div class="blitz-shell${shellAnimCls}">
      <div class="blitz-card">
        <div class="blitz-timer-track">
          <div id="blitz-timer-fill" class="blitz-timer-fill ${isDanger ? 'is-danger' : (isWarn ? 'is-warn' : '')}" style="width: ${pct.toFixed(1)}%;"></div>
        </div>

        <div class="blitz-card-body">
          <div class="blitz-top-meta">
            <div class="blitz-meta-left">
              <span class="tag tag-accent">${esc(round.ege)}</span>
              <span class="blitz-kind-tag is-${esc(roundKind)}">${esc(kindMeta.badge)}</span>
              <span class="blitz-round-pill">Раунд ${blitzState.index + 1} / ${blitzRounds.length}</span>
            </div>
            <div class="blitz-meta-right">
              <span class="blitz-streak-pill ${blitzState.streak >= 2 ? 'hot' : ''}">
                ${ICONS.zap}
                <span>Серия: ${blitzState.streak}</span>
              </span>
              <span id="blitz-clock-pill" class="blitz-clock-pill ${isDanger ? 'is-danger' : (isWarn ? 'is-warn' : '')}">
                ${blitzState.answered ? (blitzState.timedOut ? '0 с' : `${secLeft} с`) : `${secLeft} с`}
              </span>
            </div>
          </div>

          ${renderBlitzVisualStimulusHtml(round)}

          <div class="blitz-options">
            ${round.options.map((optText, idx) => {
              const cls = ['blitz-opt-btn'];
              let badgeHtml = '';
              if (blitzState.answered) {
                if (idx === round.correctIdx) {
                  cls.push('is-correct');
                  badgeHtml = '<span style="font-size: 12px; font-weight: 700; flex-shrink: 0;">✓ Верно</span>';
                } else if (idx === blitzState.selectedIdx) {
                  cls.push('is-wrong');
                  badgeHtml = '<span style="font-size: 12px; font-weight: 700; flex-shrink: 0;">✕ Ошибка</span>';
                } else {
                  cls.push('is-dimmed');
                }
              }
              return `
                <button type="button" class="${cls.join(' ')}" ${blitzState.answered ? 'disabled' : ''} data-action="blitz-answer" data-opt="${idx}">
                  <span class="blitz-opt-left">
                    <span class="blitz-opt-key">${idx + 1}</span>
                    <span>${esc(optText)}</span>
                  </span>
                  ${badgeHtml}
                </button>
              `;
            }).join('')}
          </div>

          ${blitzState.answered ? `
            <div class="blitz-feedback ${isRoundCorrect ? 'ok' : 'err'}${fbAnimCls}" ${isRoundCorrect ? 'data-blitz-autopause="1"' : ''}>
              <div>
                <strong>${isRoundCorrect ? 'Верно.' : (blitzState.timedOut ? 'Время вышло — промах.' : 'Ловушка сработала.')}</strong>
                ${esc(round.explain)}
              </div>
              <div class="blitz-feedback-foot">
                <span class="blitz-feedback-meta">
                  ${isRoundCorrect
                    ? `Серия: ${blitzState.streak} · Автопереход (наведи, чтобы дочитать)`
                    : `Сохранили в разбор ошибок (${esc(round.ege)}) · Enter или Пробел`}
                </span>
                <button type="button" class="btn btn-accent btn-sm blitz-next-btn ${isRoundCorrect ? 'is-auto' : ''}" data-action="blitz-next">
                  <span>${isLast ? 'Посмотреть итоги →' : 'Следующий раунд →'}</span>
                </button>
              </div>
            </div>
          ` : `
            <div class="blitz-kbd-hint">Клавиши 1–${round.options.length} для быстрого ответа</div>
          `}
        </div>
      </div>
    </div>
  `;
}

