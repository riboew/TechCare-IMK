'use strict';

/* =====================================================================
   events-klik-login.js - Klik pada layar Login (F1)
   ===================================================================== */

function alihkanTampilanSandi_(tombol, inp) {
  const lihat = inp.type === 'password';
  inp.type = lihat ? 'text' : 'password';
  tombol.setAttribute('aria-pressed', String(lihat));
  tombol.setAttribute('aria-label', lihat ? 'Sembunyikan kata sandi' : 'Lihat kata sandi');
  tombol.textContent = lihat ? 'Sembunyikan' : 'Lihat';
  inp.focus();
}

function klikLogin(target, ev) {
  const eye = target.closest('#btn-lihat-password');
  if (eye) {
    const inp = $('#inp-password');
    if (inp) alihkanTampilanSandi_(eye, inp);
    return true;
  }

  const toggle = target.closest('[data-toggle-sandi]');
  if (toggle) {
    const inp = $('#' + toggle.getAttribute('data-toggle-sandi'));
    if (inp) alihkanTampilanSandi_(toggle, inp);
    return true;
  }

  if (target.closest('#btn-lupa-sandi')) {
    mulaiLupaSandi_();
    return true;
  }

  const tombolReset = target.closest('[data-aksi-reset]');
  if (tombolReset) {
    const aksi = tombolReset.getAttribute('data-aksi-reset');
    if (aksi === 'kembali-login') { kembaliKeLogin_(); return true; }
    if (aksi === 'minta-ulang') { mintaUlangTautan_(); return true; }
    if (aksi === 'batal-pemulihan') { batalkanPemulihan_(); return true; }
  }

  return false;
}
