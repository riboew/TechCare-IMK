'use strict';

/* =====================================================================
   9. F5 — DIAGNOSA & RINCIAN BIAYA
   ===================================================================== */
function renderF5() {
  const t = tiketAktif_();
  if (!t) return layarHilang('F5');

  const status = t.status;
  const bisaBaris = barisBisaDiedit(status);
  if (bisaBaris) siapkanAutosaveBiaya_(t);
  const bisaBatal = bisaDibatalkan(status);
  const total = hitungTotal(t.items);
  const terkunci = dataTerkunci(status);
  const aksi = aksiF5(t, total);

  const aksiHead = '';

  const isi = `
    <div class="stack">
      ${kepalaTiket(t, aksiHead)}

      <div class="detail-grid">
        <div class="stack">

          ${terkunci ? `<div class="locked-bar" data-testid="locked-bar">${esc(TEKS.terkunciBiaya)}</div>` : ''}

          <section class="note-box" data-testid="catatan-penting" aria-labelledby="lbl-catatan-f5">
            <div class="note-box-head" id="lbl-catatan-f5">
              <h2>Catatan Teknisi</h2>
              ${t.catatan ? `
                <button type="button" class="btn btn--ghost" data-aksi-toggle-sensor aria-label="Sensor catatan" data-testid="btn-toggle-sensor-f5">
                  ${state.sensorCatatanTampil ? 'Sembunyikan Catatan' : 'Tampilkan Catatan'}
                </button>
              ` : ''}
            </div>
            ${t.catatan
              ? `<div class="note-box-body ${!state.sensorCatatanTampil ? 'note-box-body--sensor' : ''}" data-testid="catatan-body-f5">${state.sensorCatatanTampil ? esc(t.catatan) : '•••••••• (Catatan dan PIN disembunyikan untuk privasi. Klik Tampilkan Catatan untuk membuka)'}</div>`
              : `<div class="note-box-body note-box-body--empty">${esc(TEKS.catatanKosong)}</div>`}
          </section>

          <section class="card" aria-labelledby="lbl-info-unit">
            <div class="card-head">
              <h2 id="lbl-info-unit">Informasi Unit &amp; Keluhan</h2>
              ${!terkunci ? `<button class="btn btn--sm" data-edit-tiket data-testid="btn-edit-data-f5">Ubah Data</button>` : ''}
            </div>
            <div class="card-body">
              ${identitasGrid(t)}
              <div style="margin-top:var(--sp-4);padding-top:var(--sp-3);border-top:1px solid var(--w-border)">
                <span class="id-k" style="display:block;margin-bottom:var(--sp-1)">Keluhan yang Dilaporkan</span>
                <p style="margin:0;font-size:var(--fs-body);color:var(--w-text);line-height:var(--lh-body)">${esc(t.masalah)}</p>
              </div>
            </div>
          </section>

          <section class="card" aria-labelledby="lbl-rincian">
            <div class="card-head">
              <div>
                <h2 id="lbl-rincian">Rincian Biaya</h2>
                <p class="field-hint">${t.items.length} baris · ${bisaBaris ? esc(TEKS.f5Hint) : 'Total dihitung otomatis.'}</p>
              </div>
              ${bisaBaris ? htmlStatusSimpanBiaya_(t) : ''}
            </div>
            <div class="table-wrap">${tabelRincian(t, bisaBaris)}</div>
            ${bisaBaris ? `
              <div class="card-body card-body--tight" style="display:flex;align-items:center;gap:var(--sp-3)">
                <button class="btn btn--dashed" data-tambah-baris data-testid="btn-tambah-baris"${t.items.length >= BATAS.maxItemBiaya ? ' disabled' : ''}>+ Tambah Baris Biaya</button>
                ${t.items.length >= BATAS.maxItemBiaya ? `<span class="field-hint">Maksimal ${BATAS.maxItemBiaya} baris tercapai.</span>` : ''}
              </div>` : ''}
          </section>

          ${bisaBatal ? `
            <div class="cancel-box">
              <span class="cancel-box-hint">Servis bisa dibatalkan selama unit belum selesai dikerjakan.</span>
              <button class="btn btn--danger-outline" data-modal="C" data-testid="btn-batalkan-f5">Batalkan Servis</button>
            </div>` : ''}
        </div>

        <aside class="stack stack--sm">
          <div class="card">
            <div class="card-head"><h3>Total</h3></div>
            <div class="card-body">
              <div class="totals">
                <div class="totals-row totals-row--sub"><span>Subtotal Sparepart</span><span data-testid="sub-sparepart">${formatRupiah(total.sparepart)}</span></div>
                <div class="totals-row totals-row--sub"><span>Subtotal Jasa</span><span data-testid="sub-jasa">${formatRupiah(total.jasa)}</span></div>
                <div class="totals-row totals-row--total"><span>Total</span><span data-testid="total-biaya">${formatRupiah(total.total)}</span></div>
              </div>
            </div>
          </div>

          <div class="next-action">
            <h3>Langkah berikutnya</h3>
            ${aksi.hint ? `<p class="hint">${aksi.hint}</p>` : ''}
            ${aksi.tombol}
          </div>

          <div class="card">
            <div class="card-head"><h3>Alur Status</h3></div>
            <div class="card-body">${alurStatus(t)}</div>
          </div>
        </aside>
      </div>
    </div>`;

  return kerangka('F5', 'Rincian Biaya', '', isi, { tanpaKepala: true });
}

