'use strict';

/* =====================================================================
   api.js — Lapisan Layanan (satu-satunya pintu ke data)
   =====================================================================

   ATURAN YANG DIJAGA FILE INI:

   1. TIDAK PERNAH menyentuh `state`. Pemanggil yang memasukkan hasilnya
      ke state lewat gantiTiketLokal().

   2. TIDAK ADA data contoh. Tidak ada mode offline. Kalau konfigurasi
      kosong, aplikasi berhenti dengan pesan jelas — bukan diam-diam
      menampilkan data palsu.

   3. Semua fungsi async. Pemanggil wajib await.

   4. Nomor tiket dibuat DATABASE (nilai bawaan kolom id), bukan di sini.

   Akun: satu akun saja. Tidak ada pendaftaran (sign up) di aplikasi.
   Akun baru hanya dibuat lewat database.
   ===================================================================== */


/* =====================================================================
   0. KONFIGURASI
   Dibaca dari frontend/js/00-config.js
   ===================================================================== */
const KONFIG_SUPABASE = (typeof window !== 'undefined' && window.TECHCARE_CONFIG) || {};

const SUPABASE_URL      = KONFIG_SUPABASE.supabaseUrl      || '';
const SUPABASE_ANON_KEY = KONFIG_SUPABASE.supabaseAnonKey || '';

const PESAN_KONFIG =
  'Database belum dikonfigurasi. Isi supabaseUrl dan supabaseAnonKey ' +
  'di frontend/js/00-config.js.';

/* Kolom yang diambil bersama tiket. Ditulis sekali supaya tidak ada
   tempat yang lupa memuat rincian biaya atau riwayat. */
const PILIH_TIKET =
  '*, ' +
  'items:item_biaya(jenis,nama,harga,urutan), ' +
  'log:log_tiket(status,pada)';


/* =====================================================================
   1. KLIEN SUPABASE
   ===================================================================== */
let _klien = null;
let _sudahDicoba = false;

