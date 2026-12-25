'use strict';

/* =====================================================================
   11. F7 — RIWAYAT SELESAI
   ===================================================================== */
/* Dua sebab arsip bisa kosong, dan keduanya butuh kalimat berbeda. */
function adaFilterRiwayatAktif() {
  const f = state.filterRiwayat;
  if (!f) return false;
  return Boolean(f.tahun || f.bulan || f.tanggal || (f.status && f.status !== 'semua'));
}

function adaFilterPeriodeRiwayat() {
  const f = state.filterRiwayat;
  return Boolean(f && f.tahun);
}

function labelFilterPeriode() {
  const f = state.filterRiwayat;
  if (!f || !f.tahun) return '';
  const bulanNama = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  if (f.tanggal && f.bulan) {
    return `${f.tanggal} ${bulanNama[Number(f.bulan)] || f.bulan} ${f.tahun}`;
  }
  if (f.bulan) {
    return `${bulanNama[Number(f.bulan)] || f.bulan} ${f.tahun}`;
  }
  return `${f.tahun}`;
}

function keadaanKosongF7(adaArsip) {
  if (!adaArsip) {
    return `
      <div class="empty" style="border:0" data-testid="kosong-riwayat">
        <strong>Belum ada tiket di arsip.</strong>
        <p>Tiket pindah ke sini setelah unit diserahkan ke pelanggan atau pesanan dibatalkan.</p>
        <button class="btn btn--primary" data-go="F2">Lihat Pesanan Aktif</button>
      </div>`;
  }
  return `
    <div class="empty" style="border:0" data-testid="kosong-cari-riwayat">
      <strong>Tidak ada tiket yang cocok dengan filter atau pencarian.</strong>
      <p>Coba sesuaikan kata kunci pencarian, filter status, atau periode waktu.</p>
      <div style="display:flex;flex-wrap:wrap;gap:var(--sp-2);justify-content:center;margin-top:var(--sp-2)">
        ${adaFilterRiwayatAktif() ? '<button class="btn btn--secondary btn--sm" data-reset-filter-riwayat="1">Hapus Semua Filter</button>' : ''}
        ${state.cariRiwayat ? '<button class="btn btn--ghost btn--sm" data-hapus-cari="1">Hapus pencarian</button>' : ''}
      </div>
    </div>`;
}

function ambilDataRiwayatF7() {
  const semuaRiwayat = tiketRiwayat(state.tiket);
  let dasarRiwayat = semuaRiwayat;

  // Filter periode tanggal pada kode tiket (format: TC-YYYYMMDD-XXX)
  const f = state.filterRiwayat;
  if (f && f.tahun) {
    const y = f.tahun;
    let target = `TC-${y}`;
    if (f.bulan) {
      const m = String(f.bulan).padStart(2, '0');
      target += m;
      if (f.tanggal) {
        target += String(f.tanggal).padStart(2, '0');
      }
    }
    dasarRiwayat = dasarRiwayat.filter(t => String(t.id).startsWith(target));
  }

  if (state.cariRiwayat) {
    dasarRiwayat = dasarRiwayat.filter(t => cocokCari(t, state.cariRiwayat));
  }

  const hitungStatusRiwayat = {
    semua: dasarRiwayat.length,
    5: dasarRiwayat.filter(t => t.status === 5).length,
    6: dasarRiwayat.filter(t => t.status === 6).length
  };

  let semua = dasarRiwayat.slice();
  if (f && f.status === '5') {
    semua = semua.filter(t => t.status === 5);
  } else if (f && f.status === '6') {
    semua = semua.filter(t => t.status === 6);
  }

  semua.sort((a, b) => new Date(b.dibuatPada) - new Date(a.dibuatPada));

  return { semuaRiwayat, dasarRiwayat, hitungStatusRiwayat, semua };
}

