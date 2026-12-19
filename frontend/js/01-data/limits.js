'use strict';

/* =====================================================================
   constants/limits.js — Batasan Karakter & Input TechCare (§6.5)
   ===================================================================== */
const BATAS = {
  /* Sesi berakhir setelah selama ini tanpa gerakan mouse atau scroll.
     Ada peringatan selama BATAS.Peringatan sebelum akhirnya keluar. */
  Waktu: 30 * 60 * 1000,
  Peringatan: 2 * 60 * 1000,

  username: 8,
  /* Password bukan isian yang dipotong demi rapi, tapi demi keamanan.
     Batas atas 8 karakter justru MELEMAHKAN akun. 64 dipakai sebagai
     pengaman teknis saja (bukan aturan bisnis). */
  password: 64,
  /* Kata sandi baru wajib sedikit lebih panjang daripada batas minimum Supabase. */
  sandiBaruMin: 8,
  nama: 40,
  wa: 15,
  seri: 10,
  merkManual: 15,
  modelManual: 15,
  kategoriLain: 30,
  masalah: 200,
  catatan: 150,
  item: 30,
  alasanBatal: 100,
  cari: 100,
  hargaMaks: 999999999,
  maxItemBiaya: 10
};
