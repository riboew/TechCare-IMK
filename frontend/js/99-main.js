'use strict';

/* =====================================================================
   99-main.js - Titik mulai aplikasi

   File terakhir yang dimuat. Semua file lain sudah siap di atasnya.

   URUTAN MULAI (penting, jangan diacak):

     1. pasang event listener
     2. tampilkan layar tunggu
     3. tanya ke api: sesi ini masih sah?      (async)
     4. kalau sah, ambil data                  (async)
     5. tampilkan layar sebenarnya

   Langkah 3 dan 4 sengaja async. Dulu keduanya dikerjakan seolah-olah
   instan, dan itu sebabnya mode database tidak pernah bisa jalan.
   ===================================================================== */

async function mulai() {
  ikatEvent();
  mulaiPantauSesi_();

  /* Layar tunggu. Cepat di mode contoh, perlu waktu di mode database. */
  state.memuat = true;
  state.galatData = null;
  render();

  window.addEventListener('beforeunload', (ev) => {
    if (adaPerubahanDraftF3() || adaPerubahanBiayaBelumTersimpan_()) {
      ev.preventDefault();
      ev.returnValue = '';
    }
  });

  let dalamPemulihan = false;
  try {
    const tautan = bacaTautanAuth_();

    if (tautan.jenis === 'galat') {
      state.lupaSandi = {
        ...buatLupaSandiAwal_(),
        tahap: 'tautanKedaluwarsa',
        galat: 'Tautan untuk mengatur ulang kata sandi sudah kedaluwarsa atau pernah dipakai. Minta tautan baru untuk melanjutkan.'
      };
      bersihkanAlamatAuth_();
    } else if (tautan.jenis === 'pemulihan' || adaPenandaPemulihan_()) {
      dalamPemulihan = true;
      const sesi = await api.auth.sesiPemulihan();
      if (sesi) {
        simpanPenandaPemulihan_();
        bersihkanAlamatAuth_();
        state.lupaSandi = {
          ...buatLupaSandiAwal_(),
          tahap: 'ubah',
          pengguna: sesi.username || ''
        };
      } else {
        hapusPenandaPemulihan_();
        bersihkanAlamatAuth_();
        state.lupaSandi = {
          ...buatLupaSandiAwal_(),
          tahap: 'tautanKedaluwarsa',
          galat: 'Tautan untuk mengatur ulang kata sandi sudah tidak berlaku. Minta tautan baru untuk melanjutkan.'
        };
      }
    } else {
      const sesi = await api.auth.sesiAktif();

      if (sesi && sesi.username && waktuSesiSudahHabis_(sesi.username)) {
        /* Waktu diam sudah lewat sejak halaman terakhir ditutup. Jangan
           biarkan token yang masih tersimpan membuat aplikasi masuk sendiri. */
        await api.auth.logout();
        state.lupaSandi = { ...buatLupaSandiAwal_(), pesan: 'Sesi berakhir karena tidak ada aktivitas. Silakan masuk lagi.' };
      } else if (sesi && sesi.username) {
        state.masuk = true;
        state.pengguna = sesi.username;
        state.layar = 'F2';

        await muatData();
        if (state.masuk) mulaiSisaWaktuSesi_();
      }
    }
  } catch (err) {
    if (dalamPemulihan) {
      hapusPenandaPemulihan_();
      state.lupaSandi = {
        ...buatLupaSandiAwal_(),
        tahap: 'tautanKedaluwarsa',
        galat: 'Tautan belum bisa diperiksa. Periksa koneksi internet, lalu minta tautan baru.'
      };
    } else {
      state.galatData = err && err.message ? err.message : 'Gagal menyiapkan aplikasi.';
    }
    console.error('[TechCare] mulai gagal:', err);
  } finally {
    state.memuat = false;
    render();
  }

  if (state.masuk && state.pengguna && !state.galatData) {
    tawarkanDrafF3Tersimpan_(state.pengguna);
  }

  /* Handle debug di Console browser. Berguna saat demo: buka Console,
     ketik __TC__.state untuk melihat isi data saat itu. */
  window.__TC__ = {
    state, api, go, render, muatData, bukaTiket, simpanPesanan, aksiStatus,
    bukaModal, bukaModalKeluar, tutupModal, kirimWA, keluar,
    simpanEditModal, renderUlangRiwayat
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { mulai(); });
} else {
  mulai();
}
