'use strict';

/* =====================================================================
   7. F3 — CATAT PESANAN BARU
   ===================================================================== */
function draftKosong() {
  return {
    nama: '', wa: '',
    kategori: 'Laptop', kategoriLain: '',
    merk: '', merkManual: '',
    model: '', modelManual: '',
    seri: '',
    keperluan: '',
    masalah: '',
    catatan: '',
    error: {}
  };
}

function renderF3() {
  if (!state.draft) state.draft = draftKosong();
  const d = state.draft;
  const e = d.error || {};
  const merkLain = d.merk === OPSI_LAINNYA;
  const modelLain = d.model === OPSI_LAINNYA;
  const isLainnya = d.kategori === 'Lainnya';

  const adaDaftar = adaDaftarMerk(d.kategori);
  const merkList = adaDaftar ? daftarMerk(d.kategori) : [];
  const merkBebas = !adaDaftar || merkLain;
  const modelList = (d.merk && !merkLain) ? daftarModel(d.kategori, d.merk) : [];

  const isi = `
  <form id="form-pesanan" novalidate data-screen="F3">
    <div class="ticket-head" style="margin-bottom:var(--sp-5)">
      <div>
        <button type="button" class="back" data-go="F2" data-testid="btn-kembali-f3">
          <span aria-hidden="true">&#8592;</span> Pesanan Aktif
        </button>
        <div class="ticket-head-title">
          <h1 class="ticket-head-title-text" data-testid="judul-form-f3">Catat Pesanan Baru</h1>
        </div>
        <div class="ticket-head-meta">
          ${esc(TEKS.f3Sub)}
        </div>
      </div>
    </div>

    <div class="form-layout">
      <div class="stack">

        <!-- Kelompok 1 — Data Pelanggan -->
        <section class="card form-group" aria-labelledby="g1">
          <div class="card-head"><h2 id="g1"><span class="section-num">1</span> Data Pelanggan</h2></div>
          <div class="card-body">
            <div class="grid-2">
              <div class="field ${e.nama ? 'is-invalid' : ''}" id="f-nama">
                <label class="field-label" for="inp-nama">Nama Pelanggan<span class="req" aria-hidden="true">*</span></label>
                <input class="input" id="inp-nama" name="nama" type="text" maxlength="${BATAS.nama}"
                       value="${esc(d.nama)}" placeholder="Contoh: Rizky Ananda"
                       aria-required="true" ${e.nama ? 'aria-invalid="true"' : ''}>
                ${e.nama ? `<div class="field-error" data-testid="err-nama">${esc(e.nama)}</div>` : ''}
              </div>
              <div class="field ${e.wa ? 'is-invalid' : ''}" id="f-wa">
                <label class="field-label" for="inp-wa">Nomor WhatsApp<span class="req" aria-hidden="true">*</span></label>
                <input class="input" id="inp-wa" name="wa" type="tel" maxlength="${BATAS.wa}"
                       value="${esc(d.wa)}" placeholder="0812-3456-7890"
                       aria-required="true" ${e.wa ? 'aria-invalid="true"' : ''}>
                ${e.wa ? `<div class="field-error" data-testid="err-wa">${esc(e.wa)}</div>`
                       : `<div class="field-hint">Minimal 10 digit angka. Maksimal ${BATAS.wa} karakter, termasuk strip dan spasi.</div>`}
              </div>
            </div>
          </div>
        </section>

        <!-- Kelompok 2 — Data Perangkat -->
        <section class="card form-group" aria-labelledby="g2">
          <div class="card-head"><h2 id="g2"><span class="section-num">2</span> Data Perangkat</h2></div>
          <div class="card-body">
            <div class="field" id="f-kategori">
              <span class="field-label">Kategori Perangkat<span class="req" aria-hidden="true">*</span></span>
              <div class="radio-chips" role="radiogroup" aria-label="Kategori perangkat">
                ${KATEGORI_PERANGKAT.map(k => `
                  <button type="button" class="chip" role="radio" data-kategori="${esc(k)}"
                          aria-checked="${d.kategori === k}" data-testid="kat-${slug(k)}">${esc(k)}</button>`).join('')}
              </div>
            </div>

            <div class="grid-2">
              <div class="field ${e.merk ? 'is-invalid' : ''}" id="f-merk">
                <label class="field-label" for="inp-merk">Merk<span class="req" aria-hidden="true">*</span></label>
                ${!adaDaftar ? `
                  <input class="input" id="inp-merk-manual" type="text" maxlength="${BATAS.merkManual}"
                         value="${esc(d.merkManual)}" placeholder="Tulis merk (maksimal ${BATAS.merkManual} karakter)"
                         aria-required="true" ${e.merk ? 'aria-invalid="true"' : ''}>
                ` : `
                  <select class="select" id="inp-merk" name="merk" aria-required="true">
                    <option value="">Pilih merk</option>
                    ${merkList.map(m => `<option value="${esc(m)}"${d.merk === m ? ' selected' : ''}>${esc(m)}</option>`).join('')}
                    <option value="${esc(OPSI_LAINNYA)}"${merkLain ? ' selected' : ''}>${esc(OPSI_LAINNYA)}</option>
                  </select>
                  ${merkLain ? `
                    <input class="input" id="inp-merk-manual" type="text" maxlength="${BATAS.merkManual}"
                           value="${esc(d.merkManual)}" placeholder="Tulis merk (maksimal ${BATAS.merkManual} karakter)">
                  ` : ''}
                `}
                ${!adaDaftar ? `<div class="field-hint">Kategori ini tidak punya daftar merk, jadi diisi bebas.</div>` : ''}
                ${e.merk ? `<div class="field-error" data-testid="err-merk">${esc(e.merk)}</div>` : ''}
              </div>

              <div class="field ${e.model ? 'is-invalid' : ''}" id="f-model">
                <label class="field-label" for="inp-model">Model / Tipe<span class="req" aria-hidden="true">*</span></label>
                ${!d.merk && adaDaftar ? `
                  <select class="select" id="inp-model-placeholder" disabled aria-label="Model perangkat">
                    <option value="">Pilih merk dulu</option>
                  </select>
                ` : (merkBebas || !modelList.length) ? `
                  <input class="input" id="inp-model-manual" type="text" maxlength="${BATAS.modelManual}"
                         value="${esc(d.modelManual)}" placeholder="Tulis model (maksimal ${BATAS.modelManual} karakter)"
                         aria-required="true" ${e.model ? 'aria-invalid="true"' : ''}>
                ` : `
                  <select class="select" id="inp-model" name="model" aria-required="true">
                    <option value="">Pilih model</option>
                    ${modelList.map(m => `<option value="${esc(m)}"${d.model === m ? ' selected' : ''}>${esc(m)}</option>`).join('')}
                  </select>
                  ${modelLain ? `
                    <input class="input" id="inp-model-manual" type="text" maxlength="${BATAS.modelManual}"
                           value="${esc(d.modelManual)}" placeholder="Tulis model (maksimal ${BATAS.modelManual} karakter)">
                  ` : ''}
                `}
                ${e.model ? `<div class="field-error" data-testid="err-model">${esc(e.model)}</div>` : ''}
              </div>
            </div>

            ${isLainnya ? `
              <div class="field ${e.kategoriLain ? 'is-invalid' : ''}" id="f-kategori-lain">
                <label class="field-label" for="inp-kategori-lain">Sebutkan Kategori Perangkat<span class="req" aria-hidden="true">*</span></label>
                <input class="input" id="inp-kategori-lain" type="text" maxlength="${BATAS.kategoriLain}"
                       value="${esc(d.kategoriLain)}" placeholder="Contoh: Monitor, Smartwatch, Konsol"
                       aria-required="true" ${e.kategoriLain ? 'aria-invalid="true"' : ''}>
                ${e.kategoriLain ? `<div class="field-error" data-testid="err-kategori-lain">${esc(e.kategoriLain)}</div>`
                               : `<div class="field-hint">Ketik nama perangkatnya di sini.</div>`}
              </div>
            ` : `
              <div class="field" id="f-seri">
                <label class="field-label" for="inp-seri">Seri Spesifik<span class="opt">opsional</span></label>
                <input class="input" id="inp-seri" type="text" maxlength="${BATAS.seri}"
                       value="${esc(d.seri)}" placeholder="Contoh: FX505GD">
              </div>
            `}
          </div>
        </section>

        <!-- Kelompok 3 — Keperluan Servis -->
        <section class="card form-group" aria-labelledby="g3">
          <div class="card-head"><h2 id="g3"><span class="section-num">3</span> Keperluan Servis</h2></div>
          <div class="card-body">
            <div class="field ${e.keperluan ? 'is-invalid' : ''}" id="f-keperluan">
              <label class="field-label" for="inp-keperluan">Kategori Keperluan<span class="req" aria-hidden="true">*</span></label>
              <select class="select" id="inp-keperluan" aria-required="true">
                <option value="">Pilih keperluan</option>
                ${KATEGORI_KEPERLUAN.map(k => `<option value="${esc(k)}"${d.keperluan === k ? ' selected' : ''}>${esc(k)}</option>`).join('')}
              </select>
              ${e.keperluan ? `<div class="field-error" data-testid="err-keperluan">${esc(e.keperluan)}</div>` : ''}
            </div>
            <div class="field ${e.masalah ? 'is-invalid' : ''}" id="f-masalah">
              <label class="field-label" for="inp-masalah">Keterangan Masalah<span class="req" aria-hidden="true">*</span></label>
              <textarea class="textarea" id="inp-masalah" maxlength="${BATAS.masalah}" rows="3"
                        placeholder="Tulis keluhan pelanggan apa adanya. Contoh: layar berkedip lalu mati saat dipakai.">${esc(d.masalah)}</textarea>
              ${e.masalah ? `<div class="field-error" data-testid="err-masalah">${esc(e.masalah)}</div>` : ''}
            </div>
          </div>
        </section>

        <!-- Kelompok 4 — Catatan Teknisi -->
        <section class="card form-group" aria-labelledby="g4">
          <div class="card-head">
            <h2 id="g4"><span class="section-num">4</span> Catatan Teknisi</h2>
            <span class="counter ${d.catatan.length >= BATAS.catatan ? 'is-full' : d.catatan.length >= Math.floor(BATAS.catatan * 0.8) ? 'is-warn' : ''}"
                  id="counter-catatan" data-testid="counter-catatan">${d.catatan.length} / ${BATAS.catatan}</span>
          </div>
          <div class="card-body">
            <div class="petunjuk">${esc(TEKS.hintCatatan)}</div>
            <div class="field" id="f-catatan">
              <label class="field-label" for="inp-catatan">Catatan<span class="opt">opsional</span></label>
              <textarea class="textarea" id="inp-catatan" maxlength="${BATAS.catatan}" rows="4"
                        placeholder="${esc(TEKS.placeholderCatatan)}">${esc(d.catatan)}</textarea>
              <div class="field-hint">Catatan ini tampil mencolok di halaman detail unit, jadi tulis yang memang perlu dibaca saat unit dibongkar.</div>
            </div>
          </div>
        </section>

        <div class="form-actions">
          <button class="btn" type="button" data-batal-form data-testid="btn-batal-f3">Batal</button>
          <button class="btn btn--primary btn--lg" type="submit" data-simpan-f3="bawah" data-testid="btn-simpan-pesanan">Simpan Pesanan</button>
        </div>
      </div>

      <aside class="stack stack--sm">
        <div class="card f3-guide">
          <div class="card-head"><h3>Panduan Pengisian</h3></div>
          <div class="card-body">
            <div class="guide-steps">
              <div class="guide-step">
                <span class="guide-num">1</span>
                <div><strong>Pelanggan dulu</strong><small>Sambil menyapa, nama bisa langsung diketik.</small></div>
              </div>
              <div class="guide-step">
                <span class="guide-num">2</span>
                <div><strong>Merk sebelum model</strong><small>Model menyesuaikan merk, jadi tidak mungkin salah pasang.</small></div>
              </div>
              <div class="guide-step">
                <span class="guide-num">3</span>
                <div><strong>Pakai “Lainnya…”</strong><small>Kalau merk atau tipenya belum ada di daftar.</small></div>
              </div>
              <div class="guide-step">
                <span class="guide-num">4</span>
                <div><strong>Catatan paling akhir</strong><small>Yang wajib dulu, catatan bisa menyusul.</small></div>
              </div>
            </div>
          </div>
        </div>
        <div class="f3-price-note">
          <strong>Harga belum diisi di sini.</strong>
          <p>Rincian biaya diisi di halaman detail, setelah unit diperiksa. Tanggal dan jam masuk tercatat otomatis.</p>
        </div>
      </aside>
    </div>
  </form>`;

  return kerangka('F3', 'Catat Pesanan Baru', TEKS.f3Sub, isi, { tanpaKepala: true });
}

