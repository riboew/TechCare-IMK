'use strict';

/* =====================================================================
   events-klik-kerangka.js - Klik pada kerangka: navigasi, sidebar, keluar
   ===================================================================== */

function klikKerangka(target, ev) {
    if (target.closest('[data-testid="btn-keluar"]')) { bukaModalKeluar(); return; }

    const goBtn = target.closest('[data-go]');
    if (goBtn) {
      ev.preventDefault();
      const tujuan = goBtn.getAttribute('data-go');
      const tId = goBtn.getAttribute('data-tiket');
      const semula = {
        sidebarMobileTerbuka: state.sidebarMobileTerbuka,
        masuk: state.masuk,
        cariRiwayat: state.cariRiwayat,
        cari: state.cari,
        filter: state.filter
      };
      state.sidebarMobileTerbuka = false;
      if (tujuan !== 'F1') state.masuk = true;
      if (tujuan === 'F7') { state.cariRiwayat = ''; }
      if (tujuan === 'F2') { state.cari = ''; state.filter = null; }
      if (!go(tujuan, tId ? { tiketId: tId, asal: state.layar } : {})) {
        Object.assign(state, semula);
      }
      return true;
    }

    const sChip = target.closest('[data-sidebar-chip]');
    if (sChip) {
      ev.preventDefault();
      const v = sChip.getAttribute('data-sidebar-chip');
      const semula = {
        filter: state.filter,
        pageF2: state.pageF2,
        sidebarMobileTerbuka: state.sidebarMobileTerbuka
      };
      state.filter = v ? Number(v) : null;
      state.pageF2 = 1;
      state.sidebarMobileTerbuka = false;
      if (state.layar !== 'F2') {
        if (!go('F2')) Object.assign(state, semula);
      } else {
        render();
      }
      return true;
    }

    if (target.closest('[data-sidebar-kategori]')) {
      ev.preventDefault();
      const sidebarSemula = state.sidebarMobileTerbuka;
      state.sidebarMobileTerbuka = false;
      if (state.layar !== 'F2') {
        if (!go('F2')) {
          state.sidebarMobileTerbuka = sidebarSemula;
          return true;
        }
      }
      bukaFilterKategoriModal();
      return true;
    }

    if (target.closest('[data-toggle-sidebar]')) {
      ev.preventDefault();
      const shell = target.closest('.shell');
      if (window.innerWidth <= 860) {
        state.sidebarMobileTerbuka = false;
        if (shell) shell.classList.remove('shell--sidebar-open');
        else render();
      } else if (shell) {
        /* Ubah kelas di elemen yang sama, tanpa render ulang, supaya
           transisi lebar sidebar (14-animasi.css) benar-benar berjalan. */
        state.sidebarTutup = !state.sidebarTutup;
        shell.classList.toggle('shell--collapsed', state.sidebarTutup);
        const btn = target.closest('[data-toggle-sidebar]');
        const teks = state.sidebarTutup ? 'Buka panel' : 'Tutup panel';
        btn.title = teks;
        const label = btn.querySelector('.sidebar-label');
        if (label) label.textContent = teks;
      } else {
        state.sidebarTutup = !state.sidebarTutup;
        render();
      }
      return true;
    }

    if (target.closest('[data-buka-sidebar-mobile]')) {
      ev.preventDefault();
      state.sidebarMobileTerbuka = true;
      const shell = target.closest('.shell');
      if (shell) shell.classList.add('shell--sidebar-open');
      else render();
      return true;
    }

    if (target.closest('[data-sidebar-backdrop]')) {
      ev.preventDefault();
      state.sidebarMobileTerbuka = false;
      const shell = target.closest('.shell');
      if (shell) shell.classList.remove('shell--sidebar-open');
      else render();
      return true;
    }

    const tBtn = target.closest('[data-go-tiket]');
    if (tBtn) {
      bukaTiket(tBtn.getAttribute('data-go-tiket'), state.layar);
      return true;
    }

    const cetakBtn = target.closest('[data-cetak-dokumen]');
    if (cetakBtn) {
      const jenis = cetakBtn.getAttribute('data-cetak-dokumen');
      const tId = cetakBtn.getAttribute('data-tiket-id');
      const t = tId ? tiketById(tId) : tiketAktif_();
      cetakDokumen(jenis, t);
      return true;
    }

  return false;
}
