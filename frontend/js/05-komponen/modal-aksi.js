'use strict';

/* =====================================================================
   modal-aksi.js - Menjalankan aksi dari tombol di dalam modal
   ===================================================================== */

async function jalankanModal(aksi) {
  /* Satu pintu untuk semua aksi, termasuk tombol modal sesi. Status ini
     dipasang sebelum timer supaya klik kedua dan penutupan dialog tidak
     bisa mendahului permintaan. */
  if (state.sedangMemproses) return;

  if (aksi === 'keluar') {
    tutupModal();
    await keluar();
    return;
  }

  if (aksi === 'eksekusi-buat-pesanan') {
    const d = state.modalDraft;
    if (!d) { tutupModal(); return; }
    state.sedangMemproses = true;
    kunciKontrolModal_();
    const btn = $('[data-modal-aksi="eksekusi-buat-pesanan"]');
    if (btn) {
      btn.disabled = true;
      btn.classList.add('is-loading');
      btn.textContent = 'Menyimpan...';
    }
    setTimeout(async () => {
      try {
        const tiket = await api.tiket.create(d);
        /* Masukkan ke daftar layar. Tanpa ini, F4 dibuka dengan id yang
           belum dikenal dan layarnya kosong. */
        gantiTiketLokal(tiket);
        hapusDrafF3Tersimpan_(state.pengguna);
        state.sedangMemproses = false;
        state.modal = null;
        state.modalDraft = null;
        state.draft = null;
        tutupModal();
        go('F4', { tiketId: tiket.id, asal: 'F2' });
        toast(`Tiket ${tiket.id} berhasil dibuat.`, 'ok');
      } catch (err) {
        state.sedangMemproses = false;
        toast(err.message || 'Gagal menyimpan pesanan.', 'err');
        tutupModal();
      }
    }, 350);
    return;
  }

  if (aksi === 'tetap-masuk') {
    if (state.modalSesi && state.modalSesi.jenis === 'SESI_HABIS') {
      perpanjangSesiManual_();
      toast('Sesi diperpanjang.', 'ok');
    }
    return;
  }

  if (aksi === 'keluar-sekarang') {
    keluarSekarangSesi_();
    return;
  }

  const t = tiketById(state.modal ? state.modal.tiketId : null);
  if (!t) return;

  if (aksi === 'mulai') {
    state.sedangMemproses = true;
    kunciKontrolModal_();
    const btn = $('[data-modal-aksi="mulai"]');
    if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
    setTimeout(async () => {
      try {
        const hasilSimpan = await pastikanBiayaTersimpan_(t.id);
        if (!hasilSimpan.ok) throw new Error(hasilSimpan.pesan || 'Rincian biaya belum tersimpan.');
        gantiTiketLokal(await api.tiket.updateStatus(t.id, AKSI.MULAI));
        state.sedangMemproses = false;
        state.modal = null;
        state.modalDraft = null;
        render();
        toast('Pengerjaan dimulai. Rincian biaya terkunci.', 'ok');
      } catch (err) {
        state.sedangMemproses = false;
        toast(err.message || 'Gagal mengubah status', 'err');
        tutupModal();
      }
    }, 350);
    return;
  }

  if (aksi === 'terbitkan') {
    state.sedangMemproses = true;
    kunciKontrolModal_();
    const btn = $('[data-modal-aksi="terbitkan"]');
    if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
    setTimeout(async () => {
      try {
        const hasilSimpan = await pastikanBiayaTersimpan_(t.id);
        if (!hasilSimpan.ok) throw new Error(hasilSimpan.pesan || 'Rincian biaya belum tersimpan.');
        gantiTiketLokal(await api.tiket.updateStatus(t.id, AKSI.TERBITKAN));
        state.sedangMemproses = false;
        state.modal = null;
        state.modalDraft = null;
        go('F6', { tiketId: t.id, asal: 'F5' });
        toast('Pekerjaan selesai. Tagihan berhasil diterbitkan.', 'ok');
      } catch (err) {
        state.sedangMemproses = false;
        toast(err.message || 'Gagal menerbitkan tagihan', 'err');
        tutupModal();
      }
    }, 350);
    return;
  }

  if (aksi === 'serahkan') {
    state.sedangMemproses = true;
    kunciKontrolModal_();
    const btn = $('[data-modal-aksi="serahkan"]');
    if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
    setTimeout(async () => {
      try {
        gantiTiketLokal(await api.tiket.updateStatus(t.id, AKSI.SERAHKAN, { metode: state.modalMetode }));
        state.sedangMemproses = false;
        state.modal = null;
        state.modalDraft = null;
        state.filter = null;
        state.cari = '';
        go('F6', { tiketId: t.id, asal: 'F7' });
        toast(`${t.id} diserahkan & lunas. Kuitansi resmi terbit.`, 'ok');
      } catch (err) {
        state.sedangMemproses = false;
        toast(err.message || 'Gagal menyerahkan unit', 'err');
        tutupModal();
      }
    }, 350);
    return;
  }

  if (aksi === 'batalkan') {
    const d = state.modalDraft || {};
    const alasan = serializeAlasanBatal(d.alasanPilih, d.alasanTeks);
    const cekAlasan = validasiAlasan(alasan);
    if (!cekAlasan.boleh) { toast(cekAlasan.alasan, 'err'); return; }

    state.sedangMemproses = true;
    kunciKontrolModal_();
    const btn = $('[data-modal-aksi="batalkan"]');
    if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
    setTimeout(async () => {
      let menahanBiaya = false;
      try {
        /* Pembatalan membuat biaya terkunci. Pastikan versi terbaru sudah
           diterima database lebih dulu, lalu tahan antrean supaya timer
           autosave tidak menulis sesudah status berubah. */
        const hasilSimpan = await pastikanBiayaTersimpan_(t.id);
        if (!hasilSimpan.ok) throw new Error(hasilSimpan.pesan || 'Rincian biaya belum tersimpan.');
        menahanBiaya = await tahanAutosaveBiaya_(t.id);
        gantiTiketLokal(await api.tiket.updateStatus(t.id, AKSI.BATALKAN, { alasan, alasanKode: d.alasanPilih || null }));
        if (menahanBiaya) bersihkanCatatanSimpanBiaya_(t.id);
        state.sedangMemproses = false;
        state.modal = null;
        state.modalDraft = null;
        state.filter = null;
        state.cari = '';
        go('F6', { tiketId: t.id, asal: 'F7' });
        toast(`${t.id} dibatalkan dan masuk Riwayat Selesai.`, 'warn');
      } catch (err) {
        state.sedangMemproses = false;
        if (menahanBiaya) lanjutkanAutosaveBiaya_(t.id);
        toast(err.message || 'Gagal membatalkan tiket', 'err');
        tutupModal();
      }
    }, 350);
    return;
  }

  if (aksi === 'simpan-edit') {
    simpanEditModal(t);
  }
}