function barisTabelRiwayat(t) {
  const total = hitungTotal(t.items).total;
  return `<tr>
    <td><span class="ticket-no">${esc(t.id)}</span></td>
    <td>${esc(formatTanggal(t.dibuatPada))}</td>
    <td><strong>${esc(t.pelanggan)}</strong></td>
    <td>${esc(t.merk)} ${esc(t.model)}</td>
    <td>${esc(t.keperluan)}</td>
    <td class="num">${formatRupiah(total)}</td>
    <td>${badgeStatus(t.status)}</td>
    <td><button class="link-view" data-go-tiket="${esc(t.id)}" data-testid="btn-lihat-${esc(t.id)}">Lihat</button></td>
  </tr>`;
}

function renderF7() {
  const { semuaRiwayat, hitungStatusRiwayat, semua } = ambilDataRiwayatF7();

  // Menyesuaikan angka ringkasan dengan data yang sedang aktif/difilter
  const lunas = semua.filter(t => t.status === 5).length;
  const batal = semua.filter(t => t.status === 6).length;
  const nilaiLunas = semua.filter(t => t.status === 5)
    .reduce((n, t) => n + hitungTotal(t.items).total, 0);
  const totalTiket = semua.length;

  const perHalF7 = 10;
  const totalHalF7 = Math.max(1, Math.ceil(semua.length / perHalF7));
  if (state.pageF7 > totalHalF7) state.pageF7 = totalHalF7;
  if (state.pageF7 < 1) state.pageF7 = 1;

  const awalF7 = (state.pageF7 - 1) * perHalF7;
  const daftarTampilF7 = semua.slice(awalF7, awalF7 + perHalF7);

  const isi = `
    <div class="stack">
      <section class="f7-stats" aria-label="Ringkasan riwayat">
        <div class="f7-stat f7-stat--lead">
          <span class="f7-stat-v">${formatRupiah(nilaiLunas)}</span>
          <span class="f7-stat-k">Total transaksi lunas</span>
        </div>
        <div class="f7-stat">
          <span class="f7-stat-v">${totalTiket}</span>
          <span class="f7-stat-k">Total tiket</span>
        </div>
        <div class="f7-stat">
          <span class="f7-stat-v">${lunas}</span>
          <span class="f7-stat-k">Selesai dan lunas</span>
        </div>
        <div class="f7-stat">
          <span class="f7-stat-v">${batal}</span>
          <span class="f7-stat-k">Dibatalkan</span>
        </div>
      </section>

      <section class="toolbar-stack" aria-label="Pencarian dan filter riwayat">
        <div class="toolbar-row">
          <div class="chips chips--3" role="group" aria-label="Filter status riwayat">
            <button class="chip" type="button" data-chip-riwayat="semua"
                    aria-pressed="${(!state.filterRiwayat || !state.filterRiwayat.status || state.filterRiwayat.status === 'semua')}"
                    data-testid="chip-riwayat-semua">
              Semua <span class="chip-count">${hitungStatusRiwayat.semua}</span>
            </button>
            <button class="chip" type="button" data-chip-riwayat="5"
                    aria-pressed="${state.filterRiwayat && state.filterRiwayat.status === '5'}"
                    data-testid="chip-riwayat-5">
              Lunas <span class="chip-count">${hitungStatusRiwayat[5]}</span>
            </button>
            <button class="chip" type="button" data-chip-riwayat="6"
                    aria-pressed="${state.filterRiwayat && state.filterRiwayat.status === '6'}"
                    data-testid="chip-riwayat-6">
              Dibatalkan <span class="chip-count">${hitungStatusRiwayat[6]}</span>
            </button>
          </div>
        </div>

        <div class="toolbar-row toolbar-row--search">
          <div class="search">
            ${ikonCari()}
            <input class="input" id="inp-cari-riwayat" type="search" placeholder="Cari nama, nomor tiket, merk, atau model..."
                   maxlength="${BATAS.cari}"
                   value="${esc(state.cariRiwayat)}" aria-label="Cari riwayat" data-testid="input-cari-riwayat">
          </div>
          <button class="btn btn--secondary btn--filter" type="button" data-buka-filter-riwayat
                  aria-label="${adaFilterPeriodeRiwayat() ? 'Filter periode aktif: ' + labelFilterPeriode() : 'Filter berdasarkan periode waktu'}"
                  data-testid="btn-filter-periode">
            ${ikonFilter("btn-icon")}
            <span class="btn-filter-label">Periode</span>
            ${adaFilterPeriodeRiwayat() ? '<span class="badge-filter-count" aria-hidden="true">1</span>' : ''}
          </button>
          ${adaFilterPeriodeRiwayat() ? `
            <button class="btn btn--ghost btn--sm btn--reset-filter" type="button" data-reset-periode-riwayat aria-label="Hapus filter periode">
              Hapus Periode
            </button>
          ` : ''}
          <button class="btn btn--secondary btn--export" type="button" id="btn-ekspor-excel-riwayat"
                  data-ekspor-excel-riwayat data-testid="btn-ekspor-excel"
                  ${semua.length === 0 ? 'disabled' : ''}
                  aria-label="Ekspor rekap riwayat ke Excel (${semua.length} tiket)">
            ${ikonUnduh("btn-icon")}
            <span class="btn-export-label">Ekspor Excel</span>
          </button>
        </div>
      </section>

      <section class="card">
        ${daftarTampilF7.length ? `
        <div class="table-wrap">
          <table class="table history-table" data-testid="tabel-riwayat">
            <thead>
              <tr>
                <th style="width:145px">No. Tiket</th>
                <th style="width:115px">Tanggal</th>
                <th>Pelanggan</th>
                <th>Unit</th>
                <th>Keperluan</th>
                <th style="width:130px" class="num">Total</th>
                <th style="width:150px">Status</th>
                <th style="width:80px"></th>
              </tr>
            </thead>
            <tbody>
              ${daftarTampilF7.map(barisTabelRiwayat).join('')}
            </tbody>
          </table>
        </div>`
        : keadaanKosongF7(semuaRiwayat.length > 0)}
      </section>
    </div>`;

  const footerF7 = daftarTampilF7.length
    ? komponenPagination(state.pageF7, totalHalF7, semua.length, perHalF7, 'data-page-f7')
    : '';
  return kerangka('F7', 'Riwayat Selesai', TEKS.f7Sub, isi, {
    footer: footerF7,
    kepalaAksi: `
      <button class="btn btn--primary" data-go="F3" data-testid="btn-catat-baru">
        ${ikonTambah("btn-icon")}
        <span>Catat Pesanan Baru</span>
      </button>`
  });
}


