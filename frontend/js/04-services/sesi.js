'use strict';

/* =====================================================================
   sesi.js - Batas waktu tidak aktif
   =====================================================================

   Timer diperbarui oleh gerakan mouse, klik, ketikan, scroll, dan sentuhan
   layar selama peringatan belum tampil. Setelah peringatan tampil, hanya
   tombol Tetap Masuk yang memperpanjang sesi. Pindah jendela atau sekadar
   melihat layar tidak memperpanjang waktu. Kalau waktu acuan sudah lewat
   dari BATAS.Waktu, sesi ditutup. Waktu disimpan di
   localStorage, jadi menutup tab atau menidurkan laptop tidak
   menghentikan hitungannya.

   Timer browser bisa tertunda saat tab tidak terlihat. Karena itu waktu
   selalu dibandingkan dengan Date.now(), bukan hanya mengandalkan timer.

   Yang disimpan hanya waktu, bukan token sesi. Token tetap dikelola
   Supabase.
   ===================================================================== */

const _sesiWaktu = {
  terakhir: 0,
  simpanTerakhir: 0,
  timer: null,
  putaran: null,
  menunggu: false,
  aktif: false,
  posisi: null,
  fokusSebelum: null
};

function kunciWaktuSesi(nama) {
  return 'techcare:aktivitas:' + (nama || state.pengguna || '');
}

function bacaWaktuSesi_(nama) {
  try {
    const nilai = window.localStorage.getItem(kunciWaktuSesi(nama));
    const waktu = Number(nilai);
    return Number.isFinite(waktu) ? waktu : 0;
  } catch (e) {
    return 0;
  }
}

function tulisWaktuSesi_(waktu) {
  try {
    window.localStorage.setItem(kunciWaktuSesi(), String(waktu));
  } catch (e) { /* penyimpanan diblokir: sisa waktu tetap dihitung di memori */ }
}

function catatAktivitasSesi_() {
  if (!_sesiWaktu.aktif) return;
  if (_sesiWaktu.menunggu || state.modalSesi) return;
  const sekarang = Date.now();
  if (sekarang >= _sesiWaktu.terakhir + BATAS.Waktu) {
    aturTimerSesi_();
    return;
  }
  _sesiWaktu.terakhir = sekarang;
  if (sekarang - _sesiWaktu.simpanTerakhir >= 1000) {
    tulisWaktuSesi_(sekarang);
    _sesiWaktu.simpanTerakhir = sekarang;
  }
  aturTimerSesi_();
}

function aturTimerSesi_() {
  if (_sesiWaktu.timer) clearTimeout(_sesiWaktu.timer);
  _sesiWaktu.timer = null;
  if (!_sesiWaktu.aktif) return;

  const sisa = _sesiWaktu.terakhir + BATAS.Waktu - Date.now();

  if (sisa <= 0) {
    /* Jangan tutup sesi saat simpan masih berjalan; selesaikan dulu. */
    if (state.sedangMemproses) {
      _sesiWaktu.timer = setTimeout(aturTimerSesi_, 250);
      return;
    }
    habiskanSesi_();
    return;
  }

  if (!_sesiWaktu.menunggu && sisa <= BATAS.Peringatan) {
    _sesiWaktu.menunggu = true;
    tampilkanModalSesiHabis_();
  }

  if (_sesiWaktu.menunggu) {
    _sesiWaktu.timer = setTimeout(aturTimerSesi_, sisa);
    mulaiHitungMundurSesi_();
  } else {
    _sesiWaktu.timer = setTimeout(aturTimerSesi_, sisa - BATAS.Peringatan);
  }
}

function tampilkanModalSesiHabis_() {
  if (!state.modalSesi) _sesiWaktu.fokusSebelum = document.activeElement;
  state.modalSesi = { jenis: 'SESI_HABIS' };
  gambarModalSesiHabis_($('#modal-box'), $('#modal-layer'));
  const f = $('#modal-box [data-modal-fokus]') || $('#modal-box button');
  if (f) f.focus({ preventScroll: true });
}

async function habiskanSesi_() {
  if (!_sesiWaktu.aktif || state.sedangMemproses) return;
  _sesiWaktu.aktif = false;
  if (_sesiWaktu.timer) clearTimeout(_sesiWaktu.timer);
  _sesiWaktu.timer = null;
  hentikanHitungMundurSesi_();
  _sesiWaktu.menunggu = false;
  await keluar('sesiHabis');
}

function mulaiPantauSesi_() {
  document.addEventListener('keydown', (ev) => {
    if (!ev.isTrusted) return;
    if (ev.key === 'Shift' || ev.key === 'Control' || ev.key === 'Alt' ||
        ev.key === 'Meta' || ev.key === 'CapsLock' || ev.key === 'NumLock' ||
        ev.key === 'ScrollLock') return;
    catatAktivitasSesi_();
  });
  document.addEventListener('click', (ev) => {
    if (!ev.isTrusted) return;
    catatAktivitasSesi_();
  });
  document.addEventListener('mousemove', (ev) => {
    const x = ev.clientX;
    const y = ev.clientY;
    if (_sesiWaktu.posisi && _sesiWaktu.posisi.x === x && _sesiWaktu.posisi.y === y) return;
    _sesiWaktu.posisi = { x, y };
    catatAktivitasSesi_();
  }, { passive: true });
  document.addEventListener('scroll', (ev) => {
    /* Gulir program setelah pindah layar bukan tanda kasir sedang aktif. */
    if (!ev.isTrusted) return;
    catatAktivitasSesi_();
  }, { passive: true, capture: true });
  document.addEventListener('touchmove', () => catatAktivitasSesi_(), { passive: true });
  document.addEventListener('wheel', () => catatAktivitasSesi_(), { passive: true });
  window.addEventListener('pagehide', () => {
    if (_sesiWaktu.aktif) tulisWaktuSesi_(_sesiWaktu.terakhir);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && _sesiWaktu.aktif) {
      aturTimerSesi_();
      if (_sesiWaktu.menunggu) segarkanHitungMundurSesi_();
    }
    if (document.hidden) _sesiWaktu.posisi = null;
  });
  window.addEventListener('blur', () => { _sesiWaktu.posisi = null; });
  window.addEventListener('storage', (ev) => {
    if (!_sesiWaktu.aktif || ev.key !== kunciWaktuSesi()) return;
    const tersimpan = Number(ev.newValue);
    if (!Number.isFinite(tersimpan) || tersimpan <= _sesiWaktu.terakhir) return;
    _sesiWaktu.terakhir = tersimpan;
    _sesiWaktu.simpanTerakhir = Math.max(_sesiWaktu.simpanTerakhir, tersimpan);
    aturTimerSesi_();
  });
}

