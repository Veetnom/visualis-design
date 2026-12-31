'use strict';

let openFaqIdx = 0;

function renderFaq() {
  const box = document.getElementById('faq-container');
  if (!box) return;
  if (box.children.length !== faqItems.length) {
    box.innerHTML = faqItems.map((item, idx) => {
      const isOpen = openFaqIdx === idx;
      return `
        <div class="faq-item ${isOpen ? 'open' : ''}">
          <button type="button" class="faq-trigger" aria-expanded="${isOpen ? 'true' : 'false'}" data-action="toggle-faq" data-idx="${idx}">
            <span>${esc(item.q)}</span>
            <span class="faq-icon">${isOpen ? '−' : '+'}</span>
          </button>
          <div class="faq-collapse">
            <div class="faq-collapse-inner">
              <div class="faq-answer">${esc(item.a)}</div>
            </div>
          </div>
        </div>
      `;
    }).join('');
    return;
  }
  Array.from(box.children).forEach((itemEl, idx) => {
    const isOpen = openFaqIdx === idx;
    itemEl.classList.toggle('open', isOpen);
    const trigger = itemEl.querySelector('.faq-trigger');
    const icon = itemEl.querySelector('.faq-icon');
    if (trigger) trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (icon) icon.textContent = isOpen ? '−' : '+';
  });
}

