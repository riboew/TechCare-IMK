'use strict';

/* =====================================================================
   modal-edit.js - Modal Edit Data Tiket (D) beserta form dan penyimpanannya
   ===================================================================== */

function metaSlug(s) {
  return String(s).toLowerCase();
}

function draftEditDari(t) {
  const isLainnya = !KATEGORI_PERANGKAT.includes(t.kategori) && t.kategori !== 'Lainnya';
  const d = {
    nama: t.pelanggan, wa: t.wa, 
    kategori: isLainnya ? 'Lainnya' : t.kategori,
    kategoriLain: isLainnya ? t.kategori : '',
    merk: t.merk, merkManual: '', model: t.model, modelManual: '',
    seri: t.seri, keperluan: t.keperluan, masalah: t.masalah, catatan: t.catatan,
    error: {}
  };
  
  if (!adaDaftarMerk(d.kategori) || !daftarMerk(d.kategori).includes(t.merk)) {
    d.merk = OPSI_LAINNYA;
    d.merkManual = t.merk;
  }
  const merkSungguhan = d.merk === OPSI_LAINNYA ? d.merkManual : d.merk;
  const modelBawaan = daftarModel(d.kategori, merkSungguhan);
  if (!modelBawaan.includes(t.model)) {
    d.model = OPSI_LAINNYA;
    d.modelManual = t.model;
  }
  return d;
}

function gambarModalD(box, layer, t) {
    box.innerHTML = formModalD(state.modalDraft, t);
}

