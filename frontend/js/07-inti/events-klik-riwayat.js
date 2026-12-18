'use strict';

/* =====================================================================
   events-klik-riwayat.js - Klik pada layar Riwayat Selesai (F7)
   ===================================================================== */

function klikRiwayat(target, ev) {
    const chipRiwayat = target.closest('[data-chip-riwayat]');
    if (chipRiwayat) {
      const st = chipRiwayat.getAttribute('data-chip-riwayat');
      if (!state.filterRiwayat) state.filterRiwayat = { tahun: '', bulan: '', tanggal: '', status: 'semua' };
      state.filterRiwayat.status = st;
      state.pageF7 = 1;
      render();
      return true;
    }

    if (target.closest('[data-buka-filter-riwayat]')) {
      bukaFilterRiwayatModal();
      return true;
    }

    if (target.closest('[data-reset-filter-riwayat]')) {
      state.filterRiwayat = { tahun: '', bulan: '', tanggal: '', status: 'semua' };
      state.cariRiwayat = '';
      state.pageF7 = 1;
      render();
      toast('Semua filter riwayat disetel ulang.', 'info');
      return true;
    }

    if (target.closest('[data-reset-periode-riwayat]')) {
      if (!state.filterRiwayat) state.filterRiwayat = { status: 'semua' };
      state.filterRiwayat.tahun = '';
      state.filterRiwayat.bulan = '';
      state.filterRiwayat.tanggal = '';
      state.pageF7 = 1;
      render();
      toast('Filter periode disetel ulang.', 'info');
      return true;
    }

    if (target.closest('[data-reset-filter-modal]')) {
      const curStatus = (state.filterRiwayat && state.filterRiwayat.status) || 'semua';
      state.modalDraft = { tahun: '', bulan: '', tanggal: '', status: curStatus };
      gambarModal();
      return true;
    }

    if (target.closest('[data-terapkan-filter-modal]')) {
      const curStatus = (state.filterRiwayat && state.filterRiwayat.status) || 'semua';
      state.filterRiwayat = {
        tahun: state.modalDraft.tahun || '',
        bulan: state.modalDraft.bulan || '',
        tanggal: state.modalDraft.tanggal || '',
        status: curStatus
      };
      state.pageF7 = 1;
      tutupModal();
      render();
      toast('Filter periode diterapkan.', 'ok');
      return true;
    }

    if (target.closest('[data-hapus-cari]')) {
      state.cariRiwayat = '';
      render();
      return true;
    }

    if (target.closest('[data-ekspor-excel-riwayat]')) {
      const { semua } = ambilDataRiwayatF7();
      if (!semua.length) {
        toast('Tidak ada data riwayat untuk diekspor.', 'warn');
        return true;
      }
      const namaFile = eksporExcelRiwayat(semua, state.filterRiwayat, state.cariRiwayat);
      if (namaFile) {
        toast(`Rekap ${semua.length} tiket diunduh (${namaFile}).`, 'ok');
      }
      return true;
    }

  return false;
}
