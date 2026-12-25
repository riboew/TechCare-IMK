'use strict';

/* =====================================================================
   modal-konfirmasi.js - Modal konfirmasi: buat pesanan, mulai kerja (A), serah terima (B), batal (C), terbitkan billing (E)
   ===================================================================== */

function gambarModalKonfirmasiPesanan(box, layer) {
    const d = state.modalDraft || {};
    box.classList.remove('modal--lebar');
    box.classList.add('modal--aksen-brand');
    box.classList.remove('modal--aksen-merah', 'modal--aksen-netral', 'modal--aksen-hijau');

    box.innerHTML = `
      <div class="modal-body">
        <h2 id="modal-title">Konfirmasi Buat Pesanan Baru</h2>
        <p>Pastikan data pelanggan dan unit perangkat sudah benar sebelum dicatat ke antrean.</p>

        <div style="background:var(--w-surface-2);border:1px solid var(--w-border);border-radius:var(--r-md);padding:var(--sp-3) var(--sp-4);margin-top:var(--sp-3);display:flex;flex-direction:column;gap:var(--sp-2)">
          <div style="display:flex;justify-content:space-between;gap:var(--sp-2);font-size:var(--fs-sm)">
            <span style="color:var(--w-text-2)">Pelanggan:</span>
            <strong style="color:var(--w-text);text-align:right">${esc(d.nama)} (${esc(d.wa)})</strong>
          </div>
          <div style="display:flex;justify-content:space-between;gap:var(--sp-2);font-size:var(--fs-sm)">
            <span style="color:var(--w-text-2)">Perangkat:</span>
            <strong style="color:var(--w-text);text-align:right">${esc(d.kategori)}${d.kategori === 'Lainnya' && d.kategoriLain ? ' (' + esc(d.kategoriLain) + ')' : ''} · ${esc(d.merk)} ${esc(d.model)}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;gap:var(--sp-2);font-size:var(--fs-sm)">
            <span style="color:var(--w-text-2)">Keperluan:</span>
            <span style="color:var(--w-text);text-align:right">${esc(d.keperluan)}</span>
          </div>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn" data-modal-tutup type="button" data-testid="btn-batal-buat-pesanan" data-modal-fokus${state.sedangMemproses ? ' disabled' : ''}>Periksa Kembali</button>
        <button class="btn btn--primary" data-modal-aksi="eksekusi-buat-pesanan" type="button" data-testid="btn-ya-buat-pesanan"${state.sedangMemproses ? ' disabled' : ''}>Ya, Buat Pesanan</button>
      </div>`;
    layer.hidden = false;
}

function gambarModalA(box, layer, t, total) {
    box.innerHTML = `
      <div class="modal-body">
        <h2 id="modal-title">Sudah Konfirmasi Biaya?</h2>
        <p>Setelah mulai dikerjakan, rincian biaya akan dikunci dan tidak bisa diubah lagi. Pastikan pelanggan sudah menyetujui estimasi biaya.</p>
        <div class="modal-amount">
          <span class="k">Total Estimasi Biaya</span>
          <span class="v" data-testid="modal-total">${formatRupiah(total)}</span>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn" data-modal-tutup data-testid="btn-periksa-kembali"${state.sedangMemproses ? ' disabled' : ''}>Periksa Kembali</button>
        <button class="btn btn--primary" data-modal-aksi="mulai" data-testid="btn-ya-mulai"${state.sedangMemproses ? ' disabled' : ''}>Ya, Mulai Kerjakan</button>
      </div>`;
}

