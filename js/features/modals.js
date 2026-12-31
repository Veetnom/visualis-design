'use strict';

// ---------------------------------------------------------------------
// 3. SINGLE ACCESS MODAL (2 TABS: BUY / SEND TO PARENTS)
// ---------------------------------------------------------------------
const accessModal = document.getElementById('access-modal');
const mobileStickyBar = document.getElementById('mobile-sticky-bar');
const modalTabBtns = document.querySelectorAll('[data-action="modal-tab"]');
const modalViewBuy = document.getElementById('modal-view-buy');
const modalViewParent = document.getElementById('modal-view-parent');

function setModalTab(mode) {
  modalTabBtns.forEach(b => b.classList.toggle('active', b.dataset.modalTab === mode));
  if (mode === 'parent') {
    modalViewParent.classList.remove('hidden');
    modalViewBuy.classList.add('hidden');
  } else {
    modalViewBuy.classList.remove('hidden');
    modalViewParent.classList.add('hidden');
  }
}

function openModal(mode) {
  setModalTab(mode || 'buy');
  accessModal.classList.remove('hidden');
  if (mobileStickyBar) mobileStickyBar.classList.add('hidden');
}

function closeModal() {
  accessModal.classList.add('hidden');
  if (mobileStickyBar && savedProgress.accessMode === 'free') {
    mobileStickyBar.classList.remove('hidden');
  }
}

