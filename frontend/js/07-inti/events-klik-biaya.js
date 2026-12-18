'use strict';

/* =====================================================================
   events-klik-biaya.js - Klik pada aksi status, baris biaya, sensor catatan, dan WhatsApp
   ===================================================================== */

function klikBiaya(target, ev) {
    const aksiBtn = target.closest('[data-aksi]');
    if (aksiBtn) { aksiStatus(aksiBtn.getAttribute('data-aksi')); return; }

    if (target.closest('[data-tambah-baris]')) {
      const t = tiketAktif_();
      if (!t || !barisBisaDiedit(t.status)) return;
      if (t.items && t.items.length >= BATAS.maxItemBiaya) {
        toast(`Maksimal ${BATAS.maxItemBiaya} baris rincian biaya.`);
        return true;
      }
      t.items.push({ jenis: 'Sparepart', nama: '', harga: 0 });
      render();
      const baru = $$('[data-item-nama]').pop();
      if (baru) baru.focus();
      return true;
    }
    const hapusBtn = target.closest('[data-hapus-baris]');
    if (hapusBtn) {
      const t = tiketAktif_();
      const i = Number(hapusBtn.getAttribute('data-hapus-baris'));
      if (!t || !barisBisaDiedit(t.status)) return;
      const it = t.items[i];
      const adaIsi = it && ((it.nama && it.nama.trim() !== '') || (Number(it.harga) || 0) > 0);
      
      // Jika baris ada isinya dan belum dikonfirmasi: minta konfirmasi inline
      if (adaIsi && state.barisKonfirmasiHapus !== i) {
        state.barisKonfirmasiHapus = i;
        render();
        return true;
      }

      // Hapus baris (karena baris kosong atau sudah dikonfirmasi)
      state.barisKonfirmasiHapus = null;
      t.items.splice(i, 1);
      render();
      return true;
    }

    // Jika pengguna klik di luar tombol hapus saat ada konfirmasi aktif: batalkan
    if (state.barisKonfirmasiHapus !== null && !target.closest('.tabel-rincian-biaya')) {
      state.barisKonfirmasiHapus = null;
      render();
    }

    const btnToggleSensor = target.closest('[data-aksi-toggle-sensor]');
    if (btnToggleSensor) {
      state.sensorCatatanTampil = !state.sensorCatatanTampil;
      render();
      return true;
    }

    const modalBtn = target.closest('[data-modal]');
    if (modalBtn) { bukaModal(modalBtn.getAttribute('data-modal')); return; }

    const waBtn = target.closest('[data-wa]');
    if (waBtn) { kirimWA(waBtn.getAttribute('data-wa')); return; }

  return false;
}
