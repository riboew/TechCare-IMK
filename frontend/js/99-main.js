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

  /* Layar tunggu. Cepat di mode contoh, perlu waktu di mode database. */
  state.memuat = true;
  state.galatData = null;
  render();

  window.addEventListener('beforeunload', (ev) => {
    if (adaPerubahanDraftF3()) {
      ev.preventDefault();
      ev.returnValue = '';
    }
  });

  try {
    const sesi = await api.auth.sesiAktif();

    if (sesi && sesi.username) {
      state.masuk = true;
      state.pengguna = sesi.username;
      state.layar = 'F2';

      await muatData();
    }
  } catch (err) {
    state.galatData = err && err.message ? err.message : 'Gagal menyiapkan aplikasi.';
    console.error('[TechCare] mulai gagal:', err);
  } finally {
    state.memuat = false;
    render();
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