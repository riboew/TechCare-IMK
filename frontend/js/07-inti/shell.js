'use strict';

/* =====================================================================
   shell.js - Kerangka halaman: sidebar, menu atas, dan wadah isi
   ===================================================================== */

function hitungDataSidebar() {
  const aktif = tiketAktif(state.tiket);
  const riwayat = tiketRiwayat(state.tiket);
  return {
    hitungAktif: aktif.length,
    hitungRiwayat: riwayat.length,
    hitungStatus: {
      1: aktif.filter(t => t.status === 1).length,
      2: aktif.filter(t => t.status === 2).length,
      3: aktif.filter(t => t.status === 3).length,
      4: aktif.filter(t => t.status === 4).length
    }
  };
}

function renderSidebar(aktif, o) {
  const t = tiketAktif_();
  const diRiwayat = aktif === 'F7' || (aktif === 'F6' && t && (t.status === 5 || t.status === 6));
  const diPesanan = !diRiwayat && ['F2', 'F3', 'F4', 'F5', 'F6'].includes(aktif);
  const hitung = hitungDataSidebar();
  const diF2 = aktif === 'F2';

  return `
  <aside class="sidebar" id="app-sidebar" aria-label="Navigasi samping">
    <div class="sidebar-header">
      <button class="sidebar-brand" data-go="F2" data-testid="menu-brand" aria-label="${esc(STORE.nama)}, ke Pesanan Aktif">
        <span class="sidebar-logo" aria-hidden="true">TC</span>
        <div class="sidebar-brand-text">
          <span class="sidebar-brand-name">${esc(STORE.nama)}</span>
          <span class="sidebar-brand-sub">Servis Gadget</span>
        </div>
      </button>
    </div>

    <nav class="sidebar-nav" aria-label="Menu navigasi">
      <div class="sidebar-group">
        <button class="sidebar-link ${diPesanan && state.layar !== 'F7' ? 'sidebar-link--active' : ''}"
                data-go="F2" data-testid="menu-pesanan"
                ${diPesanan ? 'aria-current="page"' : ''}
                title="Pesanan Aktif (${hitung.hitungAktif})">
          ${ikonPesanan("sidebar-icon")}
          <span class="sidebar-label">Pesanan Aktif</span>
          <span class="sidebar-badge">${hitung.hitungAktif}</span>
        </button>

        <button class="sidebar-link ${diRiwayat ? 'sidebar-link--active' : ''}"
                data-go="F7" data-testid="menu-riwayat"
                ${diRiwayat ? 'aria-current="page"' : ''}
                title="Riwayat Selesai (${hitung.hitungRiwayat})">
          ${ikonArsip("sidebar-icon")}
          <span class="sidebar-label">Riwayat Selesai</span>
          <span class="sidebar-badge">${hitung.hitungRiwayat}</span>
        </button>
      </div>

      <hr class="sidebar-divider" aria-hidden="true">

      <div class="sidebar-group" aria-label="Filter status tiket aktif">
        <button class="sidebar-link ${diF2 && state.filter === null ? 'sidebar-link--active' : ''}"
                data-sidebar-chip=""
                title="Semua Status (${hitung.hitungAktif})"
                ${diF2 && state.filter === null ? 'aria-pressed="true"' : 'aria-pressed="false"'}>
          ${ikonPesanan("sidebar-icon")}
          <span class="sidebar-label">Semua Status</span>
          <span class="sidebar-badge">${hitung.hitungAktif}</span>
        </button>

        <button class="sidebar-link ${diF2 && state.filter === 1 ? 'sidebar-link--active' : ''}"
                data-sidebar-chip="1"
                title="Pemeriksaan (${hitung.hitungStatus[1]})"
                ${diF2 && state.filter === 1 ? 'aria-pressed="true"' : 'aria-pressed="false"'}>
          ${ikonDokumen("sidebar-icon")}
          <span class="sidebar-label">Pemeriksaan</span>
          <span class="sidebar-badge">${hitung.hitungStatus[1]}</span>
        </button>

        <button class="sidebar-link ${diF2 && state.filter === 2 ? 'sidebar-link--active' : ''}"
                data-sidebar-chip="2"
                title="Konfirmasi (${hitung.hitungStatus[2]})"
                ${diF2 && state.filter === 2 ? 'aria-pressed="true"' : 'aria-pressed="false"'}>
          ${ikonInfo("sidebar-icon")}
          <span class="sidebar-label">Konfirmasi</span>
          <span class="sidebar-badge">${hitung.hitungStatus[2]}</span>
        </button>

        <button class="sidebar-link ${diF2 && state.filter === 3 ? 'sidebar-link--active' : ''}"
                data-sidebar-chip="3"
                title="Dikerjakan (${hitung.hitungStatus[3]})"
                ${diF2 && state.filter === 3 ? 'aria-pressed="true"' : 'aria-pressed="false"'}>
          ${ikonKunci("sidebar-icon")}
          <span class="sidebar-label">Dikerjakan</span>
          <span class="sidebar-badge">${hitung.hitungStatus[3]}</span>
        </button>

        <button class="sidebar-link ${diF2 && state.filter === 4 ? 'sidebar-link--active' : ''}"
                data-sidebar-chip="4"
                title="Siap Diambil (${hitung.hitungStatus[4]})"
                ${diF2 && state.filter === 4 ? 'aria-pressed="true"' : 'aria-pressed="false"'}>
          ${ikonCentang("sidebar-icon")}
          <span class="sidebar-label">Siap Diambil</span>
          <span class="sidebar-badge">${hitung.hitungStatus[4]}</span>
        </button>
      </div>

      <hr class="sidebar-divider" aria-hidden="true">

      <div class="sidebar-group" aria-label="Alat filter">
        <button class="sidebar-link ${state.filterKategori ? 'sidebar-link--filter-active' : ''}"
                data-sidebar-kategori
                type="button"
                title="Kategori${state.filterKategori ? ': ' + esc(state.filterKategori) : ''}">
          ${ikonFilter("sidebar-icon")}
          <span class="sidebar-label">Kategori${state.filterKategori ? ` (${esc(state.filterKategori)})` : ''}</span>
        </button>
      </div>
    </nav>

    <div class="sidebar-footer">
      <button class="sidebar-action-btn" type="button" data-toggle-sidebar title="${state.sidebarTutup ? 'Buka panel' : 'Tutup panel'}">
        ${ikonMenu("sidebar-icon")}
        <span class="sidebar-label">${state.sidebarTutup ? 'Buka panel' : 'Tutup panel'}</span>
      </button>

      <button class="sidebar-action-btn" type="button" data-testid="btn-keluar" title="${state.pengguna ? 'Keluar (' + esc(state.pengguna) + ')' : 'Keluar'}">
        ${ikonKeluar("sidebar-icon")}
        <span class="sidebar-label">Keluar</span>
      </button>
    </div>
  </aside>`;
}

