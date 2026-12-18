'use strict';

/* =====================================================================
   10. F6 — KWITANSI
   ===================================================================== */
function renderF6() {
  const t = tiketAktif_();
  if (!t) return layarHilang('F6');

  const total = hitungTotal(t.items);
  const st = t.status;
  const isBilling = st === 4;

  const stamp = st === 5 ? { k: 'stamp--paid', t: 'Lunas' } : null;

  const logBatal = (t.log || []).filter(x => x.status === 6).pop();
  const tglBatal = logBatal ? logBatal.pada : (t.dibatalkanPada || t.selesaiPada || t.dibuatPada);

  const logLunas = (t.log || []).filter(x => x.status === 5).pop();
  const tglLunas = t.pembayaran && t.pembayaran.pada ? t.pembayaran.pada : (logLunas ? logLunas.pada : (t.selesaiPada || t.dibuatPada));
  const metodeBayar = t.pembayaran && t.pembayaran.metode ? t.pembayaran.metode : 'Tunai';

  const kembali = (st === 5 || st === 6 || state.asal === 'F7') ? 'F7' : 'F2';
  const labelKembali = kembali === 'F7' ? 'Riwayat Selesai' : 'Pesanan Aktif';

  const aksiHead = '';

  const penanda = st === 5
    ? `<div class="locked-bar locked-bar--paid" data-testid="badge-lunas">
         Sudah diambil &amp; lunas${t.pembayaran ? ' · ' + esc(t.pembayaran.metode) : ''}${t.pembayaran ? ' · ' + esc(formatTanggalJam(t.pembayaran.pada)) : ''}
       </div>`
    : st === 6
      ? `<div class="locked-bar locked-bar--void" data-testid="badge-batal">
           Dibatalkan${t.alasanBatal ? ': ' + esc(t.alasanBatal) : ''}
         </div>`
      : '';

  const isi = `
    <div class="stack">
      <div class="ticket-head">
        <div>
          <button class="back" data-go="${kembali}" data-testid="btn-kembali">
            <span aria-hidden="true">&#8592;</span> ${labelKembali}
          </button>
          <div class="ticket-head-title">
            <span class="ticket-head-no">${esc(t.id)}</span>
            ${badgeStatus(t.status)}
          </div>
          <div class="ticket-head-meta">${esc(t.merk)} ${esc(t.model)} &nbsp;·&nbsp; ${esc(t.pelanggan)}</div>
        </div>
      </div>

      <div class="receipt-wrap">
        ${isBilling ? `
        <article class="billing-doc" data-testid="billing">
          <header class="billing-head">
            <div>
              <div class="billing-brand-title">
                <span class="brand-mark" aria-hidden="true" style="width:28px;height:28px;font-size:var(--fs-label);border-radius:var(--r-full);background:var(--w-brand);color:var(--w-text-inv);display:inline-grid;place-items:center;font-weight:var(--fw-bold)">TC</span>
                <span>${esc(STORE.namaLengkap)}</span>
              </div>
              <div class="billing-store-sub">${esc(STORE.alamat)} &nbsp;·&nbsp; ${esc(STORE.kontak)}</div>
            </div>
            <div class="billing-head-meta">
              <span class="billing-doc-label">Lembar Tagihan Servis</span>
              <span class="billing-doc-no">${esc(t.id)}</span>
              <span class="billing-badge-unpaid" data-testid="badge-tagihan-unpaid">Menunggu Pembayaran</span>
            </div>
          </header>

          <div class="billing-info-panel">
            <div class="billing-info-grid">
              <div class="billing-info-item">
                <span class="billing-info-label">Pelanggan</span>
                <span class="billing-info-value">${esc(t.pelanggan)}</span>
              </div>
              <div class="billing-info-item">
                <span class="billing-info-label">Nomor WhatsApp</span>
                <span class="billing-info-value billing-info-value--mono">${esc(t.wa)}</span>
              </div>
              <div class="billing-info-item">
                <span class="billing-info-label">Tanggal Masuk</span>
                <span class="billing-info-value">${esc(formatTanggal(t.dibuatPada))} · ${esc(formatJam(t.dibuatPada))}</span>
              </div>
              <div class="billing-info-item">
                <span class="billing-info-label">Unit Perangkat</span>
                <span class="billing-info-value billing-info-value--brand">${esc(t.merk)} ${esc(t.model)}${t.seri ? ' · ' + esc(t.seri) : ''}</span>
              </div>
              <div class="billing-info-item">
                <span class="billing-info-label">Kategori</span>
                <span class="billing-info-value">${esc(t.kategori)}</span>
              </div>
              <div class="billing-info-item">
                <span class="billing-info-label">Keperluan Servis</span>
                <span class="billing-info-value">${esc(t.keperluan)}</span>
              </div>
            </div>
          </div>

          <div class="billing-table-panel">
            <table class="billing-table" data-testid="tabel-billing">
              <thead>
                <tr>
                  <th style="width:48px;text-align:center">No</th>
                  <th>Deskripsi</th>
                  <th style="width:130px">Kategori</th>
                  <th style="width:170px" class="num">Biaya</th>
                </tr>
              </thead>
              <tbody>
                ${t.items.length ? t.items.map((it, i) => `
                  <tr>
                    <td style="text-align:center;color:var(--w-text-3)">${i + 1}</td>
                    <td><strong>${esc(it.nama || '(tanpa nama)')}</strong></td>
                    <td><span class="chip-cat">${esc(it.jenis)}</span></td>
                    <td class="num">${formatRupiah(it.harga)}</td>
                  </tr>`).join('') : `
                  <tr><td colspan="4" style="text-align:center;color:var(--w-text-3);padding:var(--sp-4)">Tidak ada rincian biaya pada tiket ini.</td></tr>
                `}
              </tbody>
            </table>
          </div>

          <div class="billing-totals-row">
            <div class="billing-totals-box">
              <div class="billing-totals-line">
                <span>Subtotal Sparepart</span>
                <span>${formatRupiah(total.sparepart)}</span>
              </div>
              <div class="billing-totals-line">
                <span>Subtotal Jasa</span>
                <span>${formatRupiah(total.jasa)}</span>
              </div>
              <div class="billing-totals-line billing-totals-line--final">
                <span>Total Tagihan</span>
                <span data-testid="total-billing">${formatRupiah(total.total)}</span>
              </div>
            </div>
          </div>

          <footer class="billing-foot">
            <div class="billing-foot-card">
              <span class="billing-foot-title">Keluhan &amp; Catatan Unit</span>
              <p class="billing-foot-text"><strong>Keluhan:</strong> ${esc(t.masalah)}</p>
              ${t.catatan ? `<p class="billing-foot-text" style="margin-top:4px"><strong>Catatan Teknisi:</strong> ${esc(t.catatan)}</p>` : ''}
            </div>
            <div class="billing-foot-card">
              <span class="billing-foot-title">Petunjuk Pengambilan &amp; Pembayaran</span>
              <p class="billing-foot-text">Unit telah selesai diperbaiki dan siap diambil. Pembayaran dapat dilakukan via Tunai, Transfer Bank, atau QRIS saat serah terima di meja counter.</p>
              <p class="billing-foot-text" style="margin-top:4px;color:var(--w-text-3);font-size:var(--fs-xs)">Kwitansi lunas resmi akan diterbitkan setelah pembayaran diselesaikan.</p>
            </div>
          </footer>
        </article>
        ` : st === 6 ? `
        <article class="doc-sheet" data-testid="surat-pengembalian">
          <header class="doc-sheet-head">
            <div class="doc-sheet-brand">
              <div class="store-name">${esc(STORE.namaLengkap)}</div>
              <div class="store-addr">${esc(STORE.alamat)}</div>
              <div class="store-contact">Kontak: ${esc(STORE.kontak)}</div>
            </div>
            <div class="doc-sheet-meta">
              <h2 class="doc-sheet-title">SURAT PENGEMBALIAN UNIT</h2>
              <div class="doc-sheet-no">${esc(t.id)}</div>
              <div class="doc-sheet-date">Dibatalkan: ${esc(formatTanggal(tglBatal))} · ${esc(formatJam(tglBatal))}</div>
            </div>
          </header>

          <div class="doc-status-banner">
            <strong>Status Pembatalan:</strong> Unit diserahkan kembali kepada pemilik tanpa tindakan servis lanjutan. Seluruh komponen toko telah dilepas dan unit dikembalikan dalam kondisi semula.
          </div>

          <section>
            <div class="doc-sheet-subtitle">Identitas Pelanggan &amp; Perangkat</div>
            <div class="doc-grid">
              <div class="doc-field"><span class="doc-k">Nama Pelanggan</span><span class="doc-v">${esc(t.pelanggan)}</span></div>
              <div class="doc-field"><span class="doc-k">No. WhatsApp</span><span class="doc-v doc-v--mono">${esc(t.wa)}</span></div>
              <div class="doc-field"><span class="doc-k">Perangkat</span><span class="doc-v doc-v--bold">${esc(t.merk)} ${esc(t.model)}</span></div>
              <div class="doc-field"><span class="doc-k">Nomor Seri (S/N)</span><span class="doc-v doc-v--mono">${esc(t.seri || '-')}</span></div>
              <div class="doc-field"><span class="doc-k">Tanggal Masuk</span><span class="doc-v">${esc(formatTanggal(t.dibuatPada))} · ${esc(formatJam(t.dibuatPada))}</span></div>
              <div class="doc-field"><span class="doc-k">Tanggal Dibatalkan</span><span class="doc-v">${esc(formatTanggal(tglBatal))} · ${esc(formatJam(tglBatal))}</span></div>
              <div class="doc-field" style="grid-column:1 / -1"><span class="doc-k">Keperluan Awal</span><span class="doc-v">${esc(t.keperluan)}</span></div>
            </div>
          </section>

          <section style="display:flex;flex-direction:column;gap:var(--sp-3)">
            <div class="doc-block">
              <span class="doc-k">Alasan Pembatalan:</span>
              <p class="doc-text" style="font-weight:var(--fw-semi);color:var(--w-red-text)">${esc(t.alasanBatal || 'Dibatalkan oleh pelanggan / servis tidak dilanjutkan.')}</p>
            </div>
            <div class="doc-block">
              <span class="doc-k">Kelengkapan Unit yang Diserahkan Kembali:</span>
              <p class="doc-text">${t.catatan ? esc(t.catatan) : 'Unit perangkat bawaan diserahkan kembali lengkap tanpa kekurangan.'}</p>
            </div>
          </section>

          <section style="background:var(--w-surface-2);border:1px solid var(--w-border);border-radius:var(--r-sm);padding:var(--sp-3) var(--sp-4);display:flex;justify-content:space-between;align-items:center">
            <div>
              <span class="doc-k" style="text-transform:uppercase;letter-spacing:.03em">Biaya Pemeriksaan &amp; Pembatalan</span>
              <div style="font-size:var(--fs-xs);color:var(--w-text-3);margin-top:2px">Tidak ada pungutan biaya servis atas pembatalan ini.</div>
            </div>
            <div style="font-size:var(--fs-xl);font-weight:var(--fw-bold);color:var(--w-text);font-variant-numeric:tabular-nums">Rp 0 (Bebas Biaya)</div>
          </section>

          <section class="doc-sheet-terms" style="background:var(--w-surface-2);border-color:var(--w-border)">
            <h4 style="color:var(--w-text-2)">Pernyataan Pelepasan Tanggung Jawab:</h4>
            <ol style="color:var(--w-text-2)">
              <li>Pelanggan telah memeriksa kondisi fisik unit dan memastikan seluruh kelengkapan bawaan telah diterima kembali dengan benar.</li>
              <li>Dengan ditandatanganinya lembar ini, pihak konter TechCare dinyatakan bebas dari segala tuntutan atau klaim lebih lanjut terkait unit servis tersebut.</li>
            </ol>
          </section>

          <footer class="doc-sheet-signs">
            <div class="doc-sign-col">
              <span>Pelanggan / Penerima Kembali,</span>
              <div class="doc-sign-line"></div>
              <span>(${esc(t.pelanggan)})</span>
            </div>
            <div class="doc-sign-col">
              <span>Petugas Konter / Penyerah,</span>
              <div class="doc-sign-line"></div>
              <span>(${esc(STORE.namaSingkat || 'TechCare')})</span>
            </div>
          </footer>
        </article>
        ` : `
        <article class="receipt${stamp ? ' receipt--stamped' : ''}" data-testid="kwitansi">
          <header class="receipt-head">
            <div>
              <div class="store-name">${esc(STORE.namaLengkap)}</div>
              <div class="store-addr">${esc(STORE.alamat)}<br>${esc(STORE.kontak)}</div>
            </div>
            <div class="doc-title">
              <h2>KWITANSI</h2>
              <div class="doc-no">${esc(t.id)}</div>
            </div>
          </header>

          <div class="receipt-perforation" aria-hidden="true">
            ${stamp ? `<div class="stamp ${stamp.k}">${esc(stamp.t)}</div>` : ''}
          </div>

          <div class="receipt-meta">
            <div class="meta-item"><span class="meta-k">Pelanggan</span><span class="meta-v">${esc(t.pelanggan)}</span></div>
            <div class="meta-item"><span class="meta-k">Nomor WhatsApp</span><span class="meta-v">${esc(t.wa)}</span></div>
            <div class="meta-item"><span class="meta-k">Tanggal Masuk</span><span class="meta-v">${esc(formatTanggal(t.dibuatPada))} · ${esc(formatJam(t.dibuatPada))}</span></div>
            <div class="meta-item"><span class="meta-k">Tanggal Lunas &amp; Pengambilan</span><span class="meta-v" style="color:var(--w-green-text)">${esc(formatTanggal(tglLunas))} · ${esc(formatJam(tglLunas))} (${esc(metodeBayar)})</span></div>
            <div class="meta-item"><span class="meta-k">Unit</span><span class="meta-v">${esc(t.merk)} ${esc(t.model)}${t.seri ? ' · ' + esc(t.seri) : ''}</span></div>
            <div class="meta-item"><span class="meta-k">Keperluan</span><span class="meta-v">${esc(t.keperluan)}</span></div>
          </div>

          <div class="receipt-body">
            ${t.items.length ? `
              <div class="table-wrap">
                <table class="table">
                  <thead><tr><th style="width:44px">No</th><th>Rincian Komponen / Jasa</th><th style="width:104px">Jenis</th><th style="width:150px" class="num">Biaya</th></tr></thead>
                  <tbody>
                    ${t.items.map((it, i) => `
                      <tr>
                        <td>${i + 1}</td>
                        <td>${esc(it.nama || '(tanpa nama)')}</td>
                        <td><span class="chip-cat">${esc(it.jenis)}</span></td>
                        <td class="num">${formatRupiah(it.harga)}</td>
                      </tr>`).join('')}
                  </tbody>
                </table>
              </div>` : `<p style="color:var(--w-text-3)">Tidak ada rincian biaya pada tiket ini.</p>`}

            <div class="receipt-total">
              <span class="k">Total Lunas</span>
              <span class="v" data-testid="total-kwitansi">${formatRupiah(total.total)}</span>
            </div>
          </div>

          <footer class="receipt-foot">
            <div class="receipt-foot-grid">
              <div class="receipt-foot-left">
                <div class="foot-block">
                  <h3>Keluhan Dilaporkan</h3>
                  <p>${esc(t.masalah)}</p>
                </div>
                <div class="foot-block" style="margin-top:var(--sp-3)">
                  <h3>Catatan &amp; Kelengkapan</h3>
                  <p>${t.catatan ? esc(t.catatan) : 'Tidak ada catatan.'}</p>
                </div>
              </div>
              <div class="receipt-foot-right" style="display:flex;justify-content:flex-end">
                <div class="doc-sign-col" style="width:190px">
                  <span>Kasir / Penerima Pembayaran,</span>
                  <div class="doc-sign-line" style="height:48px"></div>
                  <span>(${esc(STORE.namaSingkat || 'TechCare')})</span>
                </div>
              </div>
            </div>
            <div class="guarantee">${esc(STORE.garansi)}</div>
          </footer>
        </article>
        `}

        <aside class="stack stack--sm">
          ${penanda ? `<div class="card"><div class="card-body">${penanda}</div></div>` : ''}

          <div class="next-action">
            <h3>Langkah berikutnya</h3>
            ${st === 4
              ? `<p class="hint">Kabari pelanggan bahwa unitnya siap diambil. Setelah dibayar, tekan tombol serah terima.</p>
                 <div class="btn-stack">
                   <button class="btn btn--wa btn--block" data-wa="siap-diambil" data-testid="btn-wa-siap-diambil">${ikonWA()} <span>Kabari Siap Diambil</span></button>
                   <button class="btn btn--primary btn--block" data-modal="B" data-testid="btn-serah-terima-side"><span>Serah Terima &amp; Bayar</span> ${ikonPanah()}</button>
                 </div>`
              : st === 5
                ? `<p class="hint">Unit telah diserahkan dan pembayaran telah lunas. Kwitansi resmi tersimpan di Riwayat Selesai.</p>
                   <div class="btn-stack">
                     <button class="btn btn--wa btn--block" data-wa="kwitansi" data-testid="btn-wa-kwitansi">${ikonWA()} <span>Kirim Kwitansi</span></button>
                     <button class="btn btn--block" type="button" data-cetak-dokumen="KWITANSI" data-tiket-id="${esc(t.id)}" data-testid="btn-cetak-kwitansi">${ikonCetak()} <span>Cetak Kwitansi</span></button>
                   </div>`
                : st === 6
                  ? `<p class="hint">Servis unit ini telah dibatalkan. Berikan lembar surat pengembalian saat unit diserahkan kembali ke pelanggan.</p>
                     <div class="btn-stack">
                       <button class="btn btn--block" type="button" data-cetak-dokumen="SURAT_PENGEMBALIAN" data-tiket-id="${esc(t.id)}" data-testid="btn-cetak-pengembalian">${ikonCetak()} <span>Cetak Surat Pengembalian</span></button>
                     </div>`
                  : `<p class="hint">${esc(TEKS.f6Hint)}</p>`}
          </div>

          <div class="card">
            <div class="card-head"><h3>Alur Status</h3></div>
            <div class="card-body">${alurStatus(t)}</div>
          </div>
        </aside>
      </div>
    </div>`;

  const judulLayar = st === 4 ? 'Billing Tagihan' : st === 5 ? 'Kwitansi Pembayaran' : 'Surat Pengembalian Unit';
  return kerangka('F6', judulLayar, '', isi, { tanpaKepala: true });
}

