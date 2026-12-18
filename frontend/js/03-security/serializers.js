'use strict';

/* =====================================================================
   security/serializers.js — Normalisasi Data (DTO Builder)
   ===================================================================== */
function gabungAlasan(pilihan, teksBebas) {
  const p = String(pilihan || '').trim();
  const t = String(teksBebas || '').trim();
  if (!p) return t;
  if (p === (typeof OPSI_LAINNYA !== 'undefined' ? OPSI_LAINNYA : 'Lainnya…')) return t;
  if (p === 'Lainnya') return t;
  return t ? `${p}: ${t}` : p;
}

function serializeDraftTiket(d) {
  if (!d) return null;

  const adaDaftar = typeof adaDaftarMerk === 'function' ? adaDaftarMerk(d.kategori) : true;
  const opsiLain = typeof OPSI_LAINNYA !== 'undefined' ? OPSI_LAINNYA : 'Lainnya…';
  const isMerkManual = !adaDaftar || d.merk === opsiLain;
  const isModelManual = !adaDaftar || d.merk === opsiLain || d.model === opsiLain;

  const merkFinal = isMerkManual ? (d.merkManual || '') : (d.merk || '');
  const modelFinal = isModelManual ? (d.modelManual || '') : (d.model || '');
  const finalKategori = d.kategori === 'Lainnya' ? (d.kategoriLain || '') : (d.kategori || '');

  const nama = String(d.nama || '').trim();
  const wa = String(d.wa || '').trim();
  const seri = String(d.seri || '').trim();
  const catatan = String(d.catatan || '').trim();

  return {
    pelanggan: nama.slice(0, BATAS.nama),
    wa: wa.slice(0, BATAS.wa),
    kategori: finalKategori.trim().slice(0, BATAS.kategoriLain),
    merk: merkFinal.trim().slice(0, BATAS.merkManual),
    model: modelFinal.trim().slice(0, BATAS.modelManual),
    seri: seri ? seri.slice(0, BATAS.seri) : null,
    keperluan: String(d.keperluan || '').trim(),
    masalah: String(d.masalah || '').trim().slice(0, BATAS.masalah),
    catatan: catatan ? catatan.slice(0, BATAS.catatan) : null
  };
}

function serializeItems(items) {
  if (!Array.isArray(items)) return [];
  const batas = (typeof BATAS !== 'undefined' && BATAS.maxItemBiaya) ? BATAS.maxItemBiaya : 10;
  const batasItem = (typeof BATAS !== 'undefined' && BATAS.item) ? BATAS.item : 30;

  return items
    .map(it => ({
      jenis: it && it.jenis === 'Jasa' ? 'Jasa' : 'Sparepart',
      nama: String((it && it.nama) || '').trim().slice(0, batasItem),
      harga: typeof parseHarga === 'function' ? parseHarga(it && it.harga) : Number(it && it.harga) || 0
    }))
    .filter(it => it.nama.length > 0 || it.harga > 0)
    .slice(0, batas);
}

function serializeAlasanBatal(alasanPilih, alasanTeks) {
  const gabung = gabungAlasan(alasanPilih, alasanTeks);
  const batas = (typeof BATAS !== 'undefined' && BATAS.alasanBatal) ? BATAS.alasanBatal : 100;
  return String(gabung || '').trim().slice(0, batas);
}
