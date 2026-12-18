'use strict';

/* =====================================================================
   modal-filter.js - Modal pemilih filter: kategori perangkat dan periode riwayat
   ===================================================================== */

function gambarModalFilterKategori(box, layer) {
    layer.hidden = false;
    box.classList.remove('modal--lebar', 'modal--aksen-hijau', 'modal--aksen-merah', 'modal--aksen-netral');
    box.classList.add('modal--aksen-brand');
    const aktif = tiketAktif(state.tiket);
    const hitungKategori = {
      semua: aktif.length,
      Laptop: aktif.filter(t => t.kategori === 'Laptop').length,
      Smartphone: aktif.filter(t => t.kategori === 'Smartphone').length,
      Tablet: aktif.filter(t => t.kategori === 'Tablet').length,
      Lainnya: aktif.filter(t => !['Laptop', 'Smartphone', 'Tablet'].includes(t.kategori)).length
    };
    const terpilih = state.modalDraft ? state.modalDraft.kategori : state.filterKategori;

    const opsi = [
      { id: null, label: 'Semua Kategori', count: hitungKategori.semua },
      { id: 'Laptop', label: 'Laptop', count: hitungKategori.Laptop },
      { id: 'Smartphone', label: 'Smartphone', count: hitungKategori.Smartphone },
      { id: 'Tablet', label: 'Tablet', count: hitungKategori.Tablet },
      { id: 'Lainnya', label: 'Lainnya', count: hitungKategori.Lainnya }
    ];

    box.innerHTML = `
      <div class="modal-body">
        <h2 id="modal-title">Filter Kategori Perangkat</h2>
        <p>Saring antrean pesanan aktif berdasarkan jenis perangkat.</p>

        <div class="field">
          <div class="kategori-modal-list" role="radiogroup" aria-label="Pilih kategori perangkat">
            ${opsi.map(o => `
              <button type="button" class="kategori-modal-opt" role="radio"
                      data-pilih-kat="${o.id === null ? 'semua' : esc(o.id)}"
                      aria-checked="${terpilih === o.id}"
                      data-testid="opt-kat-${o.id === null ? 'semua' : metaSlug(o.id)}">
                <span>${esc(o.label)}</span>
                <span class="chip-count">${o.count}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn btn--ghost" data-reset-kategori-modal type="button">Atur Ulang</button>
        <button class="btn" data-modal-tutup type="button">Batal</button>
        <button class="btn btn--primary" data-terapkan-kategori-modal type="button">Terapkan Kategori</button>
      </div>`;
}

function gambarModalFilterRiwayat(box, layer) {
    layer.hidden = false;
    box.classList.remove('modal--lebar', 'modal--aksen-hijau', 'modal--aksen-merah', 'modal--aksen-netral');
    box.classList.add('modal--aksen-brand');
    const d = state.modalDraft || { tahun: '', bulan: '', tanggal: '', status: 'semua' };

    // Dapatkan daftar tahun unik HANYA dari tiket riwayat yang ada
    const tahunSet = new Set();
    tiketRiwayat(state.tiket).forEach(t => {
      const match = String(t.id).match(/^TC-(\d{4})/);
      if (match) tahunSet.add(match[1]);
    });
    const tahunList = Array.from(tahunSet).sort().reverse();

    const bulanList = [
      { v: '01', l: '01 - Januari' },
      { v: '02', l: '02 - Februari' },
      { v: '03', l: '03 - Maret' },
      { v: '04', l: '04 - April' },
      { v: '05', l: '05 - Mei' },
      { v: '06', l: '06 - Juni' },
      { v: '07', l: '07 - Juli' },
      { v: '08', l: '08 - Agustus' },
      { v: '09', l: '09 - September' },
      { v: '10', l: '10 - Oktober' },
      { v: '11', l: '11 - November' },
      { v: '12', l: '12 - Desember' }
    ];

    const maxHari = (d.tahun && d.bulan) ? new Date(Number(d.tahun), Number(d.bulan), 0).getDate() : 31;
    const tanggalList = [];
    for (let i = 1; i <= maxHari; i++) {
      tanggalList.push(String(i).padStart(2, '0'));
    }

    const bulanDisabled = !d.tahun;
    const tanggalDisabled = !d.tahun || !d.bulan;

    box.innerHTML = `
      <div class="modal-body">
        <h2 id="modal-title">Filter Periode Riwayat</h2>
        <p>Saring arsip tiket berdasarkan waktu masuk pesanan servis.</p>

        <div class="field">
          <label class="field-label" style="font-weight:var(--fw-bold)">Pilih Waktu</label>
          <div class="filter-tanggal-row">
            <div class="filter-col">
              <label class="field-label" for="flt-tahun">Tahun</label>
              <select class="select" id="flt-tahun" data-modal-fokus>
                <option value="">Pilih tahun</option>
                ${tahunList.map(y => `<option value="${y}"${d.tahun === y ? ' selected' : ''}>${y}</option>`).join('')}
              </select>
            </div>
            <div class="filter-col">
              <label class="field-label" for="flt-bulan">Bulan <span class="opt">opsional</span></label>
              <select class="select" id="flt-bulan" ${bulanDisabled ? 'disabled' : ''}>
                <option value="">Semua bulan</option>
                ${bulanList.map(b => `<option value="${b.v}"${d.bulan === b.v ? ' selected' : ''}>${b.l}</option>`).join('')}
              </select>
            </div>
            <div class="filter-col">
              <label class="field-label" for="flt-tanggal">Tanggal <span class="opt">opsional</span></label>
              <select class="select" id="flt-tanggal" ${tanggalDisabled ? 'disabled' : ''}>
                <option value="">Semua tanggal</option>
                ${tanggalList.map(t => `<option value="${t}"${d.tanggal === t ? ' selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn btn--ghost" data-reset-filter-modal type="button">Atur Ulang</button>
        <button class="btn" data-modal-tutup type="button">Batal</button>
        <button class="btn btn--primary" data-terapkan-filter-modal type="button">Terapkan Periode</button>
      </div>`;
}