function tabelRincian(t, bisaBaris) {
  if (!t.items.length) {
    return `
      <div class="empty" style="border:0;margin:var(--sp-5)" data-testid="rincian-kosong">
        <strong>Belum ada baris biaya.</strong>
        <p>${bisaBaris
          ? 'Tambahkan baris untuk mencatat sparepart atau jasa beserta harganya. Total dihitung otomatis.'
          : 'Biaya masih kosong pada tiket ini.'}</p>
      </div>`;
  }
  return `
    <table class="table table--fixed tabel-rincian-biaya" data-testid="tabel-rincian">
      <thead>
        <tr>
          <th style="width:140px">Jenis</th>
          <th>Deskripsi</th>
          <th style="width:135px" class="num">Biaya</th>
          ${bisaBaris ? '<th style="width:72px;text-align:center"><span class="sr-only">Hapus</span></th>' : ''}
        </tr>
      </thead>
      <tbody>
        ${t.items.map((it, i) => `
          <tr data-baris="${i}">
            <td>
              ${bisaBaris
                ? `<select class="select select--tight" data-item-jenis="${i}" aria-label="Jenis baris ${i + 1}">
                     <option${it.jenis === 'Sparepart' ? ' selected' : ''}>Sparepart</option>
                     <option${it.jenis === 'Jasa' ? ' selected' : ''}>Jasa</option>
                   </select>`
                : `<span class="chip-cat">${esc(it.jenis)}</span>`}
            </td>
            <td>
              ${bisaBaris
                ? `<input class="cell-item" data-item-nama="${i}" maxlength="${BATAS.item}" value="${esc(it.nama)}" placeholder="Contoh: LCD Panel 15.6 inci" aria-label="Nama item ${i + 1}">`
                : esc(it.nama || '(tanpa nama)')}
            </td>
            <td class="num">
              ${bisaBaris
                ? `<input class="cell-money" data-item-harga="${i}" inputmode="numeric" maxlength="15" value="${it.harga ? formatRupiah(it.harga) : ''}" placeholder="Rp 0" aria-label="Biaya baris ${i + 1}">`
                : `<span class="ticket-total">${formatRupiah(it.harga)}</span>`}
            </td>
            ${bisaBaris ? `
              <td style="text-align:center">
                ${state.barisKonfirmasiHapus === i
                  ? `<button type="button" class="btn-del--confirm" data-hapus-baris="${i}" aria-label="Konfirmasi hapus baris ${i + 1}" data-testid="btn-konfirm-hapus-${i}">Hapus?</button>`
                  : `<button type="button" class="btn-del" data-hapus-baris="${i}" aria-label="Hapus baris ${i + 1}" title="Hapus baris" data-testid="btn-hapus-${i}">&times;</button>`
                }
              </td>` : ''}
          </tr>`).join('')}
      </tbody>
    </table>`;
}

function aksiF5(t, total) {
  const s = t.status;
  if (s === 1) {
    return {
      hint: 'Setelah rincian lengkap, ajukan biaya ke pelanggan agar status beralih ke menunggu konfirmasi.',
      tombol: `<div class="btn-stack">
                 <button class="btn btn--primary btn--block btn--lg" data-aksi="ajukan" data-testid="btn-ajukan-biaya"><span>Ajukan Biaya ke Pelanggan</span> ${ikonPanah()}</button>
               </div>`
    };
  }
  if (s === 2) {
    return {
      hint: 'Kalau pelanggan setuju, tandai mulai mengerjakan. Data akan terkunci sejak saat itu.',
      tombol: `<div class="btn-stack">
                 <button class="btn btn--wa btn--block" data-wa="estimasi" data-testid="btn-wa-estimasi">${ikonWA()} <span>Kirim Estimasi</span></button>
                 <button class="btn btn--primary btn--block btn--lg" data-aksi="mulai" data-testid="btn-mulai-dikerjakan"><span>Mulai Mengerjakan</span> ${ikonPanah()}</button>
               </div>`
    };
  }
  if (s === 3) {
    return {
      hint: 'Setelah pekerjaan selesai dan unit lolos tes, terbitkan tagihan untuk pelanggan. Rincian akan terkunci.',
      tombol: `<div class="btn-stack">
                 <button class="btn btn--primary btn--block btn--lg" data-aksi="terbitkan" data-testid="btn-terbitkan"><span>Selesai &amp; Terbitkan Tagihan</span> ${ikonPanah()}</button>
               </div>`
    };
  }
  if (s === 4) {
    return {
      hint: 'Tagihan sudah terbit.',
      tombol: `<div class="btn-stack">
                 <button class="btn btn--primary btn--block" data-go="F6" data-tiket="${esc(t.id)}" data-testid="btn-lihat-kwitansi"><span>Lihat Tagihan</span> ${ikonPanah()}</button>
               </div>`
    };
  }
  return {
    hint: 'Tiket ini sudah ditutup.',
    tombol: `<div class="btn-stack">
                <button class="btn btn--block" data-go="F6" data-tiket="${esc(t.id)}"><span>Lihat Kuitansi (arsip)</span> ${ikonPanah()}</button>
             </div>`
  };
}

function segarkanTotal() {
  const t = tiketAktif_();
  if (!t) return;
  const total = hitungTotal(t.items);
  const a = $('[data-testid="sub-sparepart"]');
  const b = $('[data-testid="sub-jasa"]');
  const c = $('[data-testid="total-biaya"]');
  if (a) a.textContent = formatRupiah(total.sparepart);
  if (b) b.textContent = formatRupiah(total.jasa);
  if (c) c.textContent = formatRupiah(total.total);
}
