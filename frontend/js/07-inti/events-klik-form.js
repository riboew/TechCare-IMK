'use strict';

/* =====================================================================
   events-klik-form.js - Klik pada form Catat Pesanan Baru (F3)
   ===================================================================== */

function klikForm(target, ev) {
    const katBtn = target.closest('[data-kategori]');
    if (katBtn) {
      const d = state.draft || draftKosong();
      d.kategori = katBtn.getAttribute('data-kategori');
      if (d.kategori !== 'Lainnya') d.kategoriLain = ''; 
      d.merk = ''; d.merkManual = '';
      d.model = ''; d.modelManual = '';
      state.draft = d;
      render();
      return true;
    }

    if (target.closest('[data-batal-form]')) {
      state.draft = null;
      go('F2');
      toast('Isian dibatalkan dan tidak disimpan.', 'info');
      return true;
    }

  return false;
}