function kerangka(aktif, judul, sub, isi, opsi) {
  const o = opsi || {};
  return `
  <div class="shell ${state.sidebarTutup ? 'shell--collapsed' : ''} ${state.sidebarMobileTerbuka ? 'shell--sidebar-open' : ''}">
    <div class="sidebar-backdrop" data-sidebar-backdrop aria-hidden="true"></div>
    ${renderSidebar(aktif, o)}
    <div class="shell-main">
      <header class="mobile-topbar">
        <div class="mobile-topbar-left">
          <button class="mobile-toggle-btn" type="button" data-buka-sidebar-mobile aria-label="Buka menu navigasi dan filter">
            ${ikonMenu("sidebar-icon")}
          </button>
          <span class="mobile-logo-title">${esc(STORE.nama)}</span>
        </div>
        <div class="mobile-topbar-right">
          <button class="btn btn--primary btn--sm" data-go="F3" data-testid="btn-catat-baru-mobile" aria-label="Catat Pesanan Baru">
            ${ikonTambah("btn-icon")}
            <span>Pesanan Baru</span>
          </button>
        </div>
      </header>

      ${o.tanpaKepala ? '' : `
      <header class="page-head" aria-label="Kepala halaman">
        <div class="page-head-inner">
          <div class="page-head-titles">
            <h1 class="page-title">${judul}</h1>
            ${sub ? `<p class="page-sub">${esc(sub)}</p>` : ''}
          </div>
          ${o.kepalaAksi ? `<div class="page-head-actions">${o.kepalaAksi}</div>` : ''}
        </div>
      </header>
      `}

      <div class="page ${o.narrow ? 'page--narrow' : ''}${o.footer ? ' page--has-footer' : ''}">
        ${isi}
      </div>
      ${o.footer !== undefined ? `<div class="page-footer" id="wadah-footer">${o.footer}</div>` : ''}
    </div>
  </div>`;
}

function menuAtas(aktif, o) {
  return renderSidebar(aktif, o);
}
