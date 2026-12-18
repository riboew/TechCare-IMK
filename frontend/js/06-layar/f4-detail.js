'use strict';

/* =====================================================================
   8. F4 — DETAIL: FASE PEMERIKSAAN
   ===================================================================== */
function renderF4() {
  const t = tiketAktif_();
  if (!t) return layarHilang('F4');

  const bisaEdit = !dataTerkunci(t.status);
  const bisaBatal = bisaDibatalkan(t.status);

  const aksiHead = '';

  const isi = `
    <div class="stack">
      ${kepalaTiket(t, aksiHead)}

      <div class="detail-grid">
        <div class="stack">
          <section class="note-box" data-testid="catatan-penting" aria-labelledby="lbl-catatan">
            <div class="note-box-head" id="lbl-catatan">
              <h2>Catatan Teknisi</h2>
              ${t.catatan ? `
                <button type="button" class="btn btn--ghost" data-aksi-toggle-sensor aria-label="Sensor catatan" data-testid="btn-toggle-sensor-f4">
                  ${state.sensorCatatanTampil ? 'Sembunyikan Catatan' : 'Tampilkan Catatan'}
                </button>
              ` : ''}
            </div>
            ${t.catatan
              ? `<div class="note-box-body ${!state.sensorCatatanTampil ? 'note-box-body--sensor' : ''}" data-testid="catatan-body">${state.sensorCatatanTampil ? esc(t.catatan) : '•••••••• (Catatan dan PIN disembunyikan untuk privasi. Klik Tampilkan Catatan untuk membuka)'}</div>`
              : `<div class="note-box-body note-box-body--empty">${esc(TEKS.catatanKosong)}</div>`}
          </section>

          <section class="card" aria-labelledby="lbl-identitas">
            <div class="card-head">
              <h2 id="lbl-identitas">Informasi Unit &amp; Pelanggan</h2>
              ${bisaEdit
                ? `<button class="btn btn--sm" data-edit-tiket data-testid="btn-edit-data-2">Ubah Data</button>`
                : `<span class="locked-bar" data-testid="locked-bar">${esc(TEKS.terkunci)}</span>`}
            </div>
            <div class="card-body">${identitasGrid(t)}</div>
          </section>

          <section class="card">
            <div class="card-head"><h2>Keluhan yang Dilaporkan</h2></div>
            <div class="card-body"><p style="font-size:var(--fs-md)">${esc(t.masalah)}</p></div>
          </section>

          ${bisaBatal ? `
            <div class="cancel-box">
              <span class="cancel-box-hint">Kalau unit tidak jadi dikerjakan, servisnya bisa dibatalkan dari sini.</span>
              <button class="btn btn--danger-outline" data-modal="C" data-testid="btn-batalkan-f4">Batalkan Servis</button>
            </div>` : ''}
        </div>

        <aside class="stack stack--sm">
          <div class="next-action">
            <h3>Langkah berikutnya</h3>
            <p class="hint">Berikan tanda terima ke pelanggan, lalu periksa unit untuk mencatat estimasi biaya perbaikan.</p>
            <div class="btn-stack">
              <button class="btn btn--wa btn--block" data-wa="tanda-terima" data-testid="btn-wa-tanda-terima">${ikonWA()} <span>Kirim Tanda Terima</span></button>
              <button class="btn btn--block" type="button" data-cetak-dokumen="TANDA_TERIMA" data-tiket-id="${esc(t.id)}" data-testid="btn-cetak-tanda-terima">${ikonCetak()} <span>Cetak Tanda Terima</span></button>
              <button class="btn btn--primary btn--block" data-aksi="diagnosa" data-testid="btn-mulai-diagnosa-side"><span>Mulai Diagnosa</span> ${ikonPanah()}</button>
            </div>
          </div>

          <div class="card">
            <div class="card-head"><h3>Alur Status</h3></div>
            <div class="card-body">${alurStatus(t)}</div>
          </div>

          <div class="card">
            <div class="card-head"><h3>Kontak Pelanggan</h3></div>
            <div class="card-body">
              <div class="id-item"><span class="id-k">Nama</span><span class="id-v">${esc(t.pelanggan)}</span></div>
              <div class="id-item" style="margin-top:var(--sp-3)"><span class="id-k">WhatsApp</span><span class="id-v id-v--mono">${esc(t.wa)}</span></div>
            </div>
          </div>
        </aside>
      </div>
    </div>`;

  return kerangka('F4', 'Detail Tiket', '', isi, { tanpaKepala: true });
}