function renderUlangRiwayat() {
  const { semuaRiwayat, semua } = ambilDataRiwayatF7();
  const perHalF7 = 10;
  const totalHalF7 = Math.max(1, Math.ceil(semua.length / perHalF7));
  if (state.pageF7 > totalHalF7) state.pageF7 = totalHalF7;
  if (state.pageF7 < 1) state.pageF7 = 1;
  const awalF7 = (state.pageF7 - 1) * perHalF7;
  const daftarTampilF7 = semua.slice(awalF7, awalF7 + perHalF7);

  const btnEkspor = $('#btn-ekspor-excel-riwayat');
  if (btnEkspor) {
    btnEkspor.disabled = semua.length === 0;
    btnEkspor.setAttribute('aria-label', `Ekspor rekap riwayat ke Excel (${semua.length} tiket)`);
  }

  const tbody = $('[data-testid="tabel-riwayat"] tbody');
  if (!tbody) { render(); return state.cariRiwayat.length; }
  tbody.innerHTML = daftarTampilF7.map(barisTabelRiwayat).join('') ||
    `<tr><td colspan="8">${keadaanKosongF7(semuaRiwayat.length > 0)}</td></tr>`;
  const footer = $('#wadah-footer');
  if (footer) {
    footer.innerHTML = semua.length
      ? komponenPagination(state.pageF7, totalHalF7, semua.length, perHalF7, 'data-page-f7')
      : '';
  }
  return state.cariRiwayat.length;
}
