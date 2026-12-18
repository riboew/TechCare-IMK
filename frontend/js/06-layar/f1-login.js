'use strict';

/* =====================================================================
   5. F1 — LOGIN
   ===================================================================== */
function renderF1() {
  const d = state.draft || { username: '', password: '' };
  const e = (state.draft && state.draft.error) || {};
  return `
  <div class="login-shell">
    <div class="login-wave-bg" aria-hidden="true">
      ${ikonGelombang()}
    </div>

    <form class="login-card" id="form-login" novalidate data-screen="F1">
      <div class="login-brand">
        <span class="brand-mark" aria-hidden="true">TC</span>
        <div>
          <div class="login-card-title">${esc(STORE.nama)}</div>
          <div class="login-sub">Pencatatan servis gadget</div>
        </div>
      </div>

      <div class="field ${e.username ? 'is-invalid' : ''}" id="field-username">
        <label class="field-label" for="inp-username">Username<span class="req" aria-hidden="true">*</span></label>
        <input class="input" id="inp-username" name="username" type="text"
               maxlength="${BATAS.username}"
               autocomplete="username" value="${esc(d.username)}"
               ${!e.password || e.username ? 'data-autofocus' : ''} aria-required="true"
               placeholder="Contoh: teknisi1">
        ${e.username ? `<div class="field-error" data-testid="field-error">${esc(e.username)}</div>` : ''}
      </div>

      <div class="field ${e.password ? 'is-invalid' : ''}" id="field-password">
        <label class="field-label" for="inp-password">Password<span class="req" aria-hidden="true">*</span></label>
        <div class="input-wrap">
          <input class="input" id="inp-password" name="password" type="password"
                 maxlength="${BATAS.password}"
                 autocomplete="current-password" value="${esc(d.password)}"
                 ${!e.username && (e.password || e.form) ? 'data-autofocus' : ''}
                 aria-required="true"
                 placeholder="Ketik password">
          <button type="button" class="input-eye" id="btn-lihat-password"
                  aria-pressed="false" aria-label="Lihat password" data-testid="toggle-password">Lihat</button>
        </div>
        ${e.password ? `<div class="field-error" data-testid="field-error">${esc(e.password)}</div>` : ''}
      </div>

      ${e.form ? `<div class="field-error" id="err-form-login" data-testid="form-error" role="alert">${esc(e.form)}</div>` : ''}

      <button class="btn btn--primary btn--lg btn--block" type="submit" data-testid="btn-masuk">
        <span>Masuk</span>
      </button>
    </form>
  </div>`;
}

function aksiLogin(ev) {
  ev.preventDefault();
  if (state.sedangMemproses) return;

  const u = $('#inp-username').value.trim();
  const p = $('#inp-password').value;
  const e = {};
  
  if (!u) e.username = 'Username wajib diisi.';
  else if (u.length > BATAS.username) e.username = 'Username maksimal 8 karakter.';

  if (!p) e.password = 'Password wajib diisi.';
  else if (p.length > BATAS.password) e.password = `Password maksimal ${BATAS.password} karakter.`;

  if (!u && !p) e.form = 'Username dan password wajib diisi.';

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
      state.masuk = true;
      state.pengguna = u;
      go('F2');
      toast(`Selamat datang, ${u}.`);
    } catch (err) {
      state.sedangMemproses = false;
      state.draft = { username: u, password: p, error: { form: err.message || 'Username atau password salah.' } };
      render();
    }
  }, 350);
}

