'use strict';

/* =====================================================================
   services/workflow.js — Aturan Bisnis, Alur Servis & Validasi
   ===================================================================== */

/* ---------- 1. Aturan Edit per Status (§3.4) ---------- */
function dataTerkunci(status) {
  return Number(status) >= 3;
}

function barisBisaDiedit(status) {
  const s = Number(status);
  return s === 1 || s === 2;
}

function bisaDibatalkan(status) {
  const s = Number(status);
  return s === 1 || s === 2 || s === 3;
}

/* ---------- 2. Transisi Status (§3.2 + §3.3) ---------- */
const AKSI = {
  AJUKAN: 'AJUKAN',
  MULAI: 'MULAI',
  TERBITKAN: 'TERBITKAN',
  SERAHKAN: 'SERAHKAN',
  BATALKAN: 'BATALKAN',
  KEMBALI: 'KEMBALI'
};

const PETA_TRANSISI = {
  [AKSI.AJUKAN]:   { dari: [1], ke: 2 },
  [AKSI.MULAI]:    { dari: [2], ke: 3 },
  [AKSI.TERBITKAN]:{ dari: [3], ke: 4 },
  [AKSI.SERAHKAN]: { dari: [4], ke: 5 },
  [AKSI.BATALKAN]: { dari: [1, 2, 3], ke: 6 },
  [AKSI.KEMBALI]:  { dari: [2], ke: 1 }
};

function cekAksi(aksi, tiket) {
  const aturan = PETA_TRANSISI[aksi];
  if (!aturan) return { boleh: false, alasan: 'Aksi tidak dikenal.' };
  const status = Number(tiket && tiket.status);
  if (!aturan.dari.includes(status)) {
    if (status === 4 && aksi === AKSI.BATALKAN) {
      return { boleh: false, alasan: 'Kwitansi sudah terbit. Servis tidak bisa dibatalkan lagi.', kode: 'TERBIT' };
    }
    if (status === 4 && aksi === AKSI.TERBITKAN) {
      return { boleh: false, alasan: 'Billing sudah terbit. Rincian terkunci.', kode: 'TERBIT' };
    }
    if (status === 5) return { boleh: false, alasan: 'Tiket sudah selesai dan diarsipkan.', kode: 'FINAL' };
    if (status === 6) return { boleh: false, alasan: 'Tiket sudah dibatalkan.', kode: 'FINAL' };
    return { boleh: false, alasan: `Aksi ini tidak tersedia di status ${(STATUS[status] || {}).label || status}.` };
  }
  const items = (tiket && tiket.items) || [];

  if (aksi === AKSI.AJUKAN) {
    const adaBerharga = items.some(it => (Number(it.harga) || 0) > 0);
    if (!adaBerharga) return { boleh: false, alasan: 'Tambahkan minimal satu baris biaya dulu.', kode: 'KOSONG' };
  }
  if (aksi === AKSI.TERBITKAN) {
    if (hitungTotal(items).total <= 0) return { boleh: false, alasan: 'Total biaya masih Rp 0.', kode: 'TOTAL_NOL' };
  }
  return { boleh: true };
}

function terapkanAksi(tiket, aksi, opsi) {
  const cek = cekAksi(aksi, tiket);
  if (!cek.boleh) return cek;
  const o = opsi || {};
  const sekarang = o.pada instanceof Date ? o.pada : new Date();
  tiket.status = PETA_TRANSISI[aksi].ke;
  tiket.log.push({ status: tiket.status, pada: sekarang });

  if (aksi === AKSI.SERAHKAN) {
    tiket.pembayaran = { metode: o.metode || 'Tunai', pada: sekarang };
  }
  if (aksi === AKSI.BATALKAN) {
    tiket.alasanBatal = (o.alasan || '').trim() || null;
    tiket.alasanKode = (o.alasanKode || '').trim() || null;
    tiket.pembayaran = null;
  }
  if (aksi === AKSI.KEMBALI) {
    tiket.pembayaran = null;
  }
  return { boleh: true, status: tiket.status };
}

/* Fungsi labelAksi() sudah dihapus.
   Dia memberi nama pada tiap perpindahan status ("Mulai Mengerjakan",
   dan seterusnya) untuk disimpan di riwayat. Label itu tidak dipakai
   layar mana pun — layar hanya butuh kapan status berubah — dan
   menyimpannya di database berarti menyimpan dua kali informasi yang
   sama: nomor status dan namanya. */

