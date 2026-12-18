'use strict';

/* =====================================================================
   components/toast.js — Notifikasi Toast Melayang (§17)
   ===================================================================== */
let toastTimer = null;
function toast(pesan, jenis) {
  const area = document.querySelector('#toast-area');
  if (!area) return null;

  // 1. Hapus popup lama kalau ada (maksimal 1 di layar)
  area.innerHTML = '';

  const el = document.createElement('div');
  el.className = 'toast' + (jenis ? ' toast--' + jenis : '');
  const tanda = jenis === 'ok' ? 'Berhasil.' : jenis === 'err' ? 'Gagal.' : jenis === 'warn' ? 'Perhatian.' : 'Info.';
  el.innerHTML = `<span><strong>${tanda}</strong> ${esc(pesan)}</span>`;
  el.setAttribute('data-testid', 'toast');
  el.setAttribute('data-toast', jenis || 'info');
  area.appendChild(el);

  // 2. Reset timer dan pasang timer baru (3 detik)
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { 
    if (el.parentNode) el.remove(); 
  }, 3000);
  
  return el;
}