function simpanPesanan() {
  if (state.sedangMemproses) return false;
  const d = state.draft;
  const adaDaftar = adaDaftarMerk(d.kategori);
  const isMerkManual = !adaDaftar || d.merk === OPSI_LAINNYA;
  const isModelManual = !adaDaftar || d.merk === OPSI_LAINNYA || d.model === OPSI_LAINNYA;

  const merkFinal = isMerkManual ? d.merkManual : d.merk;
  const modelFinal = isModelManual ? d.modelManual : d.model;

  const e = validasiPesanan({
    nama: d.nama, wa: d.wa,
    merk: merkFinal,
    model: modelFinal,
    keperluan: d.keperluan, masalah: d.masalah
  });

  if (d.kategori === 'Lainnya') {
    if (!d.kategoriLain || d.kategoriLain.trim() === '') {
      e.kategoriLain = 'Kategori perangkat wajib diisi.';
    }
  }
  
  if (adaError(e)) {
    d.error = e;
    render();
    toast('Ada isian wajib yang belum lengkap.', 'err');
    const urutan = ['nama', 'wa', 'merk', 'model', 'kategoriLain', 'keperluan', 'masalah'];
    const pertama = urutan.find(k => e[k]);
    if (pertama) {
      const box = $('#f-' + pertama);
      if (box) {
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const inp = box.querySelector('input, select, textarea');
        if (inp) {
          try { inp.focus({ preventScroll: true }); } catch (err) { inp.focus(); }
        }
      }
    }
    return false;
  }

  state.modalFokusAsal = document.activeElement;
  state.modal = { jenis: 'KONFIRMASI_PESANAN' };
  state.modalDraft = {
    ...d,
    merk: merkFinal,
    model: modelFinal
  };
  gambarModal();
  requestAnimationFrame(() => {
    const f = $('#modal-box [data-modal-fokus]') || $('#modal-box button');
    if (f) f.focus({ preventScroll: true });
  });

  return true;
}
