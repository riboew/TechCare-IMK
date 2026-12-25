'use strict';

/* =====================================================================
   router.js - Perpindahan antar layar dan keluar akun
   ===================================================================== */

/* =====================================================================
   3. ROUTER
   ===================================================================== */
function adaPerubahanDraftF3() {
  if (state.layar !== 'F3' || !state.draft) return false;
  const d = state.draft;
  return !!(
    (d.nama && d.nama.trim()) ||
    (d.wa && d.wa.trim()) ||
    (d.masalah && d.masalah.trim()) ||
    (d.catatan && d.catatan.trim()) ||
    (d.seri && d.seri.trim()) ||
    (d.merkManual && d.merkManual.trim()) ||
    (d.modelManual && d.modelManual.trim()) ||
    (d.kategoriLain && d.kategoriLain.trim())
  );
}

function go(layar, opsi) {
  const o = opsi || {};
  if (state.sedangMemproses) return false;
  if (state.layar === 'F3' && layar !== 'F3' && adaPerubahanDraftF3()) {
    const yakin = window.confirm('Data formulir pendaftaran belum disimpan. Yakin ingin meninggalkan halaman ini?');
    if (!yakin) return false;
  }
  if (state.layar === 'F5' && adaBiayaBelumTersimpan_(state.tiketId) &&
      (layar !== 'F5' || (o.tiketId !== undefined && o.tiketId !== state.tiketId))) {
    const catatan = _catatanAutosaveBiaya.get(state.tiketId);
    if (catatan && catatan.janji) {
      toast('Rincian biaya masih disimpan. Tunggu sampai selesai sebelum meninggalkan halaman.', 'warn');
      return false;
    }
    const yakin = window.confirm('Rincian biaya terakhir belum tersimpan. Yakin ingin meninggalkan halaman ini? Perubahan yang belum tersimpan akan dibuang.');
    if (!yakin) return false;
    buangPerubahanBiaya_(state.tiketId);
  }
  state.barisKonfirmasiHapus = null;
  if (o.tiketId !== undefined && o.tiketId !== state.tiketId) {
    state.sensorCatatanTampil = false;
  }
  if (layar === 'F2' || layar === 'F7' || layar === 'F1') {
    state.sensorCatatanTampil = false;
  }
  if (o.tiketId !== undefined) state.tiketId = o.tiketId;
  if (o.asal !== undefined) state.asal = o.asal;
  if (layar !== 'F3') state.draft = null;
  state.layar = layar;
  render();
  if (!o.jagaScroll) window.scrollTo(0, 0);
  return true;
}

async function keluar(sebab) {
  if (state.sedangMemproses) return;
  const dariSesi = sebab === 'sesiHabis' || sebab === 'keluarSesi';
  const penggunaKeluar = state.pengguna;
  if (!dariSesi && state.layar === 'F3' && adaPerubahanDraftF3()) {
    const yakin = window.confirm('Data formulir pendaftaran belum disimpan. Yakin ingin keluar?');
    if (!yakin) return;
  }

  let biayaGagalDisimpan = false;
  if (adaPerubahanBiayaBelumTersimpan_()) {
    state.sedangMemproses = true;
    let hasilSimpan;
    try {
      hasilSimpan = await pastikanSemuaBiayaTersimpan_();
    } catch (err) {
      hasilSimpan = { ok: false, pesan: err && err.message ? err.message : 'Rincian biaya belum tersimpan.' };
    }
    if (!hasilSimpan.ok) {
      if (sebab !== 'sesiHabis') {
        state.sedangMemproses = false;
        /* Tombol "Keluar Sekarang" menutup peringatan sesi lebih dulu.
           Kalau penyimpanan gagal, pengguna tetap masuk dan perlu waktu
           untuk memperbaiki draf, bukan langsung ditutup paksa oleh timer. */
        if (sebab === 'keluarSesi') mulaiSisaWaktuSesi_(true);
        render();
        toast(hasilSimpan.pesan || 'Rincian biaya belum tersimpan. Anda tetap masuk agar perubahan tidak hilang.', 'err');
        return;
      }
      biayaGagalDisimpan = true;
      await buangSemuaPerubahanBiaya_();
    }
    state.sedangMemproses = false;
  }
  bersihkanSemuaCatatanSimpanBiaya_();

  let caraSimpanDraf = null;
  if (sebab === 'sesiHabis') {
    caraSimpanDraf = simpanDrafF3SebelumKeluar_();
  } else {
    hapusDrafF3Tersimpan_(penggunaKeluar);
  }

  /* Sesi harus ditutup di DATABASE juga, bukan cuma di browser.
     Tanpa ini, sessionStorage terhapus tapi sesi Supabase masih hidup,
     dan halaman yang di-refresh akan langsung masuk lagi sendiri. */
  hentikanPantauSesi_();
  try {
    await api.auth.logout();
  } catch (err) {
    console.warn('[TechCare] Gagal menutup sesi di server:', err);
  }
  state.masuk = false;
  state.pengguna = null;
  state.draft = null;
  state.modal = null;
  state.modalSesi = null;
  state.modalDraft = null;
  state.cari = '';
  state.cariRiwayat = '';
  state.filter = null;
  state.filterKategori = null;
  state.pageF2 = 1;
  state.pageF7 = 1;
  state.filterRiwayat = {
    tahun: '',
    bulan: '',
    tanggal: '',
    status: 'semua'
  };
  state.tiketId = null;
  state.asal = null;
  state.sedangMemproses = false;
  state.modalMetode = 'Tunai';
  state.sensorCatatanTampil = false;
  state.barisKonfirmasiHapus = null;
  state.sidebarTutup = false;
  state.sidebarMobileTerbuka = false;
  kosongkanTiket();
  go('F1');
  const pesanDraf = caraSimpanDraf === 'lokal'
    ? ' Draf Catat Pesanan Baru disimpan di browser ini dan dapat dipulihkan setelah masuk kembali.'
    : caraSimpanDraf === 'memori'
      ? ' Draf Catat Pesanan Baru disimpan sementara di memori tab ini dan dapat dipulihkan selama halaman tidak dimuat ulang atau ditutup.'
      : '';
  if (sebab === 'sesiHabis') {
    state.lupaSandi = {
      ...buatLupaSandiAwal_(),
      pesan: 'Sesi berakhir karena tidak ada aktivitas. Silakan masuk lagi.' + pesanDraf +
        (biayaGagalDisimpan ? ' Perubahan rincian biaya terakhir tidak dapat disimpan.' : '')
    };
    state.draft = { username: penggunaKeluar || '', password: '', error: {} };
    render();
    toast('Sesi berakhir karena tidak ada aktivitas.', 'info');
  } else if (sebab === 'keluarSesi') {
    toast('Sesi ditutup. Silakan masuk lagi.' + pesanDraf, 'info');
  } else {
    toast('Anda sudah keluar. Silakan masuk lagi.', 'info');
  }
}

function bukaTiket(id, asal) {
  const t = tiketById(id);
  if (!t) return;
  state.sensorCatatanTampil = false;
  state.barisKonfirmasiHapus = null;
  const fase = faseTiket(t.status);
  const target = fase === 'pemeriksaan' ? 'F4' : fase === 'biaya' ? 'F5' : 'F6';
  go(target, { tiketId: id, asal: asal || state.layar });
}
