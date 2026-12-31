'use strict';

const ICONS = {
  play: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
  pause: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
  reset: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>',
  check: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="20 6 9 17 4 12"/></svg>',
  code: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  lock: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  file: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
  bulb: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>',
  target: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
  zap: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  diff: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>'
};

// ---------------------------------------------------------------------
// 1. TOAST & CLIPBOARD HELPERS
// ---------------------------------------------------------------------
let toastTimer = null;
const toastBox = document.getElementById('toast-box');
const toastText = document.getElementById('toast-text');

function showToast(message) {
  if (!toastBox || !toastText) return;
  toastText.textContent = message;
  toastBox.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastBox.classList.add('hidden');
  }, 3200);
}

function copyTextSafely(text, successMsg) {
  const helper = document.createElement('textarea');
  helper.value = text;
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  try {
    document.execCommand('copy');
    showToast(successMsg || 'Скопировано в буфер обмена');
  } catch (err) {
    showToast('Не удалось скопировать текст');
  }
  document.body.removeChild(helper);
}

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}



function highlightPythonCode(code) {
  const raw = String(code || '');
  const tokenRe = /(#[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|(@[A-Za-z_]\w*)|\b(def|return|if|elif|else|for|in|while|and|or|not|from|import|with|as|break|continue|lambda|True|False|None|pass)\b|\b(print|open|len|sum|min|max|int|float|str|list|set|tuple|range|map|sorted|abs|bin|enumerate|any|all|dict)\b|\b(\d+(?:\.\d+)?)\b/g;
  let out = '';
  let last = 0;
  let m;
  while ((m = tokenRe.exec(raw)) !== null) {
    if (m.index > last) {
      out += esc(raw.slice(last, m.index));
    }
    const tok = esc(m[0]);
    if (m[1]) out += `<span class="py-cmt">${tok}</span>`;
    else if (m[2]) out += `<span class="py-str">${tok}</span>`;
    else if (m[3]) out += `<span class="py-dec">${tok}</span>`;
    else if (m[4]) out += `<span class="py-kw">${tok}</span>`;
    else if (m[5]) out += `<span class="py-fn">${tok}</span>`;
    else if (m[6]) out += `<span class="py-num">${tok}</span>`;
    else out += tok;
    last = tokenRe.lastIndex;
  }
  if (last < raw.length) {
    out += esc(raw.slice(last));
  }
  if (raw.endsWith('\n')) out += ' ';
  return out;
}