function gambarModalB(box, layer, t, total) {
    box.innerHTML = `
      <div class="modal-body">
        <h2 id="modal-title">Konfirmasi Serah Terima &amp; Pembayaran</h2>
        <p>Pastikan unit sudah diserahkan ke pelanggan dan pembayaran sudah diterima.</p>
        <div class="modal-amount">
          <span class="k">Total Dibayar</span>
          <span class="v" data-testid="modal-total">${formatRupiah(total)}</span>
        </div>
        <div class="field">
          <span class="field-label">Metode pembayaran</span>
          <div class="seg" role="radiogroup" aria-label="Metode pembayaran">
            ${['Tunai', 'Transfer', 'QRIS'].map(m => `
              <button type="button" class="seg-opt" role="radio" data-metode="${m}"
                      ${state.sedangMemproses ? 'disabled ' : ''}aria-checked="${state.modalMetode === m}" data-testid="metode-${metaSlug(m)}">${m}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn" data-modal-tutup data-testid="btn-batal-serah"${state.sedangMemproses ? ' disabled' : ''}>Batal</button>
        <button class="btn btn--primary" data-modal-aksi="serahkan" data-testid="btn-konfirmasi-lunas"${state.sedangMemproses ? ' disabled' : ''}>Konfirmasi Lunas &amp; Arsipkan</button>
      </div>`;
}

function gambarModalC(box, layer, t, total) {
    const d = state.modalDraft || { alasanPilih: '', alasanTeks: '' };
    const lain = d.alasanPilih === OPSI_LAINNYA;
    const sedangDikerjakan = t.status === 3;
    box.innerHTML = `
      <div class="modal-body">
        <h2 id="modal-title">Batalkan Servis Unit Ini?</h2>
        <p>Unit akan ditandai untuk dikembalikan ke pelanggan tanpa tindakan perbaikan.</p>
        ${sedangDikerjakan ? `
          <div style="background:var(--w-red-soft);border:1px solid var(--w-red-border);color:var(--w-red-text);padding:var(--sp-3);border-radius:var(--r-md);font-size:var(--fs-sm);margin-bottom:var(--sp-3);line-height:var(--lh-body)">
            <strong>Peringatan Pengerjaan:</strong> Unit sedang dalam status dibongkar. Pastikan sparepart toko telah dilepas dan bodi unit telah dirakit kembali sebelum dibatalkan.
          </div>
        ` : ''}
        <div class="field">
          <label class="field-label" for="inp-alasan-batal">Alasan pembatalan<span class="opt">opsional</span></label>
          <select class="select" id="inp-alasan-batal" data-modal-fokus data-testid="select-alasan-batal">
            <option value="">Tidak disebutkan</option>
            ${ALASAN_BATAL.map(a => `<option value="${esc(a)}"${d.alasanPilih === a ? ' selected' : ''}>${esc(a)}</option>`).join('')}
          </select>
          ${lain ? `
            <input class="input" id="inp-alasan-teks" type="text" maxlength="${BATAS.alasanBatal}"
                   value="${esc(d.alasanTeks)}" placeholder="Tulis alasannya (maksimal ${BATAS.alasanBatal} karakter)"
                   data-testid="input-alasan-teks">
          ` : ''}
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn" data-modal-tutup data-testid="btn-kembali-modal"${state.sedangMemproses ? ' disabled' : ''}>Kembali</button>
        <button class="btn btn--danger" data-modal-aksi="batalkan" data-testid="btn-ya-batalkan"${state.sedangMemproses ? ' disabled' : ''}>Ya, Batalkan Servis</button>
      </div>`;
}

function gambarModalE(box, layer, t, total) {
    box.innerHTML = `
      <div class="modal-body">
        <h2 id="modal-title">Selesai Pengerjaan &amp; Terbitkan Tagihan?</h2>
        <p>Setelah tagihan diterbitkan, unit siap diambil oleh pelanggan dan rincian biaya akan terkunci.</p>
        <div class="modal-amount">
          <span class="k">Total Tagihan Akhir</span>
          <span class="v" data-testid="modal-total">${formatRupiah(total)}</span>
        </div>
        <div class="field" style="margin-top:var(--sp-3)">
          <div style="background:var(--w-surface-2);border:1px solid var(--w-border);padding:var(--sp-3);border-radius:var(--r-md);font-size:var(--fs-sm);color:var(--w-text-2);line-height:var(--lh-body)">
            <strong>Pemeriksaan Akhir:</strong> Pastikan unit telah lolos uji fungsi dan kelengkapan bawaan unit telah diperiksa.
          </div>
        </div>
      </div>
      <div class="modal-foot">
        <button class="btn" data-modal-tutup data-testid="btn-periksa-kembali-billing"${state.sedangMemproses ? ' disabled' : ''}>Periksa Kembali</button>
        <button class="btn btn--primary" data-modal-aksi="terbitkan" data-testid="btn-ya-terbitkan"${state.sedangMemproses ? ' disabled' : ''}>Ya, Terbitkan Tagihan</button>
      </div>`;
}
