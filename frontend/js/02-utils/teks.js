'use strict';

/* =====================================================================
   teks.js - Pembantu teks umum
   ===================================================================== */

function namaDepan(nama) {
  return String(nama || '').trim().split(/\s+/)[0] || '';
}


function unitLengkap(t) {
  return [t.merk, t.model].filter(Boolean).join(' ');
}
