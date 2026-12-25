'use strict';

/* =====================================================================
   autosave-biaya.js - Simpan otomatis rincian biaya F5

   Simpan dilakukan setelah pengguna berhenti mengetik. Satu tiket hanya
   boleh punya satu permintaan berjalan; perubahan yang masuk selama
   permintaan itu menunggu giliran di permintaan berikutnya. Dengan begitu
   jawaban lama tidak pernah menimpa rincian yang lebih baru di database.
   ===================================================================== */

const JEDA_AUTOSAVE_BIAYA = 800;
const _catatanAutosaveBiaya = new Map();

function salinItemBiaya_(items) {
  return serializeItems(items).map(it => ({
    jenis: it.jenis,
    nama: it.nama,
    harga: it.harga
  }));
}

function siapkanAutosaveBiaya_(t) {
  if (!t || !t.id) return null;
  let catatan = _catatanAutosaveBiaya.get(t.id);
  if (!catatan) {
    catatan = {
      versi: 0,
      versiTersimpan: 0,
      snapshotTersimpan: salinItemBiaya_(t.items),
      status: 'siap',
      pesan: '',
      timer: null,
      janji: null,
      dihentikan: false
    };
    _catatanAutosaveBiaya.set(t.id, catatan);
  }
  return catatan;
}

function adaBiayaBelumTersimpan_(id) {
  const catatan = id ? _catatanAutosaveBiaya.get(id) : null;
  return Boolean(catatan && catatan.versi > catatan.versiTersimpan);
}

function adaPerubahanBiayaBelumTersimpan_() {
  return Array.from(_catatanAutosaveBiaya.values()).some(catatan => catatan.versi > catatan.versiTersimpan);
}

function teksStatusSimpanBiaya_(catatan) {
  if (catatan.pesan) return catatan.pesan;
  switch (catatan.status) {
    case 'menunggu':
    case 'menyimpan':
      return 'Menyimpan…';
    case 'tersimpan':
      return 'Tersimpan';
    case 'gagal':
      return 'Gagal menyimpan.';
    case 'tidakLengkap':
      return 'Lengkapi nama item agar rincian bisa disimpan.';
    default:
      return 'Simpan otomatis aktif';
  }
}

function isiStatusSimpanBiaya_(catatan) {
  const coba = catatan.status === 'gagal'
    ? ' <button type="button" class="btn btn--sm btn--ghost simpan-biaya__coba" data-coba-simpan-biaya>Coba lagi</button>'
    : '';
  return `<span class="simpan-biaya__teks">${esc(teksStatusSimpanBiaya_(catatan))}</span>${coba}`;
}

function htmlStatusSimpanBiaya_(t) {
  if (!t || !barisBisaDiedit(t.status)) return '';
  const catatan = siapkanAutosaveBiaya_(t);
  return `<div class="simpan-biaya" data-simpan-biaya data-status="${catatan.status}" aria-live="polite" aria-atomic="true">${isiStatusSimpanBiaya_(catatan)}</div>`;
}

function gambarStatusSimpanBiaya_(id, catatan) {
  if (_catatanAutosaveBiaya.get(id) !== catatan || state.tiketId !== id) return;
  const wadah = $('[data-simpan-biaya]');
  if (!wadah) return;
  wadah.setAttribute('data-status', catatan.status);
  wadah.innerHTML = isiStatusSimpanBiaya_(catatan);
}

function validasiDraftBiaya_(items) {
  if (!Array.isArray(items) || items.length > BATAS.maxItemBiaya) {
    return { boleh: false, pesan: 'Rincian biaya belum valid.' };
  }
  for (const it of items) {
    const nama = String((it && it.nama) || '').trim();
    if (!nama) {
      return { boleh: false, pesan: 'Lengkapi nama item agar rincian bisa disimpan.' };
    }
    if (nama.length > BATAS.item) {
      return { boleh: false, pesan: `Nama item maksimal ${BATAS.item} karakter.` };
    }
    const harga = it && it.harga;
    if (!Number.isInteger(harga) || harga < 0 || harga > BATAS.hargaMaks) {
      return { boleh: false, pesan: 'Harga item belum valid.' };
    }
  }
  return { boleh: true, pesan: '' };
}