function waktuSesiSudahHabis_(nama) {
  const sekarang = Date.now();
  const tersimpan = nama ? bacaWaktuSesi_(nama) : bacaWaktuSesi_();
  return tersimpan > 0 && tersimpan <= sekarang && sekarang - tersimpan >= BATAS.Waktu;
}

function mulaiSisaWaktuSesi_(baru) {
  const sekarang = Date.now();
  const tersimpan = bacaWaktuSesi_();
  _sesiWaktu.terakhir = (!baru && tersimpan > 0 && tersimpan <= sekarang) ? tersimpan : sekarang;
  _sesiWaktu.simpanTerakhir = _sesiWaktu.terakhir;
  _sesiWaktu.aktif = true;
  _sesiWaktu.menunggu = false;
  _sesiWaktu.posisi = null;
  tulisWaktuSesi_(_sesiWaktu.terakhir);

  if (_sesiWaktu.terakhir + BATAS.Waktu <= sekarang) {
    habiskanSesi_();
    return;
  }
  aturTimerSesi_();
}

function hentikanPantauSesi_() {
  _sesiWaktu.aktif = false;
  if (_sesiWaktu.timer) clearTimeout(_sesiWaktu.timer);
  _sesiWaktu.timer = null;
  hentikanHitungMundurSesi_();
  _sesiWaktu.menunggu = false;
  _sesiWaktu.posisi = null;
  _sesiWaktu.terakhir = 0;
  try { window.localStorage.removeItem(kunciWaktuSesi()); } catch (e) { /* abaikan */ }
}

function segarkanHitungMundurSesi_() {
  const tampil = document.querySelector('[data-sesi-hitung-mundur]');
  if (!tampil) return;
  const sisa = Math.max(0, Math.ceil((_sesiWaktu.terakhir + BATAS.Waktu - Date.now()) / 1000));
  const teks = pad(Math.floor(sisa / 60), 2) + '.' + pad(sisa % 60, 2);
  tampil.textContent = teks;
}

function mulaiHitungMundurSesi_() {
  if (_sesiWaktu.putaran) return;
  _sesiWaktu.putaran = setInterval(segarkanHitungMundurSesi_, 1000);
  segarkanHitungMundurSesi_();
}

function hentikanHitungMundurSesi_() {
  if (_sesiWaktu.putaran) clearInterval(_sesiWaktu.putaran);
  _sesiWaktu.putaran = null;
}

function sesiSedangPeringatan_() {
  return Boolean(_sesiWaktu.aktif && _sesiWaktu.menunggu && state.modalSesi);
}

function perpanjangSesiManual_() {
  if (!_sesiWaktu.aktif) return;
  const sekarang = Date.now();
  _sesiWaktu.menunggu = false;
  _sesiWaktu.terakhir = sekarang;
  _sesiWaktu.simpanTerakhir = sekarang;
  tulisWaktuSesi_(sekarang);
  tutupModalSesi_();
  aturTimerSesi_();
}

function gambarModalSesiHabis_(box, layer) {
  if (!box || !layer) return;
  document.body.classList.add('modal-terbuka');
  layer.hidden = false;
  box.classList.remove('modal--lebar', 'modal--aksen-hijau', 'modal--aksen-merah', 'modal--aksen-netral', 'modal--aksen-brand');
  box.innerHTML = `
    <div class="modal-body">
      <h2 id="modal-title">Sesi akan berakhir</h2>
      <p>Karena tidak ada aktivitas, sesi akan berakhir dalam
        <strong class="sesi-hitung-mundur" data-sesi-hitung-mundur role="timer" aria-live="off">02.00</strong>.</p>
    </div>
    <div class="modal-foot">
      <button class="btn" type="button" data-modal-aksi="keluar-sekarang" data-testid="btn-sesi-keluar" data-modal-fokus>Keluar Sekarang</button>
      <button class="btn btn--primary" type="button" data-modal-aksi="tetap-masuk" data-testid="btn-sesi-lanjut">Tetap Masuk</button>
    </div>`;
  segarkanHitungMundurSesi_();
}

function tutupModalSesi_() {
  if (!state.modalSesi) return;
  state.modalSesi = null;
  hentikanHitungMundurSesi_();
  const layer = $('#modal-layer');
  const box = $('#modal-box');
  if (state.modal) {
    gambarModal();
    return;
  }
  if (layer) layer.hidden = true;
  if (box) box.innerHTML = '';
  document.body.classList.remove('modal-terbuka');
  const asal = _sesiWaktu.fokusSebelum;
  _sesiWaktu.fokusSebelum = null;
  if (asal && document.contains(asal) && typeof asal.focus === 'function') {
    asal.focus({ preventScroll: true });
  }
}

async function keluarSekarangSesi_() {
  tutupModalSesi_();
  await keluar('keluarSesi');
}
