'use strict';

/* =====================================================================
   draf-pemulihan.js - Simpan dan pulihkan draf F3 saat sesi berakhir

   Draf hanya disimpan sementara di browser ini, dikunci ke akun yang
   sedang masuk, dan dibuang setelah dipulihkan atau setelah 24 jam.
   Tidak ada token atau kata sandi yang ikut disimpan.
   ===================================================================== */

const KUNCI_DRAF_F3 = 'techcare:draf-f3:';
const UMUR_DRAF_F3 = 24 * 60 * 60 * 1000;
let _drafF3Memori = null;

function pemilikDrafF3_(nama) {
  return String(nama || '').trim().toLowerCase();
}

function kunciDrafF3_(nama) {
  return KUNCI_DRAF_F3 + pemilikDrafF3_(nama);
}

function salinDrafF3_(d) {
  if (!d || typeof d !== 'object') return null;
  const kosong = draftKosong();
  const batas = {
    nama: BATAS.nama,
    wa: BATAS.wa,
    kategori: 20,
    kategoriLain: BATAS.kategoriLain,
    merk: 100,
    merkManual: BATAS.merkManual,
    model: 100,
    modelManual: BATAS.modelManual,
    seri: BATAS.seri,
    keperluan: 80,
    masalah: BATAS.masalah,
    catatan: BATAS.catatan
  };
  const hasil = {};
  Object.keys(batas).forEach((k) => {
    hasil[k] = typeof d[k] === 'string' ? d[k].slice(0, batas[k]) : kosong[k];
  });
  if (!KATEGORI_PERANGKAT.includes(hasil.kategori)) hasil.kategori = kosong.kategori;
  if (!KATEGORI_KEPERLUAN.includes(hasil.keperluan)) hasil.keperluan = '';
  return hasil;
}

function drafF3Berisi_(d) {
  if (!d || typeof d !== 'object') return false;
  const kosong = draftKosong();
  return Object.keys(kosong).some((k) => {
    if (k === 'error') return false;
    return (typeof d[k] === 'string' ? d[k] : '') !== kosong[k];
  });
}

function hapusDrafF3Tersimpan_(nama) {
  const pemilik = pemilikDrafF3_(nama);
  if (!pemilik) return;
  try { window.localStorage.removeItem(kunciDrafF3_(pemilik)); } catch (e) { /* abaikan */ }
  if (_drafF3Memori && _drafF3Memori.pemilik === pemilik) _drafF3Memori = null;
}

/* Dipanggil sebelum logout karena sesi habis. Mengembalikan 'lokal' bila
   tersimpan melewati tutup tab, 'memori' bila penyimpanan browser diblokir. */
function simpanDrafF3SebelumKeluar_() {
  const pemilik = pemilikDrafF3_(state.pengguna);
  if (!pemilik || state.layar !== 'F3' || !drafF3Berisi_(state.draft)) return null;

  const draf = salinDrafF3_(state.draft);
  if (!draf) return null;
  const isi = { versi: 1, pemilik, disimpan: Date.now(), draf };
  try {
    window.localStorage.setItem(kunciDrafF3_(pemilik), JSON.stringify(isi));
    _drafF3Memori = null;
    return 'lokal';
  } catch (e) {
    _drafF3Memori = isi;
    return 'memori';
  }
}

function bacaDrafF3Tersimpan_(nama) {
  const pemilik = pemilikDrafF3_(nama);
  if (!pemilik) return null;

  let isi = _drafF3Memori && _drafF3Memori.pemilik === pemilik ? _drafF3Memori : null;
  if (!isi) {
    try {
      const mentah = window.localStorage.getItem(kunciDrafF3_(pemilik));
      if (!mentah) return null;
      isi = JSON.parse(mentah);
    } catch (e) {
      hapusDrafF3Tersimpan_(nama);
      return null;
    }
  }

  const umur = Date.now() - Number(isi && isi.disimpan);
  const rusak = !isi || isi.versi !== 1 || isi.pemilik !== pemilik ||
    !Number.isFinite(umur) || umur < 0 || umur > UMUR_DRAF_F3;
  const draf = rusak ? null : salinDrafF3_(isi.draf);
  if (!draf || !drafF3Berisi_(draf)) {
    hapusDrafF3Tersimpan_(nama);
    return null;
  }
  return draf;
}

/* Hanya tawarkan setelah login berhasil dan data selesai dimuat. */
function tawarkanDrafF3Tersimpan_(nama) {
  if (!state.masuk || state.memuat || state.galatData) return false;
  if (!nama || pemilikDrafF3_(nama) !== pemilikDrafF3_(state.pengguna)) return false;

  const draf = bacaDrafF3Tersimpan_(nama);
  if (!draf) return false;
  hapusDrafF3Tersimpan_(nama);

  const pulihkan = window.confirm(
    'Ada draf Catat Pesanan Baru yang belum dikirim dari sesi sebelumnya. ' +
    'Pulihkan isiannya? Jika tidak, draf akan dibuang.'
  );
  if (!pulihkan) {
    toast('Draf Catat Pesanan Baru tidak dipulihkan.', 'info');
    return false;
  }

  state.draft = { ...draf, error: {} };
  go('F3');
  toast('Draf Catat Pesanan Baru dipulihkan. Periksa lagi sebelum menyimpan.', 'ok');
  return true;
}
