'use strict';

/* =====================================================================
   ikon.js - Semua ikon aplikasi

   Setiap ikon punya satu fungsi di sini. File layar tidak boleh lagi
   menulis markup <svg> langsung, cukup memanggil fungsinya.

   Cara pakai:   ${ikonTambah()}
   Ganti kelas:  ${ikonFilter("sidebar-icon")}

   Ukuran dan warna tiap kelas diatur di css/15-ikon.css.
   ===================================================================== */

/* Perakit SVG. Kelas menentukan tebal garis: sidebar 2, sisanya 2.5. */
function svgIkon(kelas, isi, tebal) {
  const t = tebal || (kelas === "sidebar-icon" ? "2" : "2.5");
  return `<svg class="${kelas}" viewBox="0 0 24 24" fill="none" stroke="currentColor" ` +
    `stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round" ` +
    `aria-hidden="true">${isi}</svg>`;
}

function ikonPesanan(kelas, tebal) {
  return svgIkon(kelas || "sidebar-icon", '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path>', tebal || "2");
}

function ikonArsip(kelas, tebal) {
  return svgIkon(kelas || "sidebar-icon", '<polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line>', tebal || "2");
}

function ikonDokumen(kelas, tebal) {
  return svgIkon(kelas || "sidebar-icon", '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline>', tebal || "2");
}

function ikonInfo(kelas, tebal) {
  return svgIkon(kelas || "sidebar-icon", '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>', tebal || "2");
}

function ikonKunci(kelas, tebal) {
  return svgIkon(kelas || "sidebar-icon", '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>', tebal || "2");
}

function ikonCentang(kelas, tebal) {
  return svgIkon(kelas || "sidebar-icon", '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>', tebal || "2");
}

function ikonFilter(kelas, tebal) {
  return svgIkon(kelas || "btn-icon", '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>', tebal || "2.5");
}

function ikonMenu(kelas, tebal) {
  return svgIkon(kelas || "sidebar-icon", '<line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line>', tebal || "2");
}

function ikonKeluar(kelas, tebal) {
  return svgIkon(kelas || "sidebar-icon", '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line>', tebal || "2");
}

function ikonTambah(kelas, tebal) {
  return svgIkon(kelas || "btn-icon", '<line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>', tebal || "2.5");
}

function ikonPanahKiri(kelas, tebal) {
  return svgIkon(kelas || "page-icon", '<polyline points="15 18 9 12 15 6"></polyline>', tebal || "2.5");
}

function ikonPanahKanan(kelas, tebal) {
  return svgIkon(kelas || "page-icon", '<polyline points="9 18 15 12 9 6"></polyline>', tebal || "2.5");
}

function ikonWA(kelas, tebal) {
  return svgIkon(kelas || "btn-icon", '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>', tebal || "2");
}

function ikonCetak(kelas, tebal) {
  return svgIkon(kelas || "btn-icon", '<polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect>', tebal || "2");
}

function ikonPanah(kelas, tebal) {
  return svgIkon(kelas || "btn-icon", '<line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>', tebal || "2");
}

function ikonCari(kelas, tebal) {
  return svgIkon(kelas || "search-icon", '<circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>', tebal || "2");
}

function ikonUnduh(kelas, tebal) {
  return svgIkon(kelas || "btn-icon", '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line>', tebal || "2");
}

/* Ikon gelombang hiasan kepala layar Login. */
function ikonGelombang() {
  return `<svg viewBox="0 0 1440 380" preserveAspectRatio="none" aria-hidden="true">` +
    `<path d="M0,0 L1440,0 L1440,240 C1180,340 920,160 620,290 C340,400 120,270 0,330 Z" fill="currentColor"></path></svg>`;
}