function kepalaTiket(t, aksiHtml) {
  return `
    <div class="ticket-head">
      <div>
        <button class="back" data-go="F2" data-testid="btn-kembali">
          <span aria-hidden="true">&#8592;</span> Pesanan Aktif
        </button>
        <div class="ticket-head-title">
          <span class="ticket-head-no" data-testid="judul-tiket">${esc(t.id)}</span>
          ${badgeStatus(t.status)}
        </div>
        <div class="ticket-head-meta">
          ${esc(t.merk)} ${esc(t.model)}${t.seri ? ' · ' + esc(t.seri) : ''}
          &nbsp;·&nbsp; ${esc(t.pelanggan)}
          &nbsp;·&nbsp; Masuk ${esc(formatTanggalJam(t.dibuatPada))}
        </div>
      </div>
      ${aksiHtml ? `<div class="ticket-head-aksi">${aksiHtml}</div>` : ''}
    </div>`;
}

function identitasGrid(t) {
  return `
    <div class="identitas-grid">
      <div class="id-item"><span class="id-k">Nama Pelanggan</span><span class="id-v">${esc(t.pelanggan)}</span></div>
      <div class="id-item"><span class="id-k">Nomor WhatsApp</span><span class="id-v id-v--mono">${esc(t.wa)}</span></div>
      <div class="id-item"><span class="id-k">Kategori Perangkat</span><span class="id-v">${esc(t.kategori)}</span></div>
      <div class="id-item"><span class="id-k">Merk &amp; Model</span><span class="id-v id-v--brand">${esc(t.merk)} ${esc(t.model)}</span></div>
      <div class="id-item"><span class="id-k">Seri / S/N</span><span class="id-v id-v--mono">${t.seri ? esc(t.seri) : '-'}</span></div>
      <div class="id-item"><span class="id-k">Kategori Keperluan</span><span class="id-v">${esc(t.keperluan)}</span></div>
    </div>`;
}

function alurStatus(t) {
  const dibatalkan = t.status === 6;
  const langkah = [
    { n: 1, judul: 'Pemeriksaan' },
    { n: 2, judul: 'Menunggu Konfirmasi Biaya' },
    { n: 3, judul: 'Sedang Dikerjakan' },
    { n: 4, judul: 'Siap Diambil' },
    { n: 5, judul: 'Sudah Diambil' }
  ];
  const waktu = (n) => {
    const l = t.log.filter(x => x.status === n).pop();
    return l ? formatTanggalJam(l.pada) : '';
  };
  const posisi = t.status;

  return `<div class="flow">
    ${langkah.map(l => {
      const selesai = !dibatalkan && posisi > l.n;
      const sekarang = !dibatalkan && posisi === l.n;
      return `<div class="flow-step ${selesai ? 'flow-done' : ''} ${sekarang ? 'flow-now' : ''}">
        <div class="flow-rail">
          <span class="flow-dot" aria-hidden="true">${selesai ? '&#10003;' : l.n}</span>
          <span class="flow-line"></span>
        </div>
        <div class="flow-body">
          <div class="flow-title">${esc(l.judul)}</div>
          <div class="flow-time">${waktu(l.n) ? esc(waktu(l.n)) : (sekarang ? 'Sekarang' : '-')}</div>
        </div>
      </div>`;
    }).join('')}
    ${dibatalkan ? `
      <div class="flow-step flow-cancel">
        <div class="flow-rail"><span class="flow-dot" aria-hidden="true">&times;</span></div>
        <div class="flow-body">
          <div class="flow-title">Dibatalkan</div>
          <div class="flow-time">${esc(waktu(6))}</div>
        </div>
      </div>` : ''}
  </div>`;
}
