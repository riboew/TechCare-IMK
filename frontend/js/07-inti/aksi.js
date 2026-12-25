'use strict';

/* =====================================================================
   aksi.js - Aksi perubahan status tiket, kirim WhatsApp, dan layar cadangan
   ===================================================================== */

/* =====================================================================
   13. AKSI STATUS
   ===================================================================== */
function aksiStatus(aksi) {
  if (state.sedangMemproses) return;
  const t = tiketAktif_();
  if (!t) return;

  if (aksi === 'diagnosa') {
    go('F5', { tiketId: t.id, asal: 'F4' });
    return;
  }

  const peta = {
    ajukan: AKSI.AJUKAN,
    mulai: AKSI.MULAI,
    terbitkan: AKSI.TERBITKAN
  };
  const a = peta[aksi];
  if (!a) return;

  if (a === AKSI.AJUKAN) {
    const cek = cekAksi(a, t);
    if (!cek.boleh) { toast(cek.alasan, 'err'); return; }
  }

  if (a === AKSI.MULAI) {
    const cek = cekAksi(a, t);
    if (!cek.boleh) { toast(cek.alasan, 'err'); return; }
    bukaModal('A');
    return;
  }

  if (a === AKSI.TERBITKAN) {
    const cek = cekAksi(a, t);
    if (!cek.boleh) { toast(cek.alasan, 'err'); return; }
    bukaModal('E');
    return;
  }

  state.sedangMemproses = true;
  const btn = $(`[data-aksi="${aksi}"]`);
  if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }

  setTimeout(async () => {
    try {
      /* Jangan mengubah status sebelum snapshot terakhir sudah diterima
         database. Kalau simpan otomatis gagal, biarkan pengguna di F5. */
      if (a === AKSI.AJUKAN) {
        const hasilSimpan = await pastikanBiayaTersimpan_(t.id);
        if (!hasilSimpan.ok) throw new Error(hasilSimpan.pesan || 'Rincian biaya belum tersimpan.');
      }
      gantiTiketLokal(await api.tiket.updateStatus(t.id, a));
      state.sedangMemproses = false;
      if (a === AKSI.AJUKAN) toast('Biaya diajukan. Status: Menunggu Konfirmasi.', 'ok');
      render();
    } catch (err) {
      state.sedangMemproses = false;
      if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); }
      toast(err.message || 'Gagal memproses aksi', 'err');
    }
  }, 350);
}

/* =====================================================================
   14. WHATSAPP
   ===================================================================== */
function kirimWA(jenis) {
  const t = tiketAktif_();
  if (!t) return;
  if (jenis === 'estimasi' && !(t.status === 2 || t.status === 3)) {
    toast('Estimasi dikirim setelah biaya diajukan ke pelanggan.', 'warn');
    return;
  }
  if (jenis === 'siap-diambil' && t.status !== 4) {
    toast('Notifikasi siap diambil hanya untuk unit yang sudah selesai.', 'warn');
    return;
  }
  if (jenis === 'kwitansi' && t.status !== 5) {
    toast('Kuitansi bisa dikirim setelah unit diambil.', 'warn');
    return;
  }
  const isi = templateWA(jenis, t);
  if (!isi) return;
  window.open(`https://wa.me/${isi.nomor}?text=${encodeURIComponent(isi.pesan)}`, '_blank', 'noopener');
  toast('WhatsApp terbuka di tab baru dengan pesan terisi. Tekan Kirim di sana.', 'ok');
}

/* =====================================================================
   15. LAYAR CADANGAN
   ===================================================================== */
function layarHilang(kode) {
  return kerangka('F2', 'Tiket tidak ditemukan', '', `
    <div class="empty">
      <strong>Tiket itu sudah tidak ada di antrean.</strong>
      <p>Mungkin sudah dipindah ke Riwayat Selesai, atau halaman di-refresh sehingga data contoh kembali ke awal.</p>
      <button class="btn btn--primary" data-go="F2">Kembali ke Pesanan Aktif</button>
    </div>`, {});
}
