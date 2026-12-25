'use strict';

/* =====================================================================
   events.js - Pemasang seluruh event aplikasi

   File ini sengaja tipis. Tugasnya cuma satu: memasang satu pendengar
   klik, lalu meneruskan ke penangan yang sesuai. Urutan pemanggilan
   di bawah mengikuti urutan aslinya, jadi tidak ada perubahan perilaku.

   Mau ubah reaksi sebuah tombol? Buka file penangan yang cocok:
     Tombol menu / sidebar / keluar  -> events-klik-kerangka.js
     Layar Pesanan Aktif (F2)        -> events-klik-antrean.js
     Layar Riwayat (F7)              -> events-klik-riwayat.js
     Tombol di dalam modal           -> events-klik-modal.js
     Form Catat Pesanan (F3)         -> events-klik-form.js
     Aksi status & baris biaya       -> events-klik-biaya.js
     Layar Login (F1)                -> events-klik-login.js
     Ketik / pilih / Enter / Esc     -> events-lain.js
   ===================================================================== */

function ikatEvent() {
  document.addEventListener('click', (ev) => {
    const target = ev.target;
    /* Saat request berjalan, seluruh klik ditahan di satu pintu. Ini juga
       mencegah handler mengubah filter/pencarian sebelum router menolak go(). */
    if (state.sedangMemproses) return;

    if (klikKerangka(target, ev)) return;
    if (klikAntrean(target, ev)) return;
    if (klikRiwayat(target, ev)) return;
    if (klikModal(target, ev)) return;
    if (klikForm(target, ev)) return;
    if (klikBiaya(target, ev)) return;
    if (klikLogin(target, ev)) return;
  });

  ikatEventLain();
}
