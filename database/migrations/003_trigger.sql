-- =====================================================================
--  003_trigger.sql — Trigger otomatis
-- =====================================================================
--  Jalankan setelah 002. Aman diulang.
--
--  Nomor tiket TIDAK lagi dibuat trigger. Itu nilai bawaan kolom id,
--  dipasang di 002. Trigger yang dulu mengisinya sudah tidak perlu —
--  dan justru dia yang bikin "null value in column id" waktu tidak
--  terpasang.
--
--  Yang tersisa di sini cuma dua hal: riwayat status saat tiket dibuat,
--  dan profil pengguna. Tidak ada pencatatan "siapa".
-- =====================================================================


-- ---------------------------------------------------------------------
--  0a. Bersihkan trigger asing di auth.users.
--
--  Project ini pernah dipakai aplikasi lain. Trigger lama
--  (handle_new_user) menulis ke tabel yang sudah tidak ada, sehingga
--  SETIAP pembuatan akun gagal dengan "relation does not exist".
--
--  Dibungkus penanganan galat supaya langkah ini tidak pernah
--  menggagalkan sisa file.
-- ---------------------------------------------------------------------
do $$
declare
  r record;
begin
  for r in
    select t.tgname
    from pg_trigger t
    where t.tgrelid = 'auth.users'::regclass
      and not t.tgisinternal
      and t.tgname <> 'pengguna_baru_buat_profil'
  loop
    begin
      execute format('drop trigger if exists %I on auth.users', r.tgname);
      raise notice 'Trigger asing dihapus: %', r.tgname;
    exception when others then
      raise notice 'Gagal menghapus trigger %: %', r.tgname, sqlerrm;
    end;
  end loop;
end $$;

do $$
begin
  drop function if exists public.handle_new_user();
exception when others then
  raise notice 'handle_new_user() tidak bisa dihapus (masih dipakai): %', sqlerrm;
end $$;


-- ---------------------------------------------------------------------
--  0b. Buang trigger pengisi nomor tiket dari rancangan lama.
--     Sekarang nomornya dari DEFAULT kolom, bukan dari trigger.
-- ---------------------------------------------------------------------
drop trigger if exists tiket_sebelum_insert on public.tiket;
drop function if exists public.siapkan_tiket_baru();


-- ---------------------------------------------------------------------
--  1. Setelah tiket dibuat: catat status awalnya di riwayat.
-- ---------------------------------------------------------------------
create or replace function public.catat_tiket_baru()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.log_tiket (tiket_id, status)
  values (new.id, new.status);
  return new;
end;
$$;

drop trigger if exists tiket_setelah_insert on public.tiket;
create trigger tiket_setelah_insert
  after insert on public.tiket
  for each row execute function public.catat_tiket_baru();


-- ---------------------------------------------------------------------
--  2. Setelah akun baru dibuat: buat profilnya.
--     Profil inilah penerjemah username -> email waktu login.
-- ---------------------------------------------------------------------
drop trigger if exists pengguna_baru_buat_profil on auth.users;
create trigger pengguna_baru_buat_profil
  after insert on auth.users
  for each row execute function public.buat_profil_pengguna();


-- ---------------------------------------------------------------------
--  3. Isi profil untuk akun yang SUDAH ada.
-- ---------------------------------------------------------------------
insert into public.profiles (id, username, email)
select u.id,
       coalesce(
         nullif(btrim(u.raw_user_meta_data ->> 'username'), ''),
         split_part(u.email, '@', 1)
       ),
       u.email
from auth.users u
on conflict do nothing;


-- ---------------------------------------------------------------------
--  4. Bukti. Trigger yang harusnya ada HANYA dua baris ini.
-- ---------------------------------------------------------------------
select
  c.relname as "tabel",
  t.tgname  as "trigger",
  p.proname as "fungsi"
from pg_trigger t
join pg_class c  on c.oid = t.tgrelid
join pg_proc  p  on p.oid = t.tgfoid
where not t.tgisinternal
  and c.relname in ('tiket', 'users')
  and c.relnamespace in ('public'::regnamespace, 'auth'::regnamespace)
order by 1, 2;