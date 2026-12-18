'use strict';

/* =====================================================================
   utils/dateTime.js — Format Waktu & Generator Nomor Tiket (§6.1 & §6.6)
   ===================================================================== */
function pad(n, lebar) {
  return String(n).padStart(lebar, '0');
}

/* kodeTanggal() dan buatNomorTiket() sudah dihapus.
   Keduanya membuat nomor tiket di browser, untuk mode contoh.
   Sekarang nomor tiket dibuat database (DEFAULT kolom id, lihat
   database/migrations/002_fungsi.sql), jadi tidak ada dua tempat
   yang bisa menghasilkan nomor berbeda. */

const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function formatTanggal(d) {
  const t = d instanceof Date ? d : new Date(d);
  return `${t.getDate()} ${NAMA_BULAN[t.getMonth()]} ${t.getFullYear()}`;
}

function formatJam(d) {
  const t = d instanceof Date ? d : new Date(d);
  return `${pad(t.getHours(), 2)}:${pad(t.getMinutes(), 2)}`;
}

function formatTanggalJam(d) {
  return `${formatTanggal(d)} · ${formatJam(d)}`;
}
