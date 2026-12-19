'use strict';

/* =====================================================================
   state.js - State global aplikasi dan pemuatan data awal
   =====================================================================

   ATURAN YANG DIJAGA FILE INI:

   1. File ini TIDAK membaca data contoh. Semua data masuk lewat api.js.
      Dulu muatData() membaca TIKET_DUMMY langsung — itu yang membuat
      mode database selalu kosong. Sekarang tidak bisa lagi.

   2. muatData() selalu async. Pemanggil wajib await.

   3. Hasil perubahan dari api.js dimasukkan kembali ke state lewat
      gantiTiketLokal(). Jadi layar selalu menampilkan data yang baru
      dikembalikan database, bukan tebakan aplikasi.
   ===================================================================== */

const state = {
  layar: 'F1',
  masuk: false,
  sedangMemproses: false,

  /* Dua penanda baru untuk mode async */
  memuat: true,        // true = layar sedang menunggu data
  galatData: null,     // berisi pesan kalau pemuatan gagal

  pengguna: null,
  tiketId: null,
  asal: null,
  cari: '',
  filter: null,
  filterKategori: null,
  pageF2: 1,
  cariRiwayat: '',
  pageF7: 1,
  sidebarTutup: false,
  sidebarMobileTerbuka: false,
  filterRiwayat: {
    tahun: '',
    bulan: '',
    tanggal: '',
    status: 'semua'
  },
  sensorCatatanTampil: false,
  barisKonfirmasiHapus: null,
  draft: null,
  lupaSandi: {
    tahap: 'masuk',
    pengguna: '',
    sandi: '',
    ulangi: '',
    galat: null,
    galatField: {},
    memproses: false,
    pesan: null
  },
  modal: null,
  modalFokusAsal: null,
  modalMetode: 'Tunai',
  modalDraft: null,
  audit: null,
  /* Satu-satunya modal yang tetap boleh tampil di layar Login. */
  modalSesi: null,
  tiket: []
};

/* ---------------------------------------------------------------------
   Memuat seluruh tiket dari lapisan layanan.

   Tidak melempar galat ke pemanggil. Kalau gagal, daftar dikosongkan dan
   pesannya disimpan di state.galatData supaya layar bisa menampilkan
   pemberitahuan, bukan layar putih.
   --------------------------------------------------------------------- */
async function muatData() {
  try {
    state.tiket = await api.tiket.getAll();
    state.galatData = null;
  } catch (err) {
    state.tiket = [];
    state.galatData = err && err.message ? err.message : 'Gagal memuat data.';
    console.error('[TechCare] muatData gagal:', err);
  }
}

/* ---------------------------------------------------------------------
   Memasukkan hasil perubahan ke dalam daftar di layar.

   Dipanggil setiap kali api.js mengembalikan tiket yang sudah berubah.
   Kalau tiketnya belum ada (baru dibuat), ditaruh paling atas supaya
   langsung terlihat di antrean.
   --------------------------------------------------------------------- */
function gantiTiketLokal(tiket) {
  if (!tiket || !tiket.id) return;

  const posisi = state.tiket.findIndex(t => t.id === tiket.id);
  if (posisi >= 0) {
    state.tiket[posisi] = tiket;
  } else {
    state.tiket.unshift(tiket);
  }
}

/* Hapus satu tiket dari daftar layar (dipakai saat keluar akun). */
function kosongkanTiket() {
  state.tiket = [];
  state.galatData = null;
}

function tiketById(id) {
  return state.tiket.find(t => t.id === id) || null;
}

function tiketAktif_() {
  return state.tiketId ? tiketById(state.tiketId) : null;
}