async function jalankanSimpanBiaya_(id, catatan) {
  try {
    while (_catatanAutosaveBiaya.get(id) === catatan && !catatan.dihentikan) {
      const t = tiketById(id);
      if (!t) return { ok: false, pesan: 'Tiket tidak ditemukan. Rincian biaya belum tersimpan.' };
      if (!barisBisaDiedit(t.status)) {
        return { ok: false, pesan: 'Rincian biaya sudah terkunci dan tidak dapat disimpan.' };
      }

      const versi = catatan.versi;
      const cek = validasiDraftBiaya_(t.items);
      if (!cek.boleh) {
        if (catatan.versi === versi) {
          catatan.status = 'tidakLengkap';
          catatan.pesan = cek.pesan;
          gambarStatusSimpanBiaya_(id, catatan);
        }
        return { ok: false, pesan: cek.pesan };
      }
      const snapshot = salinItemBiaya_(t.items);
      if (JSON.stringify(snapshot) === JSON.stringify(catatan.snapshotTersimpan)) {
        catatan.versiTersimpan = versi;
        catatan.status = 'tersimpan';
        catatan.pesan = '';
        gambarStatusSimpanBiaya_(id, catatan);
        return { ok: true };
      }

      catatan.status = 'menyimpan';
      catatan.pesan = '';
      gambarStatusSimpanBiaya_(id, catatan);
      try {
        await api.tiket.saveItems(id, snapshot);
      } catch (err) {
        if (_catatanAutosaveBiaya.get(id) !== catatan) {
          return { ok: false, pesan: 'Penyimpanan dibatalkan.' };
        }
        if (catatan.dihentikan) {
          return { ok: false, pesan: 'Penyimpanan dibatalkan.' };
        }
        if (catatan.versi === versi) {
          catatan.status = 'gagal';
          catatan.pesan = 'Gagal menyimpan: ' + (err && err.message ? err.message : 'Periksa koneksi lalu coba lagi.');
          gambarStatusSimpanBiaya_(id, catatan);
          return { ok: false, pesan: catatan.pesan };
        }
        /* Masih ada perubahan lebih baru. Kesempatan berikutnya memakai
           snapshot terbaru, bukan mengulang snapshot lama yang gagal. */
        continue;
      }

      if (_catatanAutosaveBiaya.get(id) !== catatan) {
        return { ok: false, pesan: 'Penyimpanan dibatalkan.' };
      }
      catatan.snapshotTersimpan = snapshot;
      catatan.versiTersimpan = versi;
      if (catatan.dihentikan) {
        return { ok: false, pesan: 'Penyimpanan dibatalkan.' };
      }

      if (catatan.versi === versi) {
        catatan.status = 'tersimpan';
        catatan.pesan = '';
        gambarStatusSimpanBiaya_(id, catatan);
        return { ok: true };
      }
    }
    return { ok: false, pesan: 'Penyimpanan dibatalkan.' };
  } catch (err) {
    if (_catatanAutosaveBiaya.get(id) === catatan) {
      if (catatan.dihentikan) return { ok: false, pesan: 'Penyimpanan dibatalkan.' };
      catatan.status = 'gagal';
      catatan.pesan = 'Gagal menyimpan: ' + (err && err.message ? err.message : 'Periksa koneksi lalu coba lagi.');
      gambarStatusSimpanBiaya_(id, catatan);
    }
    return { ok: false, pesan: catatan.pesan };
  }
}

function simpanBiayaSekarang_(id) {
  const catatan = _catatanAutosaveBiaya.get(id);
  if (!catatan) return Promise.resolve({ ok: true });
  if (catatan.timer) {
    clearTimeout(catatan.timer);
    catatan.timer = null;
  }
  if (catatan.janji) return catatan.janji;

  let proses;
  proses = jalankanSimpanBiaya_(id, catatan).finally(() => {
    if (catatan.janji === proses) catatan.janji = null;
  });
  catatan.janji = proses;
  return proses;
}

function jadwalkanAutosaveBiaya_(id) {
  const catatan = _catatanAutosaveBiaya.get(id);
  if (!catatan || catatan.janji) return;
  if (catatan.timer) clearTimeout(catatan.timer);
  catatan.timer = setTimeout(() => {
    catatan.timer = null;
    simpanBiayaSekarang_(id);
  }, JEDA_AUTOSAVE_BIAYA);
}

/* Dipanggil hanya setelah isi t.items benar-benar diubah. */
function catatPerubahanBiaya_(t) {
  if (!t || !t.id || !barisBisaDiedit(t.status)) return;
  const catatan = siapkanAutosaveBiaya_(t);
  if (catatan.dihentikan) return;
  catatan.versi += 1;
  catatan.status = 'menunggu';
  catatan.pesan = '';
  gambarStatusSimpanBiaya_(t.id, catatan);
  /* Kalau ada permintaan berjalan, loop-nya akan mengambil versi baru ini.
     Kalau tidak, beri pengguna waktu berhenti mengetik lebih dulu. */
  jadwalkanAutosaveBiaya_(t.id);
}