function db() {
  if (_sudahDicoba) return _klien;
  _sudahDicoba = true;

  if (typeof window === 'undefined') return null;
  if (!window.supabase || !SUPABASE_URL || !SUPABASE_ANON_KEY) return null;

  try {
    _klien = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch (e) {
    console.error('[TechCare] Gagal menyiapkan Supabase:', e);
    _klien = null;
  }
  return _klien;
}

/* Berhenti dengan pesan jelas kalau database belum siap.
   Lebih baik gagal terang-terangan daripada berpura-pura jalan. */
function wajib() {
  const k = db();
  if (!k) {
    console.error('[TechCare] ' + PESAN_KONFIG);
    throw new Error('Layanan belum siap. Muat ulang halaman. Kalau masih gagal, hubungi admin.');
  }
  return k;
}


/* =====================================================================
   2. PENERJEMAH BENTUK DATA
   Database memakai snake_case + kolom terpisah.
   Aplikasi memakai camelCase + objek bersarang.
   ===================================================================== */
function dariBaris(r) {
  const items = (r.items || [])
    .slice()
    .sort((a, b) => (Number(a.urutan) || 0) - (Number(b.urutan) || 0))
    .map(it => ({
      jenis: it.jenis,
      nama: it.nama,
      harga: Number(it.harga) || 0
    }));

  const log = (r.log || [])
    .slice()
    .sort((a, b) => new Date(a.pada) - new Date(b.pada))
    .map(l => ({
      status: Number(l.status),
      pada: new Date(l.pada)
    }));

  return {
    id: r.id,
    dibuatPada: new Date(r.dibuat_pada),
    status: Number(r.status),
    pelanggan: r.pelanggan || '',
    wa: r.wa || '',
    kategori: r.kategori || '',
    merk: r.merk || '',
    model: r.model || '',
    seri: r.seri || '',
    keperluan: r.keperluan || '',
    masalah: r.masalah || '',
    catatan: r.catatan || '',
    alasanBatal: r.alasan_batal || null,
    alasanKode: r.alasan_kode || null,
    pembayaran: r.metode_bayar
      ? {
          metode: r.metode_bayar,
          pada: r.dibayar_pada ? new Date(r.dibayar_pada) : null
        }
      : null,
    items,
    log
  };
}

/* Pesan galat Supabase diterjemahkan supaya bisa dibaca pengguna. */
function pesanGalat(pesan) {
  const p = String(pesan || '');
  if (/invalid login credentials/i.test(p)) return 'Nama pengguna atau kata sandi salah.';
  if (/email not confirmed/i.test(p)) return 'Email akun ini belum dikonfirmasi.';
  if (/jwt expired|invalid jwt/i.test(p)) return 'Sesi sudah habis. Silakan masuk lagi.';
  if (/permission denied|row-level security/i.test(p)) return 'Akses ditolak. Pastikan sudah masuk.';
  if (/security purposes.*request this after/i.test(p)) return 'Tunggu beberapa saat sebelum meminta tautan lagi.';
  if (/rate limit|too many requests|over_email_send_rate_limit/i.test(p)) return 'Terlalu banyak permintaan email. Tunggu beberapa saat sebelum mencoba lagi.';
  if (/auth session missing|session.*not found/i.test(p)) return 'Sesi sudah berakhir. Silakan masuk atau minta tautan baru.';
  if (/new password should be different/i.test(p)) return 'Kata sandi baru harus berbeda dari kata sandi sebelumnya.';
  if (/password should be at least|password is too weak|weak password/i.test(p)) return 'Kata sandi belum memenuhi syarat keamanan.';
  if (/failed to fetch|networkerror|load failed/i.test(p)) {
    return 'Tidak bisa menghubungi database. Periksa koneksi internet.';
  }
  console.error('[TechCare] Pesan layanan belum dikenali:', p);
  return 'Terjadi kesalahan saat memproses permintaan. Coba lagi. Kalau masih gagal, hubungi admin.';
}


/* =====================================================================
   3. API
   ===================================================================== */
const api = {

  /* Dipakai layar untuk tahu apakah ada gunanya menampilkan form login. */
  siap: () => !!db(),

  /* ---------------------------------------------------------------
     AUTHENTICATION
     Supabase Auth hanya mengenal email. Aplikasi ini memakai username.
     Penerjemahnya: tabel profiles + fungsi email_untuk_username().
     --------------------------------------------------------------- */
  auth: {

    async login(username, password) {
      const k = wajib();
      const u = String(username || '').trim();
      const p = String(password || '');

      const email = await this._emailDariUsername(u);
      if (!email) throw new Error('Nama pengguna atau kata sandi salah.');

      const { data, error } = await k.auth.signInWithPassword({ email, password: p });
      if (error) throw new Error(pesanGalat(error.message));

      return { username: u, email: data && data.user ? data.user.email : email };
    },

    async kirimResetSandi(username) {
      const k = wajib();
      const u = String(username || '').trim();
      if (!u) return;

      const email = await this._emailDariUsername(u);
      if (!email) return;

      let halaman;
      try {
        halaman = new URL('./', window.location.href);
      } catch (e) {
        throw new Error('Tautan atur ulang kata sandi belum bisa dikirim dari halaman ini. Buka aplikasi lewat alamat webnya, lalu coba lagi.');
      }
      if (halaman.protocol !== 'https:' && halaman.protocol !== 'http:') {
        throw new Error('Tautan atur ulang kata sandi belum bisa dikirim dari halaman ini. Buka aplikasi lewat alamat webnya, lalu coba lagi.');
      }

      const { error } = await k.auth.resetPasswordForEmail(email, { redirectTo: halaman.href });
      if (error) throw new Error(pesanGalat(error.message));
    },

    async sesiPemulihan() {
      const k = wajib();
      const { data, error } = await k.auth.getSession();
      if (error) throw new Error(pesanGalat(error.message));
      if (!data || !data.session || !data.session.user) return null;

      const email = data.session.user.email || '';
      const username = await this._usernameDariEmail(email);
      return { username, email };
    },

    async gantiSandiBaru(baru) {
      const k = wajib();
      const { data, error } = await k.auth.updateUser({ password: String(baru || '') });
      if (error) throw new Error(pesanGalat(error.message));
      return !!(data && data.user);
    },

    async logout() {
      const k = db();
      if (!k) return;
      try { await k.auth.signOut(); } catch (e) { /* diabaikan */ }
    },

    /* Dipakai saat halaman dibuka: apakah sesi ini masih sah? */
    async sesiAktif() {
      const k = db();
      if (!k) return null;

      let data;
      try {
        const hasil = await k.auth.getSession();
        data = hasil && hasil.data;
      } catch (e) {
        return null;
      }

      if (!data || !data.session) return null;

      const email = (data.session.user && data.session.user.email) || '';
      const username = await this._usernameDariEmail(email);
      return { username, email };
    },

    /* --- Pembantu internal --- */

    async _emailDariUsername(username) {
      const k = wajib();
      const u = String(username || '').trim();
      if (!u) return null;

      const { data, error } = await k.rpc('email_untuk_username', { p_username: u });
      if (error) throw new Error(pesanGalat(error.message));
      return data || null;
    },

    async _usernameDariEmail(email) {
      const k = db();
      const e = String(email || '');
      if (!k) return e.split('@')[0] || 'pengguna';

      const { data } = await k
        .from('profiles')
        .select('username')
        .eq('email', e)
        .maybeSingle();

      if (data && data.username) return data.username;
      return e.split('@')[0] || 'pengguna';
    }
  },

  /* ---------------------------------------------------------------
     TIKET
     --------------------------------------------------------------- */
  tiket: {

    async getAll() {
      const k = wajib();

      const { data, error } = await k
        .from('tiket')
        .select(PILIH_TIKET)
        .order('dibuat_pada', { ascending: false });

      if (error) throw new Error(pesanGalat(error.message));
      return (data || []).map(dariBaris);
    },

    async getById(id) {
      const k = wajib();

      const { data, error } = await k
        .from('tiket')
        .select(PILIH_TIKET)
        .eq('id', id)
        .maybeSingle();

      if (error) throw new Error(pesanGalat(error.message));
      return data ? dariBaris(data) : null;
    },

    /* Buat tiket baru. Nomor tiket dari DEFAULT kolom id di database. */
    async create(draft) {
      const k = wajib();
      const isi = serializeDraftTiket(draft);

      const { data, error } = await k
        .from('tiket')
        .insert({
          status: 1,
          pelanggan: isi.pelanggan,
          wa: isi.wa,
          kategori: isi.kategori,
          merk: isi.merk,
          model: isi.model,
          seri: isi.seri,
          keperluan: isi.keperluan,
          masalah: isi.masalah,
          catatan: isi.catatan
        })
        .select()
        .single();

      if (error) throw new Error(pesanGalat(error.message));
      if (!data || !data.id) {
        throw new Error('Pesanan sudah tersimpan, tetapi nomor tiket belum terbaca. Muat ulang halaman untuk memeriksanya sebelum mencatat ulang.');
      }

      /* Ambil ulang supaya riwayat dari trigger ikut terbawa. */
      const lengkap = await this.getById(data.id);
      return lengkap || dariBaris({ ...data, items: [], log: [] });
    },

    /* Ubah data identitas tiket. Status TIDAK disentuh di sini, dan
       kolom status tidak boleh diubah langsung (hak aksesnya per kolom). */
    async update(id, draft) {
      const k = wajib();
      const isi = serializeDraftTiket(draft);

      const { error } = await k
        .from('tiket')
        .update({
          pelanggan: isi.pelanggan,
          wa: isi.wa,
          kategori: isi.kategori,
          merk: isi.merk,
          model: isi.model,
          seri: isi.seri,
          keperluan: isi.keperluan,
          masalah: isi.masalah,
          catatan: isi.catatan
        })
        .eq('id', id);

      if (error) throw new Error(pesanGalat(error.message));

      return this.getById(id);
    },

    /* Jalankan perpindahan status.
       Aturan boleh/tidaknya tetap di workflow.js; file ini hanya
       menjalankan keputusan yang sudah diambil di sana. */
    async updateStatus(id, aksi, opsi) {
      const o = opsi || {};
      const k = wajib();

      if (!id) throw new Error('Tidak ada tiket yang sedang dibuka. Kembali ke daftar lalu buka ulang tiketnya.');

      /* Kondisi terkini diambil dulu, supaya aturan transisi diuji
         terhadap data sebenarnya, bukan salinan lama di layar. */
      const t = await this.getById(id);
      if (!t) {
        throw new Error(`Tiket ${id} sudah tidak tersedia. Muat ulang halaman untuk melihat data terbaru.`);
      }

      const hasil = terapkanAksi(t, aksi, o);
      if (!hasil.boleh) throw new Error(hasil.alasan);

      const hapusBayar = aksi === AKSI.BATALKAN || aksi === AKSI.KEMBALI;

      const { error } = await k.rpc('ubah_status_tiket', {
        p_tiket_id: id,
        p_status: t.status,
        p_alasan_batal: aksi === AKSI.BATALKAN ? (t.alasanBatal || null) : null,
        p_alasan_kode: aksi === AKSI.BATALKAN ? (t.alasanKode || null) : null,
        p_metode_bayar: aksi === AKSI.SERAHKAN ? (o.metode || 'Tunai') : null,
        p_dibayar_pada: aksi === AKSI.SERAHKAN ? new Date().toISOString() : null,
        p_hapus_bayar: hapusBayar
      });

      if (error) throw new Error(pesanGalat(error.message));

      return this.getById(id);
    },

    /* Simpan rincian biaya. Satu permintaan, satu transaksi:
       kalau gagal, data lama tidak ikut hilang. */
    async saveItems(id, items) {
      const k = wajib();
      if (!id) throw new Error('Tidak ada tiket yang sedang dibuka.');
      const bersih = serializeItems(items);

      const { error } = await k.rpc('simpan_item_biaya', {
        p_tiket_id: id,
        p_items: bersih
      });

      if (error) throw new Error(pesanGalat(error.message));
      return bersih;
    }
  }
};

window.api = api;
