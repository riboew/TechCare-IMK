'use strict';

/* =====================================================================
   events-klik-modal.js - Klik di dalam modal: tutup, aksi, pilih metode, edit
   ===================================================================== */

function klikModal(target, ev) {
    if (target.closest('[data-modal-tutup]')) { tutupModal(); return; }
    if (target.id === 'modal-layer') { tutupModal(); return; }

    const mAksi = target.closest('[data-modal-aksi]');
    if (mAksi) { jalankanModal(mAksi.getAttribute('data-modal-aksi')); return; }

    const metode = target.closest('[data-metode]');
    if (metode) {
      state.modalMetode = metode.getAttribute('data-metode');
      $$('.seg-opt').forEach(b => b.setAttribute('aria-checked', String(b === metode)));
      return true;
    }

    if (target.closest('[data-edit-tiket]')) { bukaModal('D'); return; }

  return false;
}
