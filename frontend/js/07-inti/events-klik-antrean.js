'use strict';

/* =====================================================================
   events-klik-antrean.js - Klik pada layar Pesanan Aktif (F2) dan filter kategorinya
   ===================================================================== */

function klikAntrean(target, ev) {
    const chipBtn = target.closest('[data-chip]');
    if (chipBtn && state.layar === 'F2') {
      const v = chipBtn.getAttribute('data-chip');
      state.filter = v ? Number(v) : null;
      state.pageF2 = 1;
      render();
      return true;
    }

    const chipKatBtn = target.closest('[data-chip-kategori]');
    if (chipKatBtn && state.layar === 'F2') {
      const v = chipKatBtn.getAttribute('data-chip-kategori');
      state.filterKategori = v ? v : null;
      state.pageF2 = 1;
      render();
      return true;
    }

    const pageF2Btn = target.closest('[data-page-f2]');
    if (pageF2Btn) {
      const p = Number(pageF2Btn.getAttribute('data-page-f2'));
      if (p && p !== state.pageF2) {
        state.pageF2 = p;
        render();
        const topEl = $('.summary-strip') || document.body;
        topEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return true;
    }

    const pageF7Btn = target.closest('[data-page-f7]');
    if (pageF7Btn) {
      const p = Number(pageF7Btn.getAttribute('data-page-f7'));
      if (p && p !== state.pageF7) {
        state.pageF7 = p;
        render();
        const topEl = $('.f7-stats') || document.body;
        topEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return true;
    }

    if (target.closest('[data-buka-filter-kategori]')) {
      bukaFilterKategoriModal();
      return true;
    }

    if (target.closest('[data-reset-kategori-f2]')) {
      state.filterKategori = null;
      state.pageF2 = 1;
      render();
      toast('Filter kategori disetel ulang.', 'info');
      return true;
    }

    if (target.closest('[data-reset-semua-filter-f2]')) {
      state.filter = null;
      state.filterKategori = null;
      state.cari = '';
      state.pageF2 = 1;
      render();
      toast('Semua filter disetel ulang.', 'info');
      return true;
    }

    const katOpt = target.closest('[data-pilih-kat]');
    if (katOpt && state.modal && state.modal.jenis === 'FILTER_KATEGORI') {
      const val = katOpt.getAttribute('data-pilih-kat');
      state.modalDraft.kategori = val === 'semua' ? null : val;
      $$('[data-pilih-kat]').forEach(b => b.setAttribute('aria-checked', String(b === katOpt)));
      return true;
    }

    if (target.closest('[data-reset-kategori-modal]')) {
      state.modalDraft = { kategori: null };
      gambarModal();
      return true;
    }

    if (target.closest('[data-terapkan-kategori-modal]')) {
      state.filterKategori = state.modalDraft ? state.modalDraft.kategori : null;
      state.pageF2 = 1;
      tutupModal();
      render();
      toast(state.filterKategori ? `Kategori ${state.filterKategori} diterapkan.` : 'Menampilkan semua kategori.', 'ok');
      return true;
    }

  return false;
}
