'use strict';

/* =====================================================================
   5. F1 — LOGIN
   ===================================================================== */

const KUNCI_PEMULIHAN_SANDI = 'techcare:pemulihan-sandi';

function buatLupaSandiAwal_() {
  return {
    tahap: 'masuk',
    pengguna: '',
    sandi: '',
    ulangi: '',
    galat: null,
    galatField: {},
    memproses: false,
    pesan: null
  };
}

function htmlMerekLogin_() {
  return `
      <div class="login-brand">
        <span class="brand-mark" aria-hidden="true">TC</span>
        <div>
          <h1 class="login-card-title">${esc(STORE.nama)}</h1>
          <div class="login-sub">Pencatatan servis gadget</div>
        </div>
      </div>`;
}

function bacaTautanAuth_() {
  const q = (window.location.search || '').replace(/^\?/, '');
  const h = (window.location.hash || '').replace(/^#/, '');
  let p;
  try {
    p = new URLSearchParams(q + (q && h ? '&' : '') + h);
  } catch (e) {
    return { jenis: 'biasa' };
  }
  if (p.get('type') === 'recovery') return { jenis: 'pemulihan' };
  if (p.get('error') || p.get('error_code')) return { jenis: 'galat' };
  return { jenis: 'biasa' };
}

/* Token pemulihan tidak boleh tertinggal di address bar setelah dibaca. */
function bersihkanAlamatAuth_() {
  try {
    const alamat = new URL(window.location.href);
    alamat.hash = '';
    ['error', 'error_code', 'error_description', 'error_code_description',
      'type', 'code', 'access_token', 'refresh_token', 'expires_in',
      'expires_at', 'token_type', 'provider_token', 'provider_refresh_token'
    ].forEach(k => alamat.searchParams.delete(k));
    window.history.replaceState(null, '', alamat.pathname + alamat.search);
  } catch (e) { /* file:// atau browser lama */ }
}

function adaPenandaPemulihan_() {
  try {
    return window.sessionStorage.getItem(KUNCI_PEMULIHAN_SANDI) === '1';
  } catch (e) {
    return false;
  }
}

function simpanPenandaPemulihan_() {
  try { window.sessionStorage.setItem(KUNCI_PEMULIHAN_SANDI, '1'); } catch (e) { /* abaikan */ }
}

function hapusPenandaPemulihan_() {
  try { window.sessionStorage.removeItem(KUNCI_PEMULIHAN_SANDI); } catch (e) { /* abaikan */ }
}

function renderF1() {
  const l = state.lupaSandi || {};
  if (l.tahap === 'minta') return renderF1MintaReset();
  if (l.tahap === 'terkirim') return renderF1Terkirim();
  if (l.tahap === 'ubah') return renderF1SandiBaru();
  if (l.tahap === 'tautanKedaluwarsa') return renderF1TautanKedaluwarsa();
  return renderF1Masuk();
}

function renderF1Masuk() {
  const d = state.draft || { username: '', password: '' };
  const e = (state.draft && state.draft.error) || {};
  const l = state.lupaSandi || {};
  return `
  <div class="login-shell">
    <div class="login-wave-bg" aria-hidden="true">
      ${ikonGelombang()}
    </div>

    <form class="login-card" id="form-login" novalidate data-screen="F1">
      ${htmlMerekLogin_()}

      ${l.pesan ? `<div class="login-notice login-notice--sukses" role="status">${esc(l.pesan)}</div>` : ''}

      <div class="field ${e.username ? 'is-invalid' : ''}" id="field-username">
        <label class="field-label" for="inp-username">Nama Pengguna<span class="req" aria-hidden="true">*</span></label>
        <input class="input" id="inp-username" name="username" type="text"
               maxlength="${BATAS.username}"
               autocomplete="username" value="${esc(d.username)}"
               ${!e.password || e.username ? 'data-autofocus' : ''} aria-required="true"
               aria-invalid="${e.username ? 'true' : 'false'}"
               ${e.username ? 'aria-describedby="err-username-login"' : ''}
               placeholder="Ketikkan Nama Pengguna">
        ${e.username ? `<div class="field-error" id="err-username-login" data-testid="field-error" role="alert">${esc(e.username)}</div>` : ''}
      </div>

      <div class="field ${e.password ? 'is-invalid' : ''}" id="field-password">
        <label class="field-label" for="inp-password">Kata Sandi<span class="req" aria-hidden="true">*</span></label>
        <div class="input-wrap">
          <input class="input" id="inp-password" name="password" type="password"
                 maxlength="${BATAS.password}"
                 autocomplete="current-password" value="${esc(d.password)}"
                 ${!e.username && (e.password || e.form) ? 'data-autofocus' : ''}
                 aria-required="true"
                 aria-invalid="${e.password ? 'true' : 'false'}"
                 ${e.password ? 'aria-describedby="err-password-login"' : ''}
                 placeholder="Ketikkan Kata Sandi">
          <button type="button" class="input-eye" id="btn-lihat-password"
                  aria-pressed="false" aria-label="Lihat kata sandi" aria-controls="inp-password"
                  data-testid="toggle-password">Lihat</button>
        </div>
        ${e.password ? `<div class="field-error" id="err-password-login" data-testid="field-error" role="alert">${esc(e.password)}</div>` : ''}
      </div>

      <div class="login-forgot-row">
        <button type="button" class="login-link" id="btn-lupa-sandi" data-testid="btn-lupa-sandi">Lupa kata sandi?</button>
      </div>

      ${e.form ? `<div class="field-error" id="err-form-login" data-testid="form-error" role="alert">${esc(e.form)}</div>` : ''}

      <button class="btn btn--primary btn--lg btn--block" type="submit" data-testid="btn-masuk">
        <span>Masuk</span>
      </button>
    </form>
  </div>`;
}

function renderF1MintaReset() {
  const l = state.lupaSandi;
  const e = l.galatField || {};
  return `
  <div class="login-shell">
    <div class="login-wave-bg" aria-hidden="true">
      ${ikonGelombang()}
    </div>

    <form class="login-card login-card--sandi" id="form-lupa-sandi" novalidate data-screen="F1">
      ${htmlMerekLogin_()}
      <h2 class="login-judul">Lupa kata sandi</h2>
      <p class="login-deskripsi">Masukkan nama pengguna akun TechCare. Tautan untuk membuat kata sandi baru akan dikirim ke email yang terdaftar.</p>

      <div class="field ${e.pengguna ? 'is-invalid' : ''}" id="field-pengguna-lupa">
        <label class="field-label" for="inp-pengguna-lupa">Nama Pengguna<span class="req" aria-hidden="true">*</span></label>
        <input class="input" id="inp-pengguna-lupa" name="username" type="text"
               maxlength="${BATAS.username}"
               autocomplete="username" value="${esc(l.pengguna || '')}"
               aria-required="true" aria-invalid="${e.pengguna ? 'true' : 'false'}"
               ${e.pengguna ? 'aria-describedby="err-pengguna-lupa"' : ''}
               data-autofocus placeholder="Ketikkan Nama Pengguna">
        ${e.pengguna ? `<div class="field-error" id="err-pengguna-lupa" role="alert">${esc(e.pengguna)}</div>` : ''}
      </div>

      ${l.galat ? `<div class="field-error login-form-error" role="alert">${esc(l.galat)}</div>` : ''}

      <div class="login-actions">
        <button class="btn btn--primary btn--lg btn--block" type="submit" data-testid="btn-kirim-reset" ${l.memproses ? 'disabled' : ''}>
          <span>${l.memproses ? 'Mengirim...' : 'Kirim tautan atur ulang'}</span>
        </button>
        <button type="button" class="btn btn--ghost btn--block" data-aksi-reset="kembali-login">Kembali ke halaman masuk</button>
      </div>
    </form>
  </div>`;
}

function renderF1Terkirim() {
  return `
  <div class="login-shell">
    <div class="login-wave-bg" aria-hidden="true">
      ${ikonGelombang()}
    </div>

    <div class="login-card login-card--sandi" data-screen="F1">
      ${htmlMerekLogin_()}
      <h2 class="login-judul">Periksa email Anda</h2>
      <p class="login-deskripsi">Jika nama pengguna yang Anda masukkan terdaftar, tautan untuk membuat kata sandi baru sudah dikirim ke emailnya. Periksa juga folder Spam.</p>
      <p class="login-catatan">Tautan berlaku untuk waktu terbatas. Tunggu beberapa saat sebelum meminta tautan baru karena pengiriman email dibatasi.</p>

      <div class="login-actions">
        <button type="button" class="btn btn--primary btn--lg btn--block" data-aksi-reset="kembali-login" data-autofocus>Kembali ke halaman masuk</button>
        <button type="button" class="btn btn--ghost btn--block" data-aksi-reset="minta-ulang">Minta tautan lagi</button>
      </div>
    </div>
  </div>`;
}

function renderF1TautanKedaluwarsa() {
  const l = state.lupaSandi;
  return `
  <div class="login-shell">
    <div class="login-wave-bg" aria-hidden="true">
      ${ikonGelombang()}
    </div>

    <div class="login-card login-card--sandi" data-screen="F1">
      ${htmlMerekLogin_()}
      <h2 class="login-judul">Tautan sudah tidak berlaku</h2>
      <p class="login-deskripsi">${esc(l.galat || 'Tautan untuk mengatur ulang kata sandi sudah kedaluwarsa atau pernah dipakai. Minta tautan baru untuk melanjutkan.')}</p>

      <div class="login-actions">
        <button type="button" class="btn btn--primary btn--lg btn--block" data-aksi-reset="minta-ulang" data-autofocus>Minta tautan baru</button>
        <button type="button" class="btn btn--ghost btn--block" data-aksi-reset="kembali-login">Kembali ke halaman masuk</button>
      </div>
    </div>
  </div>`;
}

function renderF1SandiBaru() {
  const l = state.lupaSandi;
  const e = l.galatField || {};
  const deskripsiSandi = (e.sandi ? 'err-sandi-baru ' : '') + 'hint-sandi-baru';
  return `
  <div class="login-shell">
    <div class="login-wave-bg" aria-hidden="true">
      ${ikonGelombang()}
    </div>

    <form class="login-card login-card--sandi" id="form-sandi-baru" novalidate data-screen="F1">
      ${htmlMerekLogin_()}
      <h2 class="login-judul">Buat kata sandi baru</h2>
      <p class="login-deskripsi">${l.pengguna ? `Masukkan kata sandi baru untuk akun <strong>${esc(l.pengguna)}</strong>.` : 'Masukkan kata sandi baru untuk akun Anda.'}</p>

      <div class="field ${e.sandi ? 'is-invalid' : ''}" id="field-sandi-baru">
        <label class="field-label" for="inp-sandi-baru">Kata Sandi Baru<span class="req" aria-hidden="true">*</span></label>
        <div class="input-wrap">
          <input class="input" id="inp-sandi-baru" name="password" type="password"
                 maxlength="${BATAS.password}" autocomplete="new-password"
                 value="${esc(l.sandi || '')}" aria-required="true"
                 aria-invalid="${e.sandi ? 'true' : 'false'}"
                 aria-describedby="${deskripsiSandi}"
                 ${e.sandi || !e.ulangi ? 'data-autofocus' : ''}
                 placeholder="Ketikkan Kata Sandi Baru">
          <button type="button" class="input-eye" data-toggle-sandi="inp-sandi-baru"
                  aria-controls="inp-sandi-baru" aria-pressed="false" aria-label="Lihat kata sandi"
                  data-testid="toggle-sandi-baru">Lihat</button>
        </div>
        ${e.sandi ? `<div class="field-error" id="err-sandi-baru" role="alert">${esc(e.sandi)}</div>` : ''}
        <div class="field-hint" id="hint-sandi-baru">Minimal ${BATAS.sandiBaruMin} karakter. Gunakan kombinasi yang tidak mudah ditebak.</div>
      </div>

      <div class="field ${e.ulangi ? 'is-invalid' : ''}" id="field-ulangi-sandi">
        <label class="field-label" for="inp-ulangi-sandi">Ulangi Kata Sandi Baru<span class="req" aria-hidden="true">*</span></label>
        <div class="input-wrap">
          <input class="input" id="inp-ulangi-sandi" name="password_confirmation" type="password"
                 maxlength="${BATAS.password}" autocomplete="new-password"
                 value="${esc(l.ulangi || '')}" aria-required="true"
                 aria-invalid="${e.ulangi ? 'true' : 'false'}"
                 ${e.ulangi ? 'aria-describedby="err-ulangi-sandi"' : ''}
                 ${!e.sandi && e.ulangi ? 'data-autofocus' : ''}
                 placeholder="Ketikkan Ulang Kata Sandi Baru">
          <button type="button" class="input-eye" data-toggle-sandi="inp-ulangi-sandi"
                  aria-controls="inp-ulangi-sandi" aria-pressed="false" aria-label="Lihat kata sandi"
                  data-testid="toggle-ulangi-sandi">Lihat</button>
        </div>
        ${e.ulangi ? `<div class="field-error" id="err-ulangi-sandi" role="alert">${esc(e.ulangi)}</div>` : ''}
      </div>

      ${l.galat ? `<div class="field-error login-form-error" role="alert">${esc(l.galat)}</div>` : ''}

      <div class="login-actions">
        <button class="btn btn--primary btn--lg btn--block" type="submit" data-testid="btn-simpan-sandi" ${l.memproses ? 'disabled' : ''}>
          <span>${l.memproses ? 'Menyimpan...' : 'Simpan kata sandi'}</span>
        </button>
        <button type="button" class="btn btn--ghost btn--block" data-aksi-reset="batal-pemulihan" ${l.memproses ? 'disabled' : ''}>Batal dan kembali ke halaman masuk</button>
      </div>
    </form>
  </div>`;
}

function mulaiLupaSandi_() {
  const d = state.draft || {};
  state.lupaSandi = {
    ...buatLupaSandiAwal_(),
    tahap: 'minta',
    pengguna: String(d.username || '').trim()
  };
  state.draft = null;
  render();
}

function kembaliKeLogin_() {
  const isian = $('#inp-pengguna-lupa');
  const nama = isian ? isian.value.trim() : ((state.lupaSandi && state.lupaSandi.pengguna) || '');
  state.lupaSandi = buatLupaSandiAwal_();
  state.draft = { username: nama, password: '', error: {} };
  render();
}

function mintaUlangTautan_() {
  const nama = (state.lupaSandi && state.lupaSandi.pengguna) || '';
  state.lupaSandi = { ...buatLupaSandiAwal_(), tahap: 'minta', pengguna: nama };
  render();
}

async function batalkanPemulihan_() {
  if (state.lupaSandi.memproses) return;
  state.lupaSandi.memproses = true;
  const tombol = $('[data-testid="btn-simpan-sandi"]');
  const batal = $('[data-aksi-reset="batal-pemulihan"]');
  if (tombol) tombol.disabled = true;
  if (batal) batal.disabled = true;

  await api.auth.logout();
  hapusPenandaPemulihan_();
  const nama = (state.lupaSandi && state.lupaSandi.pengguna) || '';
  state.lupaSandi = buatLupaSandiAwal_();
  state.draft = { username: nama, password: '', error: {} };
  render();
}

async function aksiMintaReset(ev) {
  ev.preventDefault();
  if (state.lupaSandi.memproses) return;

  const isian = $('#inp-pengguna-lupa');
  const u = isian ? isian.value.trim() : '';
  const e = {};

  if (!u) e.pengguna = 'Nama pengguna wajib diisi.';
  else if (u.length > BATAS.username) e.pengguna = `Nama pengguna maksimal ${BATAS.username} karakter.`;

  if (Object.keys(e).length) {
    state.lupaSandi = { ...state.lupaSandi, pengguna: u, galatField: e, galat: null };
    render();
    return;
  }

  state.lupaSandi = { ...state.lupaSandi, pengguna: u, galatField: {}, galat: null, memproses: true };
  const tombol = $('[data-testid="btn-kirim-reset"]');
  if (tombol) {
    tombol.disabled = true;
    tombol.classList.add('is-loading');
    tombol.textContent = 'Mengirim...';
  }

  try {
    await api.auth.kirimResetSandi(u);
    state.lupaSandi = { ...buatLupaSandiAwal_(), tahap: 'terkirim', pengguna: u };
    render();
  } catch (err) {
    state.lupaSandi = {
      ...state.lupaSandi,
      memproses: false,
      galat: err && err.message ? err.message : 'Tautan atur ulang belum bisa dikirim. Coba lagi beberapa saat lagi.'
    };
    render();
  }
}

async function aksiSimpanSandiBaru(ev) {
  ev.preventDefault();
  if (state.lupaSandi.memproses) return;

  const isianBaru = $('#inp-sandi-baru');
  const isianUlangi = $('#inp-ulangi-sandi');
  const baru = isianBaru ? isianBaru.value : '';
  const ulangi = isianUlangi ? isianUlangi.value : '';
  const e = {};

  if (!baru) e.sandi = 'Kata sandi baru wajib diisi.';
  else if (baru.length < BATAS.sandiBaruMin) e.sandi = `Kata sandi baru minimal ${BATAS.sandiBaruMin} karakter.`;
  else if (baru.length > BATAS.password) e.sandi = `Kata sandi maksimal ${BATAS.password} karakter.`;

  if (!ulangi) e.ulangi = 'Ulangi kata sandi baru.';
  if (!e.sandi && !e.ulangi && baru !== ulangi) e.ulangi = 'Kedua kata sandi belum sama.';

  if (Object.keys(e).length) {
    state.lupaSandi = { ...state.lupaSandi, sandi: baru, ulangi: ulangi, galatField: e, galat: null };
    render();
    return;
  }

  state.lupaSandi = { ...state.lupaSandi, sandi: baru, ulangi: ulangi, galatField: {}, galat: null, memproses: true };
  const tombol = $('[data-testid="btn-simpan-sandi"]');
  const batal = $('[data-aksi-reset="batal-pemulihan"]');
  if (tombol) {
    tombol.disabled = true;
    tombol.classList.add('is-loading');
    tombol.textContent = 'Menyimpan...';
  }
  if (batal) batal.disabled = true;

  try {
    await api.auth.gantiSandiBaru(baru);
    const nama = state.lupaSandi.pengguna || '';
    await api.auth.logout();
    hapusPenandaPemulihan_();
    state.lupaSandi = {
      ...buatLupaSandiAwal_(),
      pesan: 'Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru.'
    };
    state.draft = { username: nama, password: '', error: {} };
    render();
    toast('Kata sandi sudah diperbarui. Silakan masuk dengan kata sandi baru.', 'ok');
  } catch (err) {
    state.lupaSandi = {
      ...state.lupaSandi,
      memproses: false,
      sandi: '',
      ulangi: '',
      galat: err && err.message ? err.message : 'Kata sandi belum bisa diperbarui. Coba lagi.'
    };
    render();
  }
}

function aksiLogin(ev) {
  ev.preventDefault();
  if (state.sedangMemproses) return;

  if (state.lupaSandi && state.lupaSandi.pesan) state.lupaSandi.pesan = null;

  const u = $('#inp-username').value.trim();
  const p = $('#inp-password').value;
  const e = {};
  
  if (!u) e.username = 'Nama pengguna wajib diisi.';
  else if (u.length > BATAS.username) e.username = `Nama pengguna maksimal ${BATAS.username} karakter.`;

  if (!p) e.password = 'Kata sandi wajib diisi.';
  else if (p.length > BATAS.password) e.password = `Kata sandi maksimal ${BATAS.password} karakter.`;

  if (!u && !p) e.form = 'Nama pengguna dan kata sandi wajib diisi.';

  /* CATATAN PENTING:
     Di sini DULU ada pemeriksaan `cekLogin(u, p)` yang mencocokkan
     password ke DUMMY_AKUN di browser. Itu keliru: akibatnya akun
     sungguhan (adminimk) ditolak sebelum sempat dikirim ke database.
     Sekarang satu-satunya yang berhak menilai benar/salah adalah
     api.auth.login(). Kalau salah, dia yang melempar galat. */

  if (Object.keys(e).length) {
    state.draft = { username: u, password: p, error: e };
    render();
    const targetId = e.username ? '#inp-username' : '#inp-password';
    const f = $(targetId);
    if (f) {
      f.focus();
      /* Kursor ditaruh di UJUNG teks, bukan di depan. Saat isian
         digambar ulang, browser menaruh kursor di awal — bikin orang
         harus geser manual tiap kali salah ketik. */
      try {
        if (targetId === '#inp-password' && p) {
          f.select();
        } else {
          const n = f.value.length;
          f.setSelectionRange(n, n);
        }
      } catch (err) { /* abaikan */ }
    }
    return;
  }
  
  state.sedangMemproses = true;
  const btn = $('[data-testid="btn-masuk"]');
  if (btn) {
    btn.disabled = true;
    btn.classList.add('is-loading');
    btn.innerHTML = '<span>Memverifikasi...</span>';
  }

  setTimeout(async () => {
    try {
      await api.auth.login(u, p);
      /* Data baru diambil SETELAH login: mode database menolak membaca
         tiket sebelum ada sesi yang sah. */
      await muatData();
      state.sedangMemproses = false;
      state.draft = null;
      state.lupaSandi = buatLupaSandiAwal_();
      state.masuk = true;
      state.pengguna = u;
      mulaiSisaWaktuSesi_(true);
      go('F2');
      toast(`Selamat datang, ${u}.`);
      tawarkanDrafF3Tersimpan_(u);
    } catch (err) {
      state.sedangMemproses = false;
      state.draft = { username: u, password: p, error: { form: err.message || 'Nama pengguna atau kata sandi salah.' } };
      render();
    }
  }, 350);
}
