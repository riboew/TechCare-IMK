'use strict';

/* =====================================================================
   constants/status.js — Status Tiket & Urutan Kartu (§3.1 & §4 F2)
   ===================================================================== */
const STATUS = {
  1: { id: 1, kode: 'PEMERIKSAAN',  label: 'Pemeriksaan',            dokumen: 'Tanda terima',        aktif: true,  urutan: 4 },
  2: { id: 2, kode: 'MENUNGGU',     label: 'Menunggu Konfirmasi',    dokumen: 'Estimasi biaya',      aktif: true,  urutan: 2 },
  3: { id: 3, kode: 'DIKERJAKAN',   label: 'Sedang Dikerjakan',      dokumen: 'Estimasi biaya (terkunci)', aktif: true, urutan: 3 },
  4: { id: 4, kode: 'SIAP_DIAMBIL', label: 'Siap Diambil',           dokumen: 'Kwitansi',            aktif: true,  urutan: 1 },
  5: { id: 5, kode: 'SUDAH_DIAMBIL',label: 'Sudah Diambil',          dokumen: 'Kwitansi (arsip)',    aktif: false, urutan: 5 },
  6: { id: 6, kode: 'DIBATALKAN',   label: 'Dibatalkan',             dokumen: 'Tanda terima (arsip)',aktif: false, urutan: 6 }
};

/* Urutan kartu di F2: berdasarkan kebutuhan tindakan, BUKAN tanggal (§4 F2).
   Siap Diambil dulu karena pelanggan mungkin sudah menunggu. */
const URUTAN_KARTU = [4, 2, 3, 1];