function pastikanBiayaTersimpan_(id) {
  if (!adaBiayaBelumTersimpan_(id)) return Promise.resolve({ ok: true });
  return simpanBiayaSekarang_(id);
}

async function pastikanSemuaBiayaTersimpan_() {
  for (const [id, catatan] of Array.from(_catatanAutosaveBiaya.entries())) {
    if (catatan.versi > catatan.versiTersimpan) {
      const hasil = await pastikanBiayaTersimpan_(id);
      if (!hasil.ok) return hasil;
    }
  }
  return { ok: true };
}

function cobaSimpanBiaya_() {
  const t = tiketAktif_();
  const catatan = t ? _catatanAutosaveBiaya.get(t.id) : null;
  if (!t || !barisBisaDiedit(t.status) || !catatan || catatan.dihentikan ||
      !adaBiayaBelumTersimpan_(t.id)) return;
  simpanBiayaSekarang_(t.id);
}

/* Tahan antrean sebentar saat status akan dikunci atau dibatalkan. Tulis
   yang sudah terlanjur dikirim ditunggu lebih dulu supaya tidak balapan
   dengan perubahan status di database. Kalau aksinya gagal, antrean
   dilanjutkan lagi dengan draf yang masih ada. */
async function tahanAutosaveBiaya_(id) {
  const catatan = _catatanAutosaveBiaya.get(id);
  if (!catatan) return false;
  if (catatan.timer) {
    clearTimeout(catatan.timer);
    catatan.timer = null;
  }
  catatan.dihentikan = true;
  if (catatan.janji) {
    try { await catatan.janji; } catch (err) { /* hasilnya sudah dicatat di status */ }
  }
  if (_catatanAutosaveBiaya.get(id) === catatan &&
      catatan.versi === catatan.versiTersimpan) {
    catatan.status = 'tersimpan';
    catatan.pesan = '';
    gambarStatusSimpanBiaya_(id, catatan);
  }
  return true;
}

function lanjutkanAutosaveBiaya_(id) {
  const catatan = _catatanAutosaveBiaya.get(id);
  if (!catatan) return;
  catatan.dihentikan = false;
  if (catatan.versi > catatan.versiTersimpan) {
    catatan.status = 'menunggu';
    catatan.pesan = '';
    gambarStatusSimpanBiaya_(id, catatan);
    jadwalkanAutosaveBiaya_(id);
  }
}

/* Pengguna memilih meninggalkan halaman tanpa menunggu simpan berhasil.
   Hentikan antrean, tunggu permintaan yang sudah terlanjur dikirim, lalu
   kembalikan isi layar ke snapshot terakhir yang sudah diterima database. */
async function buangPerubahanBiaya_(id) {
  const catatan = _catatanAutosaveBiaya.get(id);
  if (!catatan) return false;
  if (catatan.timer) clearTimeout(catatan.timer);
  catatan.timer = null;
  catatan.dihentikan = true;
  if (catatan.janji) {
    try { await catatan.janji; } catch (err) { /* kegagalan tidak menghapus snapshot terakhir */ }
  }
  if (_catatanAutosaveBiaya.get(id) !== catatan) return false;
  const t = tiketById(id);
  if (t) {
    t.items = catatan.snapshotTersimpan.map(it => ({
      jenis: it.jenis,
      nama: it.nama,
      harga: it.harga
    }));
  }
  catatan.versi = catatan.versiTersimpan;
  catatan.status = 'siap';
  catatan.pesan = '';
  catatan.dihentikan = false;
  gambarStatusSimpanBiaya_(id, catatan);
  return true;
}

function bersihkanCatatanSimpanBiaya_(id) {
  const catatan = _catatanAutosaveBiaya.get(id);
  if (catatan && catatan.timer) clearTimeout(catatan.timer);
  _catatanAutosaveBiaya.delete(id);
}

function bersihkanSemuaCatatanSimpanBiaya_() {
  _catatanAutosaveBiaya.forEach(catatan => {
    if (catatan.timer) clearTimeout(catatan.timer);
  });
  _catatanAutosaveBiaya.clear();
}

/* Dipakai saat keluar akun: pengguna sudah menyetujui perubahan terakhir
   dibuang. Tunggu permintaan yang terlanjur dikirim sebelum sesi ditutup
   supaya tidak ada tulisan yang selesai setelah logout. */
async function buangSemuaPerubahanBiaya_() {
  for (const [id, catatan] of Array.from(_catatanAutosaveBiaya.entries())) {
    if (catatan.versi > catatan.versiTersimpan || catatan.janji) {
      await buangPerubahanBiaya_(id);
    }
  }
  bersihkanSemuaCatatanSimpanBiaya_();
}
