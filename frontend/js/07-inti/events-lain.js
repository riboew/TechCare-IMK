'use strict';

/* =====================================================================
   events-lain.js - Event selain klik: submit, input, change, blur, dan keydown
   ===================================================================== */

function ikatEventLain() {
  document.addEventListener('submit', (ev) => {
    const form = ev.target;
    if (form.id === 'form-login') { aksiLogin(ev); return; }
    if (form.id === 'form-lupa-sandi') { aksiMintaReset(ev); return; }
    if (form.id === 'form-sandi-baru') { aksiSimpanSandiBaru(ev); return; }
    if (form.id === 'form-pesanan') {
      ev.preventDefault();
      const asal = ev.submitter && ev.submitter.getAttribute('data-simpan-f3');
      state.simpanDari = asal || 'bawah';
      simpanPesanan();
      return;
    }
  });

  const cariF2Debounced = debounce((val) => {
    state.cari = val;
    state.pageF2 = 1;
    const wadah = $('#wadah-daftar-tiket');
    if (wadah) {
      const aktif = tiketAktif(state.tiket);
      let daftar = filterStatus(aktif, state.filter);
      if (state.filterKategori) {
        if (state.filterKategori === 'Lainnya') {
          daftar = daftar.filter(t => !['Laptop', 'Smartphone', 'Tablet'].includes(t.kategori));
        } else {
          daftar = daftar.filter(t => t.kategori === state.filterKategori);
        }
      }
      daftar = daftar.filter(t => cocokCari(t, state.cari));
      daftar = urutkanAntrean(daftar);
      const perHalF2 = 9;
      const totalHalF2 = Math.max(1, Math.ceil(daftar.length / perHalF2));
      const daftarTampilF2 = daftar.slice(0, perHalF2);
      wadah.innerHTML = daftarTampilF2.length ? `
        <section class="ticket-grid" aria-label="Antrean unit aktif">
          ${daftarTampilF2.map(kartuTiket).join('')}
        </section>` : keadaanKosongF2(aktif.length === 0);
      const footer = $('#wadah-footer');
      if (footer) {
        footer.innerHTML = daftarTampilF2.length
          ? komponenPagination(state.pageF2, totalHalF2, daftar.length, perHalF2, 'data-page-f2')
          : '';
      }
    }
  }, 300);

  const cariF7Debounced = debounce((val) => {
    state.cariRiwayat = val;
    state.pageF7 = 1;
    const baris = renderUlangRiwayat();
    const reg = $('#inp-cari-riwayat');
    if (reg) { reg.focus(); try { reg.setSelectionRange(baris, baris); } catch (e) {} }
  }, 300);

  document.addEventListener('input', (ev) => {
    if (state.sedangMemproses) return;
    const el = ev.target;

    if (el.id === 'inp-cari' || el.id === 'inp-cari-riwayat') {
      if (el.id === 'inp-cari') {
        cariF2Debounced(el.value);
      } else {
        cariF7Debounced(el.value);
      }
      return;
    }

    if (state.modal && state.modal.jenis === 'C' && el.id === 'inp-alasan-teks') {
      if (state.modalDraft) state.modalDraft.alasanTeks = el.value;
      return;
    }

    if (state.modal && state.modal.jenis === 'D' && state.modalDraft) {
      const d = state.modalDraft;
      switch (el.id) {
        case 'ed-nama': d.nama = el.value; break;
        case 'ed-wa': d.wa = el.value; break;
        case 'ed-kategori-lain': d.kategoriLain = el.value; break;
        case 'ed-merk-manual': d.merkManual = el.value; break;
        case 'ed-model-manual': d.modelManual = el.value; break;
        case 'ed-seri': d.seri = el.value; break;
        case 'ed-masalah': d.masalah = el.value; break;
        case 'ed-catatan': d.catatan = el.value; break;
        default: break;
      }
      return;
    }

    if (state.layar === 'F3' && state.draft) {
      const d = state.draft;
      switch (el.id) {
        case 'inp-nama': d.nama = el.value; break;
        case 'inp-wa': d.wa = el.value; break;
        case 'inp-kategori-lain': d.kategoriLain = el.value; break;
        case 'inp-merk-manual': d.merkManual = el.value; break;
        case 'inp-model-manual': d.modelManual = el.value; break;
        case 'inp-seri': d.seri = el.value; break;
        case 'inp-masalah': d.masalah = el.value; break;
        case 'inp-catatan': {
          d.catatan = el.value;
          const c = $('#counter-catatan');
          if (c) {
            c.textContent = `${d.catatan.length} / ${BATAS.catatan}`;
            c.className = 'counter' + (d.catatan.length >= BATAS.catatan ? ' is-full' : d.catatan.length >= Math.floor(BATAS.catatan * 0.8) ? ' is-warn' : '');
          }
          break;
        }
        default: break;
      }
      return;
    }

    if (el.matches('[data-item-harga]')) {
      const t = tiketAktif_();
      if (!t || !barisBisaDiedit(t.status)) return;
      const catatan = siapkanAutosaveBiaya_(t);
      if (!catatan || catatan.dihentikan) return;
      t.items[Number(el.getAttribute('data-item-harga'))].harga = parseHarga(el.value);
      segarkanTotal();
      catatPerubahanBiaya_(t);
      return;
    }
    if (el.matches('[data-item-nama]')) {
      const t = tiketAktif_();
      if (!t || !barisBisaDiedit(t.status)) return;
      const catatan = siapkanAutosaveBiaya_(t);
      if (!catatan || catatan.dihentikan) return;
      t.items[Number(el.getAttribute('data-item-nama'))].nama = el.value;
      catatPerubahanBiaya_(t);
      return;
    }
  });

  document.addEventListener('change', (ev) => {
    if (state.sedangMemproses) return;
    const el = ev.target;

    if (el.matches('[data-item-jenis]')) {
      const t = tiketAktif_();
      if (!t || !barisBisaDiedit(t.status)) return;
      const catatan = siapkanAutosaveBiaya_(t);
      if (!catatan || catatan.dihentikan) return;
      t.items[Number(el.getAttribute('data-item-jenis'))].jenis = el.value;
      segarkanTotal();
      catatPerubahanBiaya_(t);
      return;
    }

    if (state.modal && state.modal.jenis === 'C' && el.id === 'inp-alasan-batal') {
      if (state.modalDraft) {
        state.modalDraft.alasanPilih = el.value;
        state.modalDraft.alasanTeks = '';
      }
      gambarModal();
      const f = $('#inp-alasan-teks') || $('#inp-alasan-batal');
      if (f) f.focus();
      return;
    }

    if (state.modal && state.modal.jenis === 'D' && state.modalDraft) {
      const d = state.modalDraft;
      if (el.id === 'ed-kategori') {
        d.kategori = el.value;
        if (d.kategori !== 'Lainnya') d.kategoriLain = '';
        d.merk = ''; d.merkManual = '';
        d.model = ''; d.modelManual = '';
        gambarModal(); return;
      }
      if (el.id === 'ed-merk') {
        d.merk = el.value;
        d.model = '';
        d.modelManual = '';
        if (el.value === OPSI_LAINNYA) d.model = OPSI_LAINNYA;
        else d.merkManual = '';
        gambarModal(); return;
      }
      if (el.id === 'ed-model') {
        d.model = el.value;
        if (el.value !== OPSI_LAINNYA) d.modelManual = '';
        gambarModal(); return;
      }
      if (el.id === 'ed-keperluan') { d.keperluan = el.value; return; }
      return;
    }

    /* --- Modal filter riwayat: select tahun/bulan/tanggal --- */
    if (state.modal && state.modal.jenis === 'FILTER_RIWAYAT' && state.modalDraft) {
      const d = state.modalDraft;
      if (el.id === 'flt-tahun') {
        d.tahun   = el.value;
        d.bulan   = '';
        d.tanggal = '';
        gambarModal();
        requestAnimationFrame(() => { const s = $('#flt-bulan'); if (s && !s.disabled) s.focus(); });
        return;
      }
      if (el.id === 'flt-bulan') {
        d.bulan   = el.value;
        d.tanggal = '';
        gambarModal();
        requestAnimationFrame(() => { const s = $('#flt-tanggal'); if (s && !s.disabled) s.focus(); });
        return;
      }
      if (el.id === 'flt-tanggal') {
        d.tanggal = el.value;
        return;
      }
    }

    if (state.layar === 'F3' && state.draft) {
      const d = state.draft;
      if (el.id === 'inp-merk') {
        d.merk = el.value;
        d.model = '';
        d.modelManual = '';
        if (el.value === OPSI_LAINNYA) d.model = OPSI_LAINNYA;
        else d.merkManual = '';
        render();
        return;
      }
      if (el.id === 'inp-model') {
        d.model = el.value;
        if (el.value !== OPSI_LAINNYA) d.modelManual = '';
        render();
        return;
      }
      if (el.id === 'inp-keperluan') { d.keperluan = el.value; return; }
    }
  });

  document.addEventListener('blur', (ev) => {
    const el = ev.target;
    if (el.matches && el.matches('[data-item-harga]')) {
      const nilai = parseHarga(el.value);
      el.value = nilai ? formatRupiah(nilai) : '';
    }
  }, true);

  document.addEventListener('keydown', (ev) => {
    if (state.sedangMemproses) {
      if (ev.key === 'Escape') ev.preventDefault();
      return;
    }
    if (sesiSedangPeringatan_() && ev.key === 'Escape') {
      ev.preventDefault();
      return;
    }
    if (ev.key === 'Escape' && state.modal) {
      ev.preventDefault();
      tutupModal();
      return;
    }
    if (ev.key === 'Enter') {
      if (ev.target && ev.target.id === 'inp-cari') {
        ev.preventDefault();
        cariF2Debounced.flush(ev.target.value);
      } else if (ev.target && ev.target.id === 'inp-cari-riwayat') {
        ev.preventDefault();
        cariF7Debounced.flush(ev.target.value);
      }
    }
  });

  window.addEventListener('beforeprint', () => {
    const dalamModal = Boolean(state.modal && state.modal.jenis === 'TANDA_TERIMA');
    const t = dalamModal
      ? (tiketById(state.modal.tiketId) || tiketAktif_())
      : (state.layar === 'F6' ? tiketAktif_() : null);
    if (!t) return;
    const jenis = jenisDokumenDariTiket(t, dalamModal);
    if (jenis) pasangJudulCetak(jenis, t);
  });

  window.addEventListener('afterprint', () => {
    pulihkanJudulCetak();
  });
}
