# TechCare Electronics

TechCare Electronics adalah aplikasi kasir untuk counter servis gadget. Satu tiket berjalan dari unit masuk, pemeriksaan, rincian biaya, sampai unit diserahkan dan kuitansinya terbit. Riwayatnya tetap tersimpan setelah layar ditutup.

Aplikasi ini bisa dicoba di [techcareimk.netlify.app](https://techcareimk.netlify.app). Ada tujuh layar dan dialog interaktif, ditulis dengan HTML, CSS, dan JavaScript tanpa build tools.

## Yang ada di dalamnya

- Antrean servis dengan enam status: Pemeriksaan, Menunggu Konfirmasi, Sedang Dikerjakan, Siap Diambil, Sudah Diambil, dan Dibatalkan.
- Data pelanggan, unit, keluhan, kelengkapan, dan nomor WhatsApp.
- Rincian biaya dan lembar tagihan servis, ditambah dokumen cetak untuk tanda terima, kuitansi, dan surat pengembalian unit.
- Rincian biaya tersimpan otomatis setelah berhenti mengubah isian (jeda 800 ms). Perubahan yang valid disimpan berurutan tanpa menimpa ketikan yang lebih baru; isian yang belum lengkap atau gagal disimpan ditandai dan menahan aksi status sampai berhasil. Pengguna diminta konfirmasi sebelum meninggalkan F3 yang masih berisi atau membuang perubahan biaya F5 yang tertunda, dan browser memperingatkan sebelum halaman dimuat ulang atau ditutup. Saat keluar akun secara manual, rincian yang tertunda dicoba disimpan lebih dulu; bila gagal, pengguna tetap masuk.
- Selama pembuatan pesanan, konfirmasi perubahan status, atau simpan hasil edit tiket sedang diproses, tombol dan kontrol dialog dikunci, dialog tidak bisa ditutup, dan aksi ganda diabaikan. Aturan transisi status, syarat minimal satu item berharga untuk pengajuan, total di atas Rp 0 untuk penerbitan tagihan, dan penguncian rincian biaya sejak Sedang Dikerjakan juga ditegakkan oleh fungsi database.
- Pesan WhatsApp untuk tanda terima, estimasi, kabar unit siap diambil, dan kuitansi. Pesannya berupa teks, belum dilampiri berkas.
- Riwayat tiket selesai dan dibatalkan, dengan pencarian, filter, dan ekspor rekap ke Excel.
- Login memakai nama pengguna, termasuk alur lupa kata sandi lewat email. Sesi berakhir setelah 30 menit tanpa aktivitas, dengan peringatan 2 menit sebelumnya. Keyboard, klik, gerakan mouse, scroll, dan sentuhan memperpanjang sesi selama peringatan belum tampil; setelah peringatan tampil, hanya tombol Tetap Masuk yang memperpanjang sesi.
- Draf Catat Pesanan Baru yang belum dikirim disimpan sementara saat sesi berakhir karena waktu, terikat ke akun yang sedang masuk, dan berlaku sampai 24 jam. Setelah akun yang sama masuk kembali dan data siap, draf ditawarkan untuk dipulihkan.

Semua data disimpan di Supabase, termasuk akun login. Aplikasi butuh internet dan tidak punya data contoh, mode offline, atau halaman pendaftaran akun.

---

## 1. Peta folder

| Folder | Isinya | Kapan dibuka |
|---|---|---|
| `frontend/` | Seluruh sumber aplikasi | Saat mengubah tampilan atau perilaku |
| `frontend/css/` | 15 file gaya, bernomor sesuai urutan muat | Saat mengubah warna, ukuran, tata letak, animasi |
| `frontend/js/` | 52 file logika, dikelompokkan per lapisan | Saat mengubah perilaku |
| `database/` | Skema SQL (migrasi) dan catatan database | Saat menyiapkan atau mengubah database Supabase |
| `tools/` | Skrip penggabung untuk `BUAT-DEMO.bat` | Jarang. Hanya kalau cara penggabungan berubah |
| `dist/` | Hasil gabungan, siap dibagikan. **Tidak ikut git** | Saat mengirim ke orang lain |

Isi `frontend/js/` dibagi tujuh lapisan. Nomor di depan folder adalah urutan muat, dan urutan itu wajib benar:

| Folder | Isi | Boleh memanggil |
|---|---|---|
| `01-data/` | Status tiket, batas input, data master | Tidak memanggil apa pun |
| `02-utils/` | Format rupiah, format tanggal, pembantu teks, nomor & template WhatsApp | `01-data` |
| `03-security/` | Pembersih teks dan penormal data | `01-data`, `02-utils` |
| `04-services/` | Aturan bisnis dan jembatan data | lapisan di atasnya |
| `05-komponen/` | Ikon, badge, toast, dan seluruh modal | lapisan di atasnya |
| `06-layar/` | Satu file untuk satu layar | lapisan di atasnya |
| `07-inti/` | State, router, render, kerangka, penanganan event | hampir semuanya |
| `99-main.js` | Titik mulai | selalu paling akhir |

---

## 2. Mau mengubah sesuatu, buka file mana

| Yang mau diubah | File |
|---|---|
| Warna, ukuran huruf, jarak, sudut melengkung | `css/00-tokens.css` |
| Tampilan tombol, input, tabel, badge | `css/03-komponen.css` |
| Tampilan sidebar dan menu atas | `css/02-tata-letak.css` |
| Tampilan satu layar tertentu | `css/04-...` sampai `css/09-...` |
| Tampilan kuitansi dan tanda terima | `css/08-dokumen.css` |
| Tampilan di layar HP | `css/12-responsif.css` |
| Tampilan saat dicetak | `css/13-cetak.css` |
| **Semua animasi, transisi, dan setelan kurangi gerakan** | **`css/14-animasi.css`** |
| **Bentuk dan ukuran ikon** | **`js/05-komponen/ikon.js`** |
| Isi teks layar Login | `js/06-layar/f1-login.js` |
| Isi teks layar Pesanan Aktif | `js/06-layar/f2-antrean.js` |
| Isi teks form Catat Pesanan | `js/06-layar/f3-form.js` |
| Isi teks layar Pemeriksaan | `js/06-layar/f4-detail.js` |
| Isi teks layar Rincian Biaya | `js/06-layar/f5-biaya.js` |
| Isi teks kuitansi | `js/06-layar/f6-kwitansi.js` |
| Isi teks layar Riwayat | `js/06-layar/f7-riwayat.js` |
| Isi salah satu modal | `js/05-komponen/modal-*.js` |
| Nama status dan urutan kartu antrean | `js/01-data/status.js` |
| Daftar merk, kategori, alasan batal | `js/01-data/master-data.js` |
| Alamat project dan kunci Supabase | `js/00-config.js` |
| Batas panjang isian, harga, dan batas waktu sesi | `js/01-data/limits.js` |
| Timer sesi dan peringatan sebelum keluar | `js/04-services/sesi.js` |
| Aturan perpindahan status tiket | `js/04-services/workflow.js` dan fungsi `ubah_status_tiket` di database (migrasi 005 atau migrasi lanjutannya) |
| Semua akses data (satu-satunya pintu) | `js/04-services/api.js` |
| Bentuk tabel dan aturan database | `database/migrations/` |
| Nomor WhatsApp dan template pesan | `js/02-utils/wa.js` |
| Pembantu teks (nama depan, nama unit) | `js/02-utils/teks.js` |
| Reaksi sebuah tombol | `js/07-inti/events-klik-*.js` |
| Pindah layar, keluar akun | `js/07-inti/router.js` |
| Simpan dan pulihkan draf F3 saat sesi berakhir | `js/07-inti/draf-pemulihan.js` |
| Simpan otomatis rincian biaya F5 dan antrean perubahannya | `js/07-inti/autosave-biaya.js` |
| Judul halaman dan tombol atas | `js/07-inti/shell.js` |
| Ketik, pilih, Enter, Esc | `js/07-inti/events-lain.js` |

---

## 3. Sebaran tipe revisi

Bagian ini menunjukkan file mana saja yang ikut tersentuh kalau ada perubahan besar. Gunanya untuk tahu luas dampaknya sebelum mulai, bukan untuk diikuti sebagai langkah.

| Tipe revisi | File yang ikut tersentuh |
|---|---|
| **Animasi baru** | `css/14-animasi.css` saja. Semua gerak wajib di sini, termasuk pasangan aturan di blok `prefers-reduced-motion` |
| **Ikon baru atau diganti** | `js/05-komponen/ikon.js`. File layar cukup memanggil fungsinya |
| **Layar baru** | `js/06-layar/` file baru, `css/` file baru, `js/07-inti/render.js` daftar layar, `index.html` dua baris |
| **Modal baru** | `js/05-komponen/modal-*.js` file baru, `js/05-komponen/modal-gambar.js` tabel pemilih, `index.html` satu baris |
| **Entitas data baru** (sparepart, supplier) | `js/01-data/` file baru, `js/04-services/workflow.js` aturan, `index.html` satu baris, layar yang menampilkannya |
| **Aturan status tiket berubah** | `js/01-data/status.js` urutan dan label, `js/04-services/workflow.js` syarat transisi, fungsi `ubah_status_tiket` dan `simpan_item_biaya` di database (buat migrasi baru, jangan ubah migrasi lama), layar F4, F5, F6 ikut menyesuaikan |
| **Teks template WhatsApp** | `js/02-utils/wa.js` |
| **Tombol atau aksi baru** | Layar terkait, `js/07-inti/events-klik-*.js` kelompok yang cocok, `index.html` kalau ada file baru |
| **Warna atau jarak global** | `css/00-tokens.css`. Jangan menulis nilai warna langsung di file lain |

---

## 4. Aturan yang tidak boleh dilanggar

1. **Jangan pakai `import` atau `export`.** Browser memblokirnya saat file dibuka langsung dari hard disk. Aplikasi akan blank.
2. **Aplikasi butuh internet.** Pustaka Supabase dan seluruh data datang dari jaringan. Tidak ada data cadangan di browser. Kalau gagal memuat, tampilkan pesan galat — jangan pernah menampilkan data karangan.
3. **Jangan pakai `fetch` atau `XMLHttpRequest` sendiri.** Semua akses data harus lewat `api.js`. Kalau butuh data baru, tambahkan fungsinya di sana.
4. **Jangan mengedit `dist/`.** Hasilnya akan tertimpa.
5. **Jangan mengacak urutan `<link>` dan `<script>` di `index.html`.** CSS yang dimuat belakangan menimpa yang duluan. `00-config.js` wajib paling atas, dan `99-main.js` wajib paling bawah.
6. **Setiap file baru wajib didaftarkan di `index.html`.** Kalau tidak, file itu tidak akan ikut tergabung.
7. **`transition` dan `animation` hanya boleh ditulis di `css/14-animasi.css`.** File lain tidak boleh punya. Gerak baru wajib disertai pasangannya di blok `prefers-reduced-motion` pada file yang sama.
8. **Markup `<svg>` hanya boleh ada di `js/05-komponen/ikon.js`.** File layar memanggil fungsinya, tidak menulis SVG langsung.
9. **Jangan menulis warna atau ukuran langsung.** Ambil dari `css/00-tokens.css`.
10. **`api.js` tidak boleh menyentuh `state`.** Lapisan layanan mengembalikan data; layar yang memasukkannya ke state lewat `gantiTiketLokal()`. Ini yang mencegah data di layar berbeda dengan data di database.
11. **`00-config.js` ikut git, tapi isinya hanya kunci publik.** File ini wajib ada di repo karena halaman yang di-deploy perlu alamat project. Yang **haram** di dalamnya: `service_role` key — kunci itu melewati seluruh RLS.
12. **Setiap kali mengubah isi file CSS atau JS, naikkan angka `?v=` di `index.html`.** Semua rujukan lokal di sana memakai angka versi yang sama. Naikkan satu angka dari versi yang sedang dipakai (misalnya dari `?v=4` menjadi `?v=5`) lalu simpan. Gunanya: browser dan hosting tidak memakai salinan lama. Tanpa ini, perubahan kode bisa tidak terlihat dan orang mengira aplikasinya rusak.

---

## 5. Kalau ada yang rusak

1. Buka `frontend/index.html` di browser.
2. Tekan `F12`, pilih tab **Console**.
3. Baca pesan berwarna merah. Biasanya menyebut nama file dan nomor baris.
4. Buka file yang disebut, perbaiki.
5. Jalankan `BUAT-DEMO.bat` lagi.

Kalau layar kosong total dan Console tidak menyebut apa pun, kemungkinan besar ada file yang lupa didaftarkan di `index.html`.

---

## 6. Menjalankan aplikasi

Buka `frontend/index.html` di browser. Tidak perlu instalasi atau terminal, tapi aplikasi tetap butuh internet karena data diambil dari Supabase. Kalau koneksi putus, aplikasi menampilkan pesan gagal memuat, bukan data palsu.

Login memakai akun yang dibuat lewat Supabase Dashboard (lihat `database/README.md`). Aplikasi ini tidak punya halaman pendaftaran.

---

## 7. Membuat file demo untuk dibagikan

Jalankan `BUAT-DEMO.bat` di folder ini, lalu tunggu sampai muncul tulisan `Berhasil`. Hasilnya ada di:

```
dist/TechCare-Demo.html
```

File itu berisi seluruh CSS dan JavaScript di dalam dirinya sendiri. Kirim file itu sendirian lewat WhatsApp atau Google Drive. Orang yang menerimanya tinggal membuka file itu, tetapi tetap butuh internet dan akun login.

Jangan edit file di dalam `dist/`. Setiap kali `BUAT-DEMO.bat` dijalankan, isinya ditimpa.

---

## 8. Menyambung ke database (Supabase)

Aplikasi ini **selalu** memakai database. Tidak ada mode kedua.

### Langkah menyambung

1. Buat project di [app.supabase.com](https://app.supabase.com), tunggu
   sampai selesai provisioning.
2. Buka **SQL Editor**, jalankan file di `database/migrations/` **berurutan**
   dari `001` sampai `005`. Migrasi `005_kunci_alur_dan_biaya.sql` wajib
   dijalankan agar aturan transisi status, validasi total, dan penguncian
   rincian biaya juga ditegakkan di database. Urutan dan penjelasannya di
   `database/README.md`.
3. Buat akun login lewat **Supabase Dashboard → Authentication → Users**.
   Isi metadata `username` saat membuat akun. Aplikasi **tidak punya
   pendaftaran**; akun baru hanya dibuat lewat dashboard. Detailnya ada di
   `database/README.md`.
4. Isi `frontend/js/00-config.js`:
   - `supabaseUrl` — Settings → Data API → Project URL
   - `supabaseAnonKey` — Settings → API Keys → publishable / anon
5. Buka `frontend/index.html`. Kalau konfigurasi kosong, percobaan masuk
   akan gagal dengan pesan "Layanan belum siap. Muat ulang halaman. Kalau
   masih gagal, hubungi admin." Petunjuk konfigurasi yang terperinci hanya
   ditulis ke Console browser; pengguna tidak diberi data palsu.

### Yang perlu diingat

- **Jangan pernah menaruh `service_role` key di `00-config.js`.** Kunci itu
  melewati seluruh RLS. Yang boleh hanya kunci publik (`publishable`/`anon`).
- Yang melindungi data bukan kerahasiaan kunci publik, melainkan **RLS**.
  Kunci itu memang dikirim ke setiap pengunjung, jadi wajar ada di repo.
- Supabase Auth hanya mengenal email. Aplikasi ini tetap memakai username
  karena ada tabel `profiles` dan fungsi `email_untuk_username()` sebagai
  penerjemah.
- Aplikasi butuh internet. Kalau koneksi putus, yang muncul pesan galat —
  itu disengaja, supaya tidak ada data palsu yang dikira data asli.
- File hasil `BUAT-DEMO.bat` menggabungkan semuanya jadi satu HTML, tapi
  **tetap butuh internet**, karena pustaka Supabase diambil dari CDN.

## 9. Lupa kata sandi

Fitur ini memakai Supabase Auth. Pengguna tidak perlu mengetik email.

1. Di layar Login, pilih **Lupa kata sandi?**.
2. Isi nama pengguna. Aplikasi memanggil `email_untuk_username`, lalu
   meminta Supabase mengirim tautan reset ke email terdaftar. Pesan di layar
   selalu generik agar tidak membuka info apakah nama pengguna ada.
3. Tautan mengarah kembali ke situs Netlify. Aplikasi menampilkan isian
   kata sandi baru dan konfirmasinya.
4. Setelah kata sandi disimpan, sesi pemulihan ditutup dan pengguna kembali
   ke Login.

### Setelan Supabase yang wajib

- Buka Supabase Dashboard, lalu Authentication > URL Configuration.
- Isi **Site URL** dengan `https://techcareimk.netlify.app`.
- Tambahkan `https://techcareimk.netlify.app/` ke **Redirect URLs**.
- Kalau alamat Netlify berubah, perbarui keduanya.
- Coba fitur ini dari situs Netlify, bukan dengan membuka `frontend/index.html`
  langsung, karena tautan email harus kembali ke alamat HTTPS.
- Pengiriman email dibatasi oleh Supabase. Kalau batas tercapai, aplikasi
  menampilkan pesan untuk mencoba lagi nanti.

Aplikasi tidak menyimpan email atau kata sandi di tabel `profiles`. Keduanya
dikelola Supabase Auth. File SQL yang berisi akun admin dan data contoh tidak
disimpan di repo ini.
