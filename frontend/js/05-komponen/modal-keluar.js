'use strict';

/* =====================================================================
   modal-keluar.js - Modal Konfirmasi Keluar
   ===================================================================== */

function gambarModalKeluar(box, layer) {
    const biayaBelumTersimpan = adaPerubahanBiayaBelumTersimpan_();
    layer.hidden = false;
    box.classList.remove('modal--lebar', 'modal--aksen-hijau', 'modal--aksen-merah', 'modal--aksen-netral');
    box.classList.add('modal--aksen-brand');
    box.innerHTML = `
      <div class="modal-body">
        <h2 id="modal-title">Konfirmasi Keluar</h2>
        <p>${biayaBelumTersimpan
          ? 'Ada rincian biaya yang belum tersimpan. Aplikasi akan mencoba menyimpannya sebelum keluar. Kalau gagal, Anda tetap masuk agar perubahan tidak hilang.'
          : 'Mau keluar sekarang? Semua data tersimpan aman.'}</p>
      </div>
      <div class="modal-foot">
        <button class="btn" data-modal-tutup type="button" data-testid="btn-batal-keluar" data-modal-fokus>Batal</button>
        <button class="btn btn--danger" data-modal-aksi="keluar" type="button" data-testid="btn-konfirmasi-keluar">Ya, Keluar</button>
      </div>`;
}
