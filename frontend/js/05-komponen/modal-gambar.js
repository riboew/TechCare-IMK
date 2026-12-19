'use strict';

/* =====================================================================
   modal-gambar.js - Menentukan modal mana yang digambar

   File ini hanya memilih. Isi tiap modal ada di file masing-masing:
     modal-keluar.js      -> konfirmasi keluar
     modal-filter.js      -> filter kategori dan filter periode
     modal-konfirmasi.js  -> konfirmasi pesanan, A, B, C, E
     modal-edit.js        -> edit data tiket (D)
     modal-dokumen.js     -> pratinjau tanda terima
   ===================================================================== */

function gambarModal() {
  const layer = $('#modal-layer');
  const box = $('#modal-box');
  if (!layer || !box) return;

  if (!state.modal && sesiSedangPeringatan_()) {
    gambarModalSesiHabis_(box, layer);
    return;
  }
  if (!state.modal && state.modalSesi) {
    state.modalSesi = null;
    document.body.classList.remove('modal-terbuka');
  }

  if (!state.modal) {
    layer.hidden = true;
    box.innerHTML = '';
    box.classList.remove('modal--lebar');
    document.body.classList.remove('modal-terbuka');
    return;
  }

  if (state.modalSesi) state.modalSesi = null;
  document.body.classList.add('modal-terbuka');

  const jenis = state.modal.jenis;

  box.classList.remove('modal--lebar', 'modal--aksen-brand', 'modal--aksen-hijau', 'modal--aksen-merah', 'modal--aksen-netral');

  /* Kelompok modal yang tidak membutuhkan data tiket. */
  const tanpaTiket = {
    'KELUAR': gambarModalKeluar,
    'LOGOUT': gambarModalKeluar,
    'FILTER_KATEGORI': gambarModalFilterKategori,
    'FILTER_RIWAYAT': gambarModalFilterRiwayat,
    'KONFIRMASI_PESANAN': gambarModalKonfirmasiPesanan
  }[jenis];

  if (tanpaTiket) {
    tanpaTiket(box, layer);
    return;
  }

  const t = tiketById(state.modal.tiketId) || tiketAktif_();
  if (!t) { state.modal = null; layer.hidden = true; return; }

  const total = hitungTotal(t.items).total;
  box.classList.toggle('modal--lebar', jenis === 'D' || jenis === 'TANDA_TERIMA');
  box.classList.toggle('modal--aksen-brand', jenis === 'A' || jenis === 'B' || jenis === 'E' || jenis === 'TANDA_TERIMA');
  box.classList.toggle('modal--aksen-hijau', false);
  box.classList.toggle('modal--aksen-merah', jenis === 'C');
  box.classList.toggle('modal--aksen-netral', jenis === 'D');

  /* Kelompok modal yang membutuhkan data tiket. */
  const denganTiket = {
    'TANDA_TERIMA': gambarModalTandaTerima,
    'A': gambarModalA,
    'B': gambarModalB,
    'C': gambarModalC,
    'D': gambarModalD,
    'E': gambarModalE
  }[jenis];

  if (denganTiket) denganTiket(box, layer, t, total);

  layer.hidden = false;
}
