'use strict';

/* =====================================================================
   events-klik-login.js - Klik pada layar Login (F1)
   ===================================================================== */

function klikLogin(target, ev) {
    const eye = target.closest('#btn-lihat-password');
    if (eye) {
      const inp = $('#inp-password');
      const lihat = inp.type === 'password';
      inp.type = lihat ? 'text' : 'password';
      eye.setAttribute('aria-pressed', String(lihat));
      eye.textContent = lihat ? 'Sembunyikan' : 'Lihat';
      eye.setAttribute('aria-label', lihat ? 'Sembunyikan password' : 'Lihat password');
      inp.focus();
      return true;
    }

  return false;
}
