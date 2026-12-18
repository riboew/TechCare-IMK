-- =====================================================================
--  001_tabel.sql — Tabel dan indeks
-- =====================================================================
--  Jalankan pertama. Aman diulang.
-- =====================================================================

create extension if not exists pgcrypto;


-- 1. Penomoran tiket harian. Satu baris per tanggal.
create table if not exists public.nomor_urut (
  tanggal   date    primary key,
  terakhir  integer not null default 0
);


-- 2. Tiket servis. Satu baris = satu pesanan.
create table if not exists public.tiket (
  id            text primary key,
  dibuat_pada   timestamptz not null default now(),
  status        smallint not null default 1 check (status between 1 and 6),

  pelanggan     text not null,
  wa            text not null,

  kategori      text,
  merk          text,
  model         text,
  seri          text,
  keperluan     text,
  masalah       text,
  catatan       text,

  alasan_batal  text,
  alasan_kode   text,

  metode_bayar  text,
  dibayar_pada  timestamptz
);


-- 3. Rincian biaya. Harga integer karena rupiah tidak punya sen.
create table if not exists public.item_biaya (
  id        bigint generated always as identity primary key,
  tiket_id  text not null references public.tiket(id) on delete cascade,
  jenis     text not null default 'Sparepart' check (jenis in ('Sparepart', 'Jasa')),
  nama      text not null,
  harga     integer not null default 0 check (harga >= 0),
  urutan    smallint not null default 0
);


-- 4. Riwayat perubahan status.
--    Cuma KAPAN dan STATUS APA. Tidak ada "siapa", karena di UMKM
--    kasir dan teknisi bisa orang yang sama — kolom itu cuma bikin
--    bingung tanpa menambah informasi yang dipakai.
create table if not exists public.log_tiket (
  id       bigint generated always as identity primary key,
  tiket_id text not null references public.tiket(id) on delete cascade,
  status   smallint not null,
  pada     timestamptz not null default now()
);


-- 5. Profil pengguna. Cermin auth.users + username, karena Supabase
--    Auth tidak punya kolom username.
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text not null unique,
  email       text not null,
  dibuat_pada timestamptz not null default now()
);


-- 6. Indeks pada semua kolom kunci asing dan kolom pencarian.
create index if not exists item_biaya_tiket_id_idx on public.item_biaya (tiket_id);
create index if not exists log_tiket_tiket_id_idx  on public.log_tiket  (tiket_id, pada);
create index if not exists tiket_dibuat_pada_idx   on public.tiket      (dibuat_pada desc);
create index if not exists tiket_status_idx        on public.tiket      (status);
create index if not exists profiles_email_idx      on public.profiles   (lower(email));