'use strict';

/* =====================================================================
   modal-dokumen.js - Modal pratinjau dokumen cetak (tanda terima)
   ===================================================================== */

function gambarModalTandaTerima(box, layer, t) {
    box.innerHTML = docTandaTerimaModal(t);
    layer.hidden = false;
}

function docTandaTerimaModal(t) {
  return `
    <div class="modal-body" style="padding:var(--sp-4)">
      <article class="doc-sheet" data-testid="lembar-tanda-terima">
        <header class="doc-sheet-head">
          <div class="doc-sheet-brand">
            <div class="store-name">${esc(STORE.namaLengkap)}</div>
            <div class="store-addr">${esc(STORE.alamat)}</div>
            <div class="store-contact">Kontak: ${esc(STORE.kontak)}</div>
          </div>
          <div class="doc-sheet-meta">
            <h2 class="doc-sheet-title">TANDA TERIMA SERVIS</h2>
            <div class="doc-sheet-no">${esc(t.id)}</div>
            <div class="doc-sheet-date">${esc(formatTanggal(t.dibuatPada))} · ${esc(formatJam(t.dibuatPada))}</div>
          </div>
        </header>

        <section>
          <div class="doc-sheet-subtitle">Identitas Pelanggan &amp; Perangkat</div>
          <div class="doc-grid">
            <div class="doc-field"><span class="doc-k">Nama Pelanggan</span><span class="doc-v">${esc(t.pelanggan)}</span></div>
            <div class="doc-field"><span class="doc-k">No. WhatsApp</span><span class="doc-v doc-v--mono">${esc(t.wa)}</span></div>
            <div class="doc-field"><span class="doc-k">Kategori</span><span class="doc-v">${esc(t.kategori)}</span></div>
            <div class="doc-field"><span class="doc-k">Merk &amp; Model</span><span class="doc-v doc-v--bold">${esc(t.merk)} ${esc(t.model)}</span></div>
            <div class="doc-field"><span class="doc-k">Nomor Seri (S/N)</span><span class="doc-v doc-v--mono">${esc(t.seri || '-')}</span></div>
            <div class="doc-field"><span class="doc-k">Keperluan Servis</span><span class="doc-v">${esc(t.keperluan)}</span></div>
          </div>
        </section>

        <section style="display:flex;flex-direction:column;gap:var(--sp-3)">
          <div class="doc-block">
            <span class="doc-k">Keluhan yang Dilaporkan:</span>
            <p class="doc-text">${esc(t.masalah)}</p>
          </div>
          <div class="doc-block">
            <span class="doc-k">Kelengkapan &amp; Catatan Kondisi Fisik:</span>
            <p class="doc-text">${t.catatan ? esc(t.catatan) : 'Unit saja tanpa kelengkapan tambahan.'}</p>
          </div>
        </section>

        <section class="doc-sheet-terms">
          <h4>Syarat &amp; Ketentuan Penitipan Unit:</h4>
          <ol>
            <li>Lembar tanda terima ini adalah bukti penyerahan fisik unit di konter TechCare. Wajib dibawa saat pengambilan unit.</li>
            <li>Pelanggan disarankan mencadangkan data pribadi sebelum servis. Konter tidak bertanggung jawab atas data di dalam perangkat.</li>
            <li>Unit yang tidak diambil dalam tempo 30 hari kalender setelah konfirmasi selesai atau batal berada di luar tanggung jawab konter.</li>
          </ol>
        </section>

        <footer class="doc-sheet-signs">
          <div class="doc-sign-col">
            <span>Pelanggan / Penyerah,</span>
            <div class="doc-sign-line"></div>
            <span>(${esc(t.pelanggan)})</span>
          </div>
          <div class="doc-sign-col">
            <span>Penerima / Petugas Konter,</span>
            <div class="doc-sign-line"></div>
            <span>(${esc(STORE.namaSingkat || 'TechCare')})</span>
          </div>
        </footer>
      </article>
    </div>
    <div class="modal-foot">
      <button class="btn" data-modal-tutup type="button" data-testid="btn-tutup-doc" data-modal-fokus>Tutup</button>
      <button class="btn btn--primary" type="button" data-cetak-dokumen="TANDA_TERIMA" data-tiket-id="${esc(t.id)}" data-testid="btn-cetak-doc">${ikonCetak()} <span>Cetak Tanda Terima</span></button>
    </div>
  `;
}
