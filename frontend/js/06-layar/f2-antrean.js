'use strict';

/* =====================================================================
   6. F2 — PESANAN AKTIF
   ===================================================================== */
function renderF2() {
  const ringkas = ringkasan(state.tiket);
  const aktif = tiketAktif(state.tiket);

  const hitungChip = {
    semua: aktif.length,
    1: aktif.filter(t => t.status === 1).length,
    2: aktif.filter(t => t.status === 2).length,
    3: aktif.filter(t => t.status === 3).length,
    4: aktif.filter(t => t.status === 4).length
  };

  const hitungKategori = {
    semua: aktif.length,
    Laptop: aktif.filter(t => t.kategori === 'Laptop').length,
    Smartphone: aktif.filter(t => t.kategori === 'Smartphone').length,
    Tablet: aktif.filter(t => t.kategori === 'Tablet').length,
    Lainnya: aktif.filter(t => !['Laptop', 'Smartphone', 'Tablet'].includes(t.kategori)).length
  };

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
  if (state.pageF2 > totalHalF2) state.pageF2 = totalHalF2;
  if (state.pageF2 < 1) state.pageF2 = 1;

  const awalF2 = (state.pageF2 - 1) * perHalF2;
  const daftarTampilF2 = daftar.slice(awalF2, awalF2 + perHalF2);

  const isi = `
    <div class="stack">
      <section class="summary-strip" aria-label="Ringkasan">
        ${kartuRingkasan('Perlu konfirmasi', ringkas.perluKonfirmasi, 'Menunggu jawaban pelanggan', 'konfirmasi', 'stat--lead')}
        ${kartuRingkasan('Total unit aktif', ringkas.totalAktif, 'Sedang ditangani counter', 'total')}
        ${kartuRingkasan('Siap diambil', ringkas.siapDiambil, 'Pelanggan bisa datang', 'siap')}
      </section>

      <section class="toolbar-stack" aria-label="Pencarian dan filter">
        <div class="toolbar-row">
          <div class="chips" role="group" aria-label="Filter status">
            ${chip('Semua', null, hitungChip.semua, state.filter === null)}
            ${chip('Pemeriksaan', 1, hitungChip[1], state.filter === 1)}
            ${chip('Konfirmasi', 2, hitungChip[2], state.filter === 2)}
            ${chip('Dikerjakan', 3, hitungChip[3], state.filter === 3)}
            ${chip('Siap Diambil', 4, hitungChip[4], state.filter === 4)}
          </div>
        </div>

        <div class="toolbar-row toolbar-row--search">
          <div class="search">
            ${ikonCari()}
            <input class="input" id="inp-cari" type="search" placeholder="Cari nama, tiket, unit, kategori, atau keperluan..."
                   maxlength="${BATAS.cari}"
                   value="${esc(state.cari)}" aria-label="Cari tiket" data-testid="input-cari">
          </div>
          <button class="btn btn--secondary btn--filter" type="button" data-buka-filter-kategori
                  aria-label="${state.filterKategori ? 'Filter kategori aktif: ' + state.filterKategori : 'Filter berdasarkan kategori perangkat'}"
                  data-testid="btn-filter-kategori">
            ${ikonFilter("btn-icon")}
            <span class="btn-filter-label">Kategori</span>
            ${state.filterKategori ? `<span class="badge-filter-count">${esc(state.filterKategori)}</span>` : ''}
          </button>
          ${state.filterKategori ? `
            <button class="btn btn--ghost btn--sm btn--reset-filter" type="button" data-reset-kategori-f2 aria-label="Hapus filter kategori">
              Hapus Kategori
            </button>
          ` : ''}
        </div>
      </section>

      <div id="wadah-daftar-tiket">
        ${daftarTampilF2.length ? `
          <section class="ticket-grid" aria-label="Antrean unit aktif">
            ${daftarTampilF2.map(kartuTiket).join('')}
          </section>`
        : keadaanKosongF2(aktif.length === 0)}
      </div>
    </div>`;

  const footerF2 = daftarTampilF2.length
    ? komponenPagination(state.pageF2, totalHalF2, daftar.length, perHalF2, 'data-page-f2')
    : '';
  return kerangka('F2', 'Pesanan Aktif', TEKS.f2Sub, isi, {
    footer: footerF2,
    kepalaAksi: `
      <button class="btn btn--primary" data-go="F3" data-testid="btn-catat-baru">
        ${ikonTambah("btn-icon")}
        <span>Catat Pesanan Baru</span>
      </button>`
  });
}

function kartuRingkasan(label, nilai, hint, kunci, kelas) {
  return `
    <div class="stat ${kelas || ''}">
      <div class="stat-value" data-testid="ringkasan-${kunci}">${nilai}</div>
      <div class="stat-info">
        <div class="stat-label">${esc(label)}</div>
        <div class="stat-hint">${esc(hint)}</div>
      </div>
    </div>`;
}

