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
      /* Tanya sebelum draf dikosongkan. Pemeriksaan di router tidak akan
         sempat melihat draf kalau kita menghapusnya lebih dulu. */
      if (adaPerubahanDraftF3()) {
        const yakin = window.confirm('Isian Catat Pesanan Baru belum disimpan. Yakin ingin membatalkan?');
        if (!yakin) return true;
      }
      hapusDrafF3Tersimpan_(state.pengguna);
      state.draft = null;
      go('F2');
      toast('Isian dibatalkan dan tidak disimpan.', 'info');
      return true;
    }

  return false;
}
