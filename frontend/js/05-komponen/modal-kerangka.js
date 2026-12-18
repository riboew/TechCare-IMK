'use strict';

/* =====================================================================
   modal-kerangka.js - Kerangka modal: buka, tutup, dan pemicu tiap jenis
   ===================================================================== */
'use strict';

/* =====================================================================
   12. MODAL A / B / C / D / KELUAR
   ===================================================================== */
function bukaModal(jenis) {
  if (jenis === 'KELUAR' || jenis === 'LOGOUT') {
    bukaModalKeluar();
    return;
  }
  const t = tiketAktif_();
  if (!t) return;

  if (jenis === 'C' && !bisaDibatalkan(t.status)) {
    toast('Servis ini sudah tidak bisa dibatalkan.', 'err');
    return;
  }
  if (jenis === 'D' && dataTerkunci(t.status)) {
    toast('Data tiket sudah terkunci.', 'err');
    return;
  }

  state.modalFokusAsal = document.activeElement;
  state.modalMetode = 'Tunai';
  state.modal = { jenis, tiketId: t.id };
  state.modalDraft = jenis === 'C'
    ? { alasanPilih: '', alasanTeks: '' }
    : jenis === 'D'
      ? draftEditDari(t)
      : null;

  gambarModal();
  requestAnimationFrame(() => {
    const f = $('#modal-box [data-modal-fokus]') || $('#modal-box button');
    if (f) f.focus({ preventScroll: true });
  });
}

function tutupModal() {
  state.modal = null;
  state.modalDraft = null;
  gambarModal();
  const asal = state.modalFokusAsal;
  state.modalFokusAsal = null;
  if (asal && document.contains(asal) && typeof asal.focus === 'function') {
    asal.focus({ preventScroll: true });
  }
}

function bukaFilterKategoriModal() {
  state.modalFokusAsal = document.activeElement;
  state.modal = { jenis: 'FILTER_KATEGORI' };
  state.modalDraft = {
    kategori: state.filterKategori || null
  };
  gambarModal();
}

function bukaFilterRiwayatModal() {
  state.modalFokusAsal = document.activeElement;
  state.modal = { jenis: 'FILTER_RIWAYAT' };
  state.modalDraft = {
    tahun: (state.filterRiwayat && state.filterRiwayat.tahun) || '',
    bulan: (state.filterRiwayat && state.filterRiwayat.bulan) || '',
    tanggal: (state.filterRiwayat && state.filterRiwayat.tanggal) || '',
    status: (state.filterRiwayat && state.filterRiwayat.status) || 'semua'
  };
  gambarModal();
  requestAnimationFrame(() => {
    const f = $('#flt-tahun') || $('#modal-box select');
    if (f) f.focus({ preventScroll: true });
  });
}

function bukaModalKeluar() {
  state.modalFokusAsal = document.activeElement;
  state.modal = { jenis: 'KELUAR' };
  state.modalDraft = null;
  gambarModal();
  requestAnimationFrame(() => {
    const f = $('#modal-box [data-modal-fokus]') || $('#modal-box button');
    if (f) f.focus({ preventScroll: true });
  });
}