function chip(label, status, jumlah, aktif) {
  return `<button class="chip" type="button" data-chip="${status === null ? '' : status}"
            aria-pressed="${aktif}" data-testid="chip-${status === null ? 'semua' : status}">
            ${esc(label)} <span class="chip-count">${jumlah}</span></button>`;
}

function chipKategori(label, kategori, jumlah, aktif) {
  return `<button class="chip" type="button" data-chip-kategori="${kategori === null ? '' : esc(kategori)}"
            aria-pressed="${aktif}" data-testid="chip-kat-${kategori === null ? 'semua' : metaSlug(kategori)}">
            ${esc(label)} <span class="chip-count">${jumlah}</span></button>`;
}

function komponenPagination(hal, totalHal, totalItem, perHal, attrPrefix) {
  if (totalItem === 0) return '';
  const mulai = (hal - 1) * perHal + 1;
  const akhir = Math.min(hal * perHal, totalItem);

  let tombolHalaman = '';
  for (let i = 1; i <= totalHal; i++) {
    const aktif = i === hal;
    tombolHalaman += `
      <button class="page-btn" type="button" ${attrPrefix}="${i}"
              aria-current="${aktif ? 'page' : 'false'}"
              aria-label="Halaman ${i}">
        ${i}
      </button>`;
  }

  const iconPrev = `${ikonPanahKiri()}`;
  const iconNext = `${ikonPanahKanan()}`;

  return `
    <nav class="pagination" aria-label="Navigasi halaman">
      <div class="pagination-info">
        Menampilkan <strong>${mulai}–${akhir}</strong> dari <strong>${totalItem}</strong> tiket
      </div>
      <div class="pagination-nav">
        <button class="page-btn page-btn--nav" type="button" ${attrPrefix}="${hal - 1}"
                ${hal <= 1 ? 'disabled' : ''} aria-label="Halaman sebelumnya">
          ${iconPrev}
        </button>
        ${tombolHalaman}
        <button class="page-btn page-btn--nav" type="button" ${attrPrefix}="${hal + 1}"
                ${hal >= totalHal ? 'disabled' : ''} aria-label="Halaman selanjutnya">
          ${iconNext}
        </button>
      </div>
    </nav>`;
}

function kartuTiket(t) {
  const total = hitungTotal(t.items).total;
  return `
    <button class="ticket" type="button" data-go-tiket="${esc(t.id)}"
            data-testid="kartu-${esc(t.id)}" aria-label="Buka tiket ${esc(t.id)}">
      <div class="ticket-top">
        <span class="ticket-no">${esc(t.id)}</span>
        ${badgeStatus(t.status)}
      </div>
      <div>
        <div class="ticket-unit">${esc(t.merk)} ${esc(t.model)}${t.seri ? ' · ' + esc(t.seri) : ''}</div>
        <div class="ticket-sub">${esc(t.pelanggan)} · ${esc(t.kategori)}</div>
      </div>
      <div><span class="chip-cat">${esc(t.keperluan)}</span></div>
      <div class="ticket-issue" title="${esc(t.masalah)}">${esc(t.masalah)}</div>
      <div class="ticket-foot">
        <span>${esc(formatTanggal(t.dibuatPada))} · ${esc(formatJam(t.dibuatPada))}</span>
        ${total > 0
          ? `<span class="ticket-total" data-testid="total-${esc(t.id)}">${formatRupiah(total)}</span>`
          : `<span class="ticket-total ticket-total--empty">Belum ada rincian</span>`}
      </div>
    </button>`;
}

function keadaanKosongF2(tidakAdaTiket) {
  if (tidakAdaTiket) {
    return `
      <div class="empty" data-testid="kosong-tanpa-tiket">
        <strong>Belum ada pesanan aktif.</strong>
        <p>Mulai dengan mencatat pesanan baru. Unit yang sudah masuk akan muncul di sini sesuai urutan yang perlu ditangani.</p>
        <button class="btn btn--primary" data-go="F3">Catat Pesanan Baru</button>
      </div>`;
  }
  return `
    <div class="empty" data-testid="kosong-filter">
      <strong>Tidak ada tiket yang cocok.</strong>
      <p>Coba kata kunci lain, misalnya nama pelanggan atau nomor tiket. Filter status atau kategori yang sedang aktif juga ikut menyaring.</p>
      ${(state.filter !== null || state.filterKategori !== null || state.cari) ? `
        <div style="display:flex;gap:var(--sp-2);justify-content:center;margin-top:var(--sp-2)">
          <button class="btn btn--secondary btn--sm" data-reset-semua-filter-f2>Reset semua filter</button>
        </div>
      ` : ''}
    </div>`;
}

