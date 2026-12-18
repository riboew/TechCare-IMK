'use strict';

/* =====================================================================
   utils/currency.js — Format Uang & Perhitungan Biaya
   ===================================================================== */
function formatRupiah(nilai) {
  const n = Math.trunc(Number(nilai) || 0);
  return 'Rp ' + n.toLocaleString('id-ID');
}

function parseHarga(teks) {
  if (teks === null || teks === undefined) return 0;
  const bersih = String(teks).replace(/[^\d]/g, '');
  if (bersih === '') return 0;
  let n = parseInt(bersih, 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  if (typeof BATAS !== 'undefined' && BATAS.hargaMaks && n > BATAS.hargaMaks) {
    n = BATAS.hargaMaks;
  }
  return n;
}

function hitungTotal(items) {
  let sparepart = 0;
  let jasa = 0;
  for (const it of items || []) {
    const h = Number(it.harga) || 0;
    if (it.jenis === 'Jasa') jasa += h;
    else sparepart += h;
  }
  return { sparepart, jasa, total: sparepart + jasa, jumlahBaris: (items || []).length };
}
