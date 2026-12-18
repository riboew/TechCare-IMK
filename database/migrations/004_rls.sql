-- =====================================================================
--  004_rls.sql — Row Level Security dan hak akses
-- =====================================================================
--  Jalankan setelah 003. Aman diulang (drop lalu create).
--
--  MODEL AKSES: satu toko, bukan multi-penyewa.
--  Semua pengguna yang SUDAH LOGIN boleh membaca dan mengubah semua
--  tiket. Tidak ada yang boleh MENGHAPUS lewat aplikasi — arsip dijaga.
-- =====================================================================


-- ---------------------------------------------------------------------
--  1. Nyalakan RLS di semua tabel.
--     Selama RLS menyala, anon key yang tersebar di browser tidak
--     berbahaya: isi tabel tetap tidak terbaca tanpa login.
-- ---------------------------------------------------------------------
alter table public.tiket      enable row level security;
alter table public.item_biaya enable row level security;
alter table public.log_tiket  enable row level security;
alter table public.profiles   enable row level security;
alter table public.nomor_urut enable row level security;

-- nomor_urut sengaja TIDAK diberi policy sama sekali.
-- Tanpa policy, RLS menolak semua akses dari anon/authenticated.
-- Hanya fungsi security definer yang bisa menyentuhnya.


-- ---------------------------------------------------------------------
--  2. Policy
-- ---------------------------------------------------------------------

-- tiket: baca & ubah oleh semua yang login. TIDAK ADA policy delete.
drop policy if exists "tiket baca" on public.tiket;
drop policy if exists "tiket buat" on public.tiket;
drop policy if exists "tiket ubah" on public.tiket;

create policy "tiket baca" on public.tiket
  for select to authenticated using (true);

create policy "tiket buat" on public.tiket
  for insert to authenticated with check (status = 1);

create policy "tiket ubah" on public.tiket
  for update to authenticated using (true) with check (true);


-- item_biaya: hanya dibaca langsung; menulis lewat simpan_item_biaya().
drop policy if exists "item baca" on public.item_biaya;
create policy "item baca" on public.item_biaya
  for select to authenticated using (true);


-- log_tiket: hanya dibaca; menulis lewat trigger dan fungsi.
drop policy if exists "log baca" on public.log_tiket;
create policy "log baca" on public.log_tiket
  for select to authenticated using (true);


-- profiles: tiap pengguna hanya melihat dan mengubah profilnya sendiri.
drop policy if exists "profil baca sendiri" on public.profiles;
drop policy if exists "profil ubah sendiri" on public.profiles;

create policy "profil baca sendiri" on public.profiles
  for select to authenticated using (auth.uid() = id);

create policy "profil ubah sendiri" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);


-- ---------------------------------------------------------------------
--  3. Hak akses
--     RLS mengatur BARIS mana yang boleh disentuh.
--     GRANT mengatur OPERASI apa yang boleh dipanggil.
--     Dua-duanya harus benar.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select, insert on public.tiket      to authenticated;

-- UPDATE diberikan PER KOLOM, bukan untuk seluruh tabel.
-- Kalau diberikan untuk tabel, `id` dan `status` ikut bisa diubah
-- langsung dari client: id bisa digeser (merusak relasi), dan status
-- bisa dilompati tanpa lewat aturan alur di workflow.js.
-- Perubahan status hanya lewat fungsi ubah_status_tiket() di bawah.
revoke update on public.tiket from authenticated;
grant update (pelanggan, wa, kategori, merk, model, seri,
              keperluan, masalah, catatan)
  on public.tiket to authenticated;

grant select                 on public.item_biaya to authenticated;
grant select                 on public.log_tiket  to authenticated;
grant select, update         on public.profiles   to authenticated;

grant execute on function public.ubah_status_tiket(text, smallint, text, text, text, timestamptz, boolean) to authenticated;
grant execute on function public.simpan_item_biaya(text, jsonb) to authenticated;
grant execute on function public.email_untuk_username(text)     to anon, authenticated;