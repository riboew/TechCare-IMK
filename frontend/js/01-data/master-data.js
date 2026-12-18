'use strict';

/* =====================================================================
   constants/masterData.js — Data Master Toko & Opsi Dropdown
   Sumber kebenaran: PRD-TechCare-v2.1.md
   ===================================================================== */

/* ---------- Identitas toko (PRD v2.1 §4 F6) ---------- */
const STORE = {
  nama: 'TechCare',
  namaLengkap: 'TechCare Electronics',
  singkat: 'TC Electronics',
  alamat: 'Jl. Margonda Raya No. 214, Beji, Depok 16424',
  kontak: '021-7788 1234 · 0812-9000 1234',
  garansi:
    'Garansi pengerjaan berlaku 14 hari sejak tanggal pengambilan dan hanya ' +
    'mencakup kerusakan yang tertulis pada keluhan di atas. Kerusakan lain ' +
    'atau sebab dari pengguna (jatuh, air, modifikasi) tidak termasuk garansi. ' +
    'Simpan kuitansi ini sebagai bukti klaim.'
};

/* ---------- Kategori perangkat (§4 F3 Kelompok 2) ---------- */
const KATEGORI_PERANGKAT = ['Laptop', 'Smartphone', 'Tablet', 'Lainnya'];

/* ---------- Kategori keperluan (§4 F3 Kelompok 3) ---------- */
const KATEGORI_KEPERLUAN = [
  'Ganti / Beli Sparepart',
  'Instalasi Software / OS',
  'Perbaikan Hardware / Mesin',
  'Pembersihan / Perawatan',
  'Lainnya'
];

/* ---------- Merk & model bawaan per KATEGORI (§4 F3) ---------- */
const PERANGKAT = {
  'Laptop': {
    'Asus':   ['TUF Gaming FX505', 'ROG Strix G15', 'VivoBook A412', 'ZenBook UX430'],
    'Acer':   ['Aspire 3 A315', 'Aspire 5 A514', 'Nitro 5 AN515', 'Swift 3 SF314', 'Predator Helios 300'],
    'Lenovo': ['IdeaPad 3', 'IdeaPad Slim 5', 'ThinkPad T480', 'Legion 5 Pro', 'V15 G2'],
    'HP':     ['Pavilion 14', 'Pavilion 15', 'Victus 15', 'EliteBook 840 G6', 'Notebook 240 G8'],
    'Dell':   ['Latitude 3410', 'Inspiron 15 3511', 'Vostro 3400', 'XPS 13 9370', 'G15 5511'],
    'Apple':  ['MacBook Air M1', 'MacBook Air M2', 'MacBook Pro 13"'],
    'MSI':    ['Modern 14', 'GF63 Thin', 'Katana GF66']
  },

  'Smartphone': {
    'Apple':   ['iPhone 13', 'iPhone 14', 'iPhone 11'],
    'Samsung': ['Galaxy A54', 'Galaxy S21', 'Galaxy A14', 'Galaxy Note20', 'Galaxy S23'],
    'Xiaomi':  ['Redmi Note 12', 'Redmi 10', 'Poco X5', 'Mi 11 Lite'],
    'Oppo':    ['Reno 8', 'A17', 'A78'],
    'Vivo':    ['Y27', 'V27e', 'Y16'],
    'Realme':  ['C55', 'Narzo 50', '9 Pro']
  },

  'Tablet': {
    'Apple':   ['iPad Air 4', 'iPad Air 5', 'iPad 9', 'iPad Pro 11'],
    'Samsung': ['Galaxy Tab S7', 'Galaxy Tab A8', 'Galaxy Tab S6 Lite'],
    'Xiaomi':  ['Redmi Pad SE', 'Xiaomi Pad 6'],
    'Lenovo':  ['Tab M10', 'Tab P11']
  },

  'Lainnya': {}
};

/* Merk yang muncul di dropdown untuk satu kategori */
function daftarMerk(kategori) {
  const peta = PERANGKAT[kategori];
  return peta ? Object.keys(peta) : [];
}

/* Opsi tambahan dropdown */
const OPSI_LAINNYA = 'Lainnya…';

/* ---------- Alasan pembatalan (§5.3 Modal C) ---------- */
const ALASAN_BATAL = [
  'Pelanggan menolak biaya',
  'Sparepart tidak tersedia',
  'Pelanggan membatalkan sendiri',
  'Unit tidak bisa diperbaiki',
  OPSI_LAINNYA
];

/* ---------- Teks panduan di layar (§17.3) ---------- */
const TEKS = {
  placeholderCatatan:
    'PIN atau pola layar, kelengkapan unit (charger, tas, kartu), lecet atau dent bodi, ' +
    'permintaan khusus pelanggan, dan lain-lain.',
  hintCatatan:
    'Contoh yang biasa dicatat: PIN/pola, kelengkapan, kondisi bodi, atau permintaan khusus ' +
    `(maksimal ${BATAS.catatan} karakter).`,
  f2Sub: 'Antrean diurutkan dari unit yang paling perlu ditangani lebih dulu.',
  f3Sub: 'Isi saat pelanggan masih di meja.',
  f5Hint: 'Total dihitung otomatis. Klik di luar kolom biaya untuk merapikan angkanya.',
  f6Hint: 'Tunjukkan atau kirim kuitansi ini ke pelanggan.',
  f6Arsip: 'Tiket ini sudah ditutup dan tersimpan di Riwayat Selesai.',
  f6Batal: 'Tiket ini dibatalkan. Unit dikembalikan tanpa pengerjaan.',
  f7Sub: 'Arsip tiket yang sudah diambil atau dibatalkan.',
  catatanKosong: 'Belum ada catatan untuk unit ini.',
  terkunci: 'Data terkunci sejak pengerjaan dimulai.',
  terkunciBiaya: 'Rincian biaya terkunci sejak tagihan atau kuitansi terbit.'
};