function formModalD(d, t) {
  const e = d.error || {};
  const merkLain = d.merk === OPSI_LAINNYA;
  const modelLain = d.model === OPSI_LAINNYA;
  const isLainnya = d.kategori === 'Lainnya';
  
  const adaDaftar = adaDaftarMerk(d.kategori);
  const merkList = adaDaftar ? daftarMerk(d.kategori) : [];
  const merkBebas = !adaDaftar || merkLain;
  const modelList = (d.merk && !merkLain) ? daftarModel(d.kategori, d.merk) : [];
  
  return `
    <div class="modal-body">
      <h2 id="modal-title">Ubah Data Tiket</h2>
      <p>Perubahan masih bisa dilakukan sampai pengerjaan dimulai.</p>

      <div class="grid-2">
        <div class="field ${e.nama ? 'is-invalid' : ''}">
          <label class="field-label" for="ed-nama">Nama Pelanggan<span class="req" aria-hidden="true">*</span></label>
          <input class="input" id="ed-nama" maxlength="${BATAS.nama}" value="${esc(d.nama)}" data-modal-fokus>
          ${e.nama ? `<div class="field-error">${esc(e.nama)}</div>` : ''}
        </div>
        <div class="field ${e.wa ? 'is-invalid' : ''}">
          <label class="field-label" for="ed-wa">Nomor WhatsApp<span class="req" aria-hidden="true">*</span></label>
          <input class="input" id="ed-wa" maxlength="${BATAS.wa}" value="${esc(d.wa)}">
          ${e.wa ? `<div class="field-error">${esc(e.wa)}</div>` : ''}
        </div>
      </div>

      <div class="grid-2">
        <div class="field">
          <label class="field-label" for="ed-kategori">Kategori Perangkat</label>
          <select class="select" id="ed-kategori">
            ${KATEGORI_PERANGKAT.map(k => `<option${d.kategori === k ? ' selected' : ''}>${esc(k)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field-label" for="ed-merk">Merk<span class="req" aria-hidden="true">*</span></label>
          ${!adaDaftar ? `
            <input class="input" id="ed-merk-manual" maxlength="${BATAS.merkManual}" value="${esc(d.merkManual)}" placeholder="Tulis merk">
          ` : `
            <select class="select" id="ed-merk">
              <option value="">Pilih merk</option>
              ${merkList.map(m => `<option value="${esc(m)}"${d.merk === m ? ' selected' : ''}>${esc(m)}</option>`).join('')}
              <option value="${esc(OPSI_LAINNYA)}"${merkLain ? ' selected' : ''}>${esc(OPSI_LAINNYA)}</option>
            </select>
            ${merkLain ? `<input class="input" id="ed-merk-manual" maxlength="${BATAS.merkManual}" value="${esc(d.merkManual)}" placeholder="Tulis merk">` : ''}
          `}
          ${e.merk ? `<div class="field-error">${esc(e.merk)}</div>` : ''}
        </div>
      </div>

      <div class="grid-2">
        <div class="field">
          <label class="field-label" for="ed-model">Model / Tipe<span class="req" aria-hidden="true">*</span></label>
          ${!d.merk && adaDaftar ? `
            <select class="select" id="ed-model-placeholder" disabled aria-label="Model perangkat">
              <option value="">Pilih merk dulu</option>
            </select>
          ` : (merkBebas || !modelList.length) ? `
            <input class="input" id="ed-model-manual" maxlength="${BATAS.modelManual}" value="${esc(d.modelManual)}" placeholder="Tulis model yang dipakai">
          ` : `
            <select class="select" id="ed-model">
              <option value="">Pilih model</option>
              ${modelList.map(m => `<option value="${esc(m)}"${d.model === m ? ' selected' : ''}>${esc(m)}</option>`).join('')}
            </select>
            ${modelLain ? `<input class="input" id="ed-model-manual" maxlength="${BATAS.modelManual}" value="${esc(d.modelManual)}" placeholder="Tulis model yang dipakai">` : ''}
          `}
          ${e.model ? `<div class="field-error">${esc(e.model)}</div>` : ''}
        </div>
        
        ${isLainnya ? `
          <div class="field ${e.kategoriLain ? 'is-invalid' : ''}">
            <label class="field-label" for="ed-kategori-lain">Sebutkan Kategori Perangkat<span class="req" aria-hidden="true">*</span></label>
            <input class="input" id="ed-kategori-lain" maxlength="${BATAS.kategoriLain}" value="${esc(d.kategoriLain)}" placeholder="Contoh: Monitor, Smartwatch">
            ${e.kategoriLain ? `<div class="field-error">${esc(e.kategoriLain)}</div>` : ''}
          </div>
        ` : `
          <div class="field">
            <label class="field-label" for="ed-seri">Seri Spesifik<span class="opt">opsional</span></label>
            <input class="input" id="ed-seri" maxlength="${BATAS.seri}" value="${esc(d.seri)}" placeholder="Contoh: FX505GD">
          </div>
        `}
      </div>

      <div class="field">
        <label class="field-label" for="ed-keperluan">Kategori Keperluan<span class="req" aria-hidden="true">*</span></label>
        <select class="select" id="ed-keperluan">
          <option value="">Pilih keperluan</option>
          ${KATEGORI_KEPERLUAN.map(k => `<option value="${esc(k)}"${d.keperluan === k ? ' selected' : ''}>${esc(k)}</option>`).join('')}
        </select>
        ${e.keperluan ? `<div class="field-error">${esc(e.keperluan)}</div>` : ''}
      </div>

      <div class="field ${e.masalah ? 'is-invalid' : ''}">
        <label class="field-label" for="ed-masalah">Keterangan Masalah<span class="req" aria-hidden="true">*</span></label>
        <textarea class="textarea" id="ed-masalah" maxlength="${BATAS.masalah}" rows="3">${esc(d.masalah)}</textarea>
        ${e.masalah ? `<div class="field-error">${esc(e.masalah)}</div>` : ''}
      </div>

      <div class="field">
        <label class="field-label" for="ed-catatan">Catatan Teknisi<span class="opt">opsional</span></label>
        <textarea class="textarea" id="ed-catatan" maxlength="${BATAS.catatan}" rows="3"
                  placeholder="${esc(TEKS.placeholderCatatan)}">${esc(d.catatan)}</textarea>
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn" data-modal-tutup data-testid="btn-batal-edit">Batal</button>
      <button class="btn btn--primary" data-modal-aksi="simpan-edit" data-testid="btn-simpan-edit">Simpan Perubahan</button>
    </div>`;
}

function simpanEditModal(t) {
  if (state.sedangMemproses) return;
  const d = state.modalDraft;
  if (!d) return;

  const val = (id) => { const el = $('#' + id); return el ? el.value : null; };
  const isi = (id, lama) => { const v = val(id); return v === null ? lama : v; };

  d.nama = isi('ed-nama', d.nama);
  d.wa = isi('ed-wa', d.wa);
  d.kategori = isi('ed-kategori', d.kategori) || d.kategori;
  d.kategoriLain = isi('ed-kategori-lain', d.kategoriLain);
  d.merk = isi('ed-merk', d.merk) || d.merk;
  d.merkManual = isi('ed-merk-manual', d.merkManual);
  d.model = isi('ed-model', d.model);
  d.modelManual = isi('ed-model-manual', d.modelManual);
  d.seri = isi('ed-seri', d.seri);
  d.keperluan = isi('ed-keperluan', d.keperluan);
  d.masalah = isi('ed-masalah', d.masalah);
  d.catatan = isi('ed-catatan', d.catatan);

  if (d.merkManual) {
    d.merk = OPSI_LAINNYA;
  }
  if (val('ed-model-manual') !== null && d.modelManual) {
    d.model = OPSI_LAINNYA;
  }

  const merkFinal = d.merk === OPSI_LAINNYA ? d.merkManual : d.merk;
  const modelFinal = d.model === OPSI_LAINNYA ? d.modelManual : d.model;

  const e = validasiPesanan({
    nama: d.nama, wa: d.wa, merk: merkFinal, model: modelFinal,
    keperluan: d.keperluan, masalah: d.masalah
  });

  if (d.kategori === 'Lainnya') {
    if (!d.kategoriLain || d.kategoriLain.trim() === '') {
      e.kategoriLain = 'Kategori perangkat wajib diisi.';
    }
  }

  if (adaError(e)) {
    d.error = e;
    gambarModal();
    toast('Ada isian yang belum lengkap.', 'err');
    return;
  }

  state.sedangMemproses = true;
  kunciKontrolModal_();
  const btn = $('[data-modal-aksi="simpan-edit"]');
  if (btn) {
    btn.disabled = true;
    btn.classList.add('is-loading');
    btn.textContent = 'Menyimpan...';
  }

  setTimeout(async () => {
    try {
      const segar = await api.tiket.update(t.id, d);
      /* api.tiket.update() mengambil ulang tiket dari database, sedangkan
         rincian biaya punya antrean simpan sendiri. Jawaban update bisa
         berisi item lama yang diambil sebelum tulisan antrean selesai.
         Selama tiket masih bisa diedit, pertahankan rincian lokal yang
         sudah disinkronkan oleh antrean tersebut. */
      const lokal = tiketById(t.id);
      const catatan = _catatanAutosaveBiaya.get(t.id);
      if (lokal && barisBisaDiedit(lokal.status) && catatan) {
        segar.items = lokal.items.map(it => ({ ...it }));
      }
      gantiTiketLokal(segar);
      state.sedangMemproses = false;
      state.modal = null;
      state.modalDraft = null;
      gambarModal();
      render();
      toast('Data tiket diperbarui.', 'ok');
    } catch (err) {
      state.sedangMemproses = false;
      bukaKunciKontrolModal_();
      if (btn) {
        btn.disabled = false;
        btn.classList.remove('is-loading');
        btn.textContent = 'Simpan Perubahan';
      }
      toast(err.message || 'Gagal memperbarui tiket.', 'err');
    }
  }, 350);
}