/* ---------- 3. Validasi Form & Alasan ---------- */
function validasiAlasan(teks) {
  if ((teks || '').length > BATAS.alasanBatal) {
    return { boleh: false, alasan: `Alasan pembatalan maksimal ${BATAS.alasanBatal} karakter.` };
  }
  return { boleh: true };
}

function validasiPesanan(data) {
  const e = {};
  const nama = (data.nama || '').trim();
  if (nama === '') e.nama = 'Nama pelanggan wajib diisi.';
  else if (nama.length < 2) e.nama = 'Nama pelanggan minimal 2 karakter.';

  const wa = (data.wa || '').trim();
  if (wa === '') e.wa = 'Nomor WhatsApp wajib diisi (minimal 10 digit).';
  else if (!waValid(wa)) e.wa = 'Nomor WhatsApp wajib diisi (minimal 10 digit).';

  const merk = (data.merk || '').trim();
  if (merk === '') e.merk = 'Merk wajib diisi.';

  const model = (data.model || '').trim();
  if (model === '') e.model = 'Model wajib diisi.';

  if (!data.keperluan) e.keperluan = 'Pilih kategori keperluan servis.';

  const masalah = (data.masalah || '').trim();
  if (masalah === '') e.masalah = 'Keterangan masalah wajib diisi.';
  else if (masalah.length < 3) e.masalah = 'Keterangan masalah minimal 3 karakter.';

  return e;
}

function adaError(err) {
  return Object.keys(err || {}).length > 0;
}

/* ---------- 4. Helper Dropdown Merk & Model ---------- */
function adaDaftarMerk(kategori) {
  return daftarMerk(kategori).length > 0;
}

function modelPerMerk(kategori) {
  const peta = PERANGKAT[kategori];
  if (!peta) return [];
  return Object.keys(peta).map(merk => ({ merk, model: peta[merk].slice() }));
}

function daftarModel(kategori, merk) {
  const peta = PERANGKAT[kategori];
  if (!peta || !merk) return [];
  const hasil = (peta[merk] || []).slice();
  hasil.push(OPSI_LAINNYA);
  return hasil;
}

function merkTanpaModel(kategori, merk) {
  const peta = PERANGKAT[kategori];
  if (!peta || !merk || merk === OPSI_LAINNYA) return false;
  return !Array.isArray(peta[merk]) || peta[merk].length === 0;
}

/* ---------- 5. Filter & Urutan Antrean (§4 F2, §4 F7) ---------- */
function tiketAktif(daftar) {
  return daftar.filter(t => STATUS[t.status] && STATUS[t.status].aktif);
}

function tiketRiwayat(daftar) {
  return daftar.filter(t => STATUS[t.status] && !STATUS[t.status].aktif);
}

function urutkanAntrean(daftar) {
  const bobot = s => (STATUS[s] ? STATUS[s].urutan : 99);
  return daftar.slice().sort((a, b) => {
    const d = bobot(a.status) - bobot(b.status);
    if (d !== 0) return d;
    return new Date(a.dibuatPada) - new Date(b.dibuatPada);
  });
}

function cocokCari(t, kata) {
  const q = String(kata || '').trim().toLowerCase();
  if (!q) return true;
  return [t.pelanggan, t.id, t.merk, t.model, t.kategori, t.keperluan]
    .some(nilai => String(nilai || '').toLowerCase().includes(q));
}

function filterStatus(daftar, status) {
  if (!status) return daftar;
  return daftar.filter(t => Number(t.status) === Number(status));
}

function ringkasan(daftar) {
  const aktif = tiketAktif(daftar);
  return {
    totalAktif: aktif.length,
    perluKonfirmasi: aktif.filter(t => t.status === 2).length,
    siapDiambil: aktif.filter(t => t.status === 4).length,
    selesai: tiketRiwayat(daftar).length
  };
}

function faseTiket(status) {
  const s = Number(status);
  if (s === 1) return 'pemeriksaan';           // F4
  if (s === 2 || s === 3) return 'biaya';      // F5
  return 'kwitansi';                           // F6
}

/* ---------- 6. (kosong) ----------
   Di sini dulu ada cekLogin() yang mencocokkan password ke akun contoh
   di browser. Sudah dihapus: akun hanya ada di database, dan satu-
   satunya yang berhak menilai benar/salah adalah api.auth.login(). */
