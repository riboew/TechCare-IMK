'use strict';

/* =====================================================================
   render.js - Menggambar layar aktif
   ===================================================================== */

/* =====================================================================
   4. RENDER UTAMA
   ===================================================================== */

/* Layar sementara saat data belum siap.
   Data selalu diambil dari jaringan, jadi jeda itu pasti ada. Tanpa
   layar ini, yang terlihat adalah halaman kosong dan orang mengira
   aplikasinya rusak. */
function layarMemuat_() {
  return `
    <div class="layar-tunggu">
      <div class="empty">
        <strong>Memuat data…</strong>
        <p>Sedang mengambil data servis.</p>
      </div>
    </div>`;
}

/* Layar saat pemuatan gagal. Selalu sebutkan sebabnya, jangan diam. */
function layarGalat_() {
  const pesan = state.galatData || 'Terjadi kesalahan yang tidak diketahui.';
  return `
    <div class="layar-tunggu">
      <div class="empty">
        <strong>Data gagal dimuat</strong>
        <p>${esc(pesan)}</p>
        <p>Periksa koneksi internet, lalu muat ulang halaman ini.</p>
      </div>
    </div>`;
}

/* Layar yang terakhir benar-benar digambar; dipakai untuk animasi masuk
   hanya saat pindah layar, bukan pada setiap render ulang (filter, cari). */
let layarTercetakSebelumnya_ = null;

function render() {
  const host = $('#screen');
  if (!host) return;

  /* --- Keadaan belum siap: jangan gambar layar biasa --- */
  if (state.memuat) {
    host.innerHTML = layarMemuat_();
    return;
  }
  if (state.galatData && state.tiket.length === 0 && state.layar !== 'F1') {
    host.innerHTML = layarGalat_();
    return;
  }

  // Simpan posisi scroll slider chips jika ada sebelum re-render
  const chipsLama = $('.chips');
  const scrollChips = chipsLama ? chipsLama.scrollLeft : 0;

  const fn = {
    F1: renderF1, F2: renderF2, F3: renderF3, F4: renderF4,
    F5: renderF5, F6: renderF6, F7: renderF7
  }[state.layar] || renderF2;

  const gantiLayar = layarTercetakSebelumnya_ !== state.layar;
  layarTercetakSebelumnya_ = state.layar;

  host.innerHTML = fn();
  host.classList.toggle('layar-masuk', gantiLayar);
  gambarModal();

  // Pulihkan posisi scroll chips agar tidak mental ke depan
  if (scrollChips > 0) {
    const chipsBaru = $('.chips');
    if (chipsBaru) {
      chipsBaru.scrollLeft = scrollChips;
    }
  }

  requestAnimationFrame(() => pasaFokusOtomatis());
}

function pasaFokusOtomatis() {
  if (state.layar !== 'F1') return;
  const fokus = $('[data-autofocus]');
  if (!fokus) return;
  try {
    fokus.focus({ preventScroll: true });
    /* Taruh kursor di ujung teks. Tanpa ini, isian yang digambar ulang
       kehilangan posisi kursor dan kembali ke depan. */
    if (typeof fokus.setSelectionRange === 'function') {
      const n = String(fokus.value || '').length;
      fokus.setSelectionRange(n, n);
    }
  } catch (e) { /* abaikan */ }
}
