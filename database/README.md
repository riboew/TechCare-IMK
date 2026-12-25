# Database TechCare

Folder ini berisi file SQL untuk menyiapkan database Supabase yang dipakai
aplikasi. File-file ini dijalankan manual di **SQL Editor**, bukan oleh
server aplikasi. Tidak ada data contoh yang disertakan.

---

## Urutan menyiapkan database

Semua migrasi dijalankan di **SQL Editor → + New query → paste → Run**.

| Urut | File | Isi |
|---|---|---|
| 1 | `migrations/001_tabel.sql` | 5 tabel + indeks |
| 2 | `migrations/002_fungsi.sql` | nomor tiket, ubah status, simpan item, profil, cari email |
| 3 | `migrations/003_trigger.sql` | trigger otomatis, isi profil akun yang sudah ada, bersihkan trigger lain di auth.users |
| 4 | `migrations/004_rls.sql` | RLS + policy + hak akses |
| 5 | `migrations/005_kunci_alur_dan_biaya.sql` | tegakkan transisi status, validasi biaya, dan kunci rincian biaya di database |

`005_kunci_alur_dan_biaya.sql` wajib dijalankan setelah `001` sampai `004`.
File ini mengganti fungsi `ubah_status_tiket` dan `simpan_item_biaya` dari
`002_fungsi.sql` tanpa membuat tabel atau mengubah data. Database menolak
perpindahan status di luar alur, pengajuan tanpa item berharga di atas Rp 0,
penerbitan tagihan dengan total Rp 0, dan perubahan rincian biaya pada tiket
berstatus 3 atau lebih. Nomor tiket tetap dibuat oleh database sebagai nilai
bawaan kolom `id`.

Semua file migrasi **idempoten**: aman dijalankan berulang, tidak menghapus
data yang sudah ada.

**Perhatian:** `003_trigger.sql` menghapus semua trigger noninternal di
`auth.users` selain `pengguna_baru_buat_profil` milik aplikasi ini. File itu
dibuat untuk database TechCare sendiri. Jangan jalankan di project Supabase
yang juga dipakai aplikasi lain dengan trigger pada `auth.users`, karena
trigger aplikasi lain itu akan ikut terhapus.

## Membuat akun login

Akun tidak dibuat oleh tabel. Buat akun lewat **Supabase Dashboard →
Authentication → Users → Add user**. Jangan menaruh email, password, atau
kredensial asli di repo.

Saat membuat akun:

- Gunakan email yang benar-benar bisa menerima email dari Supabase.
- Isi **User Metadata** dengan bentuk `{"username":"nama_login"}`. Nilai
  `nama_login` inilah yang dipakai di form login aplikasi.
- Pastikan email sudah terkonfirmasi. Jika dashboard menyediakan opsi
  **Auto Confirm User**, aktifkan.

Migrasi `003_trigger.sql` membuat baris `profiles` dari metadata tersebut
setelah akun ditambahkan. Jika akun sudah ada sebelum migrasi dijalankan,
migrasi itu juga mengisi profil yang belum ada. Tanpa baris profil yang
terhubung ke akun, aplikasi tidak bisa mencocokkan username dengan email
untuk login.

## Kalau skema berubah nanti

Buat file baru bernomor lanjut, **jangan ubah file lama**. File lama adalah
sejarah; mengubahnya membuat database kamu dan database orang lain berbeda.

```
migrations/006_tambah_kolom_garansi.sql
```

Setelah itu, sesuaikan kode aplikasi. Daftarnya:

| Yang berubah | File yang ikut |
|---|---|
| Nama kolom | `frontend/js/04-services/api.js` → `dariBaris()` |
| Tabel/relasi baru | `api.js` → `PILIH_TIKET` dan `getAll()` |
| Aturan status | `frontend/js/04-services/workflow.js` dan fungsi database `ubah_status_tiket` (buat migrasi baru untuk mengubahnya) |
| Bentuk nomor tiket | `002_fungsi.sql` (fungsi `buat_nomor_tiket`) |

Nomor tiket dibuat **hanya** di database, sebagai nilai bawaan kolom `id`.
Tidak ada lagi pembuatan nomor di browser, jadi tidak ada dua tempat yang
bisa menghasilkan nomor berbeda.
