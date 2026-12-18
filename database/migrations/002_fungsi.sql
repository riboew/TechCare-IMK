-- =====================================================================
--  002_fungsi.sql — Fungsi database
-- =====================================================================
--  Jalankan setelah 001. Aman diulang (create or replace).
-- =====================================================================


-- ---------------------------------------------------------------------
--  1. Nomor tiket: TC-YYYYMMDD-NNN, urut per hari (Asia/Jakarta)
--
--  Kenapa di database, bukan di JavaScript:
--  kalau dua perangkat menyimpan bersamaan, keduanya membaca daftar
--  yang sama lalu memilih nomor yang sama. INSERT ... ON CONFLICT di
--  bawah mengunci baris tanggal, jadi nomor mustahil kembar.
-- ---------------------------------------------------------------------
create or replace function public.buat_nomor_tiket()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tanggal date    := (now() at time zone 'Asia/Jakarta')::date;
  v_urut    integer;
begin
  insert into public.nomor_urut as n (tanggal, terakhir)
  values (v_tanggal, 1)
  on conflict (tanggal) do update
    set terakhir = n.terakhir + 1
  returning n.terakhir into v_urut;

  return 'TC-' || to_char(v_tanggal, 'YYYYMMDD') || '-' || lpad(v_urut::text, 3, '0');
end;
$$;


-- ---------------------------------------------------------------------
--  1b. Jadikan fungsi itu NILAI BAWAAN kolom id.
--
--  Kenapa bukan trigger:
--  sebelumnya nomor tiket diisi lewat trigger BEFORE INSERT. Kalau
--  trigger itu tidak terpasang, insert gagal dengan "null value in
--  column id" — dan itu memang pernah terjadi. Nilai bawaan (DEFAULT)
--  adalah bagian dari definisi kolom, jadi tidak mungkin ketinggalan.
-- ---------------------------------------------------------------------
alter table public.tiket
  alter column id set default public.buat_nomor_tiket();


-- ---------------------------------------------------------------------
--  2. Ubah status tiket + tulis riwayat, dalam SATU transaksi.
--     Status mustahil berubah tanpa riwayatnya.
-- ---------------------------------------------------------------------
create or replace function public.ubah_status_tiket(
  p_tiket_id     text,
  p_status       smallint,
  p_alasan_batal text        default null,
  p_alasan_kode  text        default null,
  p_metode_bayar text        default null,
  p_dibayar_pada timestamptz default null,
  p_hapus_bayar  boolean     default false
)
returns public.tiket
language plpgsql
security definer
set search_path = public
as $$
declare
  v_baris public.tiket;
begin
  if p_status < 1 or p_status > 6 then
    raise exception 'Status % di luar jangkauan (1-6).', p_status;
  end if;

  update public.tiket set
    status       = p_status,

    alasan_batal = case when p_status = 6 then p_alasan_batal else alasan_batal end,
    alasan_kode  = case when p_status = 6 then p_alasan_kode  else alasan_kode  end,

    metode_bayar = case when p_hapus_bayar          then null
                        when p_metode_bayar is null then metode_bayar
                        else p_metode_bayar end,
    dibayar_pada = case when p_hapus_bayar          then null
                        when p_dibayar_pada is null then dibayar_pada
                        else p_dibayar_pada end
  where id = p_tiket_id
  returning * into v_baris;

  if v_baris.id is null then
    raise exception 'Tiket % tidak ditemukan.', p_tiket_id;
  end if;

  insert into public.log_tiket (tiket_id, status)
  values (p_tiket_id, p_status);

  return v_baris;
end;
$$;


-- ---------------------------------------------------------------------
--  3. Simpan rincian biaya: hapus lalu isi, dalam SATU transaksi.
--     Kalau dilakukan dari client, itu dua permintaan terpisah. Yang
--     kedua gagal = rincian biaya pelanggan hilang permanen.
-- ---------------------------------------------------------------------
create or replace function public.simpan_item_biaya(
  p_tiket_id text,
  p_items    jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.tiket where id = p_tiket_id) then
    raise exception 'Tiket % tidak ditemukan.', p_tiket_id;
  end if;

  delete from public.item_biaya where tiket_id = p_tiket_id;

  insert into public.item_biaya (tiket_id, jenis, nama, harga, urutan)
  select p_tiket_id,
         case when (e ->> 'jenis') = 'Jasa' then 'Jasa' else 'Sparepart' end,
         coalesce(nullif(btrim(e ->> 'nama'), ''), ''),
         greatest(coalesce(nullif(e ->> 'harga', '')::numeric, 0), 0)::integer,
         (row_number() over ())::smallint
  from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) as e
  where coalesce(nullif(btrim(e ->> 'nama'), ''), '') <> ''
     or coalesce(nullif(e ->> 'harga', '')::numeric, 0) > 0;
end;
$$;


-- ---------------------------------------------------------------------
--  4. Buat profil otomatis saat akun baru dibuat.
--     Username diambil dari metadata akun; kalau kosong, dari bagian
--     depan email.
-- ---------------------------------------------------------------------
create or replace function public.buat_profil_pengguna()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dasar    text;
  v_username text;
  v_angka    integer := 1;
begin
  v_dasar := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'username'), ''),
    split_part(new.email, '@', 1)
  );

  v_username := v_dasar;

  /* Kalau username sudah dipakai, tambahkan angka di belakangnya,
     jangan lewati pembuatan profil.
     Dulu di sini ada penanganan unique_violation yang cuma memberi
     peringatan lalu selesai — akibatnya akun itu tidak punya profil,
     dan login pakai username-nya gagal selamanya tanpa pesan jelas.
     Panjang dijaga maksimal 8 karakter karena layar Login membatasi
     8 karakter. */
  while exists (select 1 from public.profiles where username = v_username) loop
    v_angka := v_angka + 1;
    v_username := left(v_dasar, greatest(1, 8 - length(v_angka::text))) || v_angka::text;
  end loop;

  insert into public.profiles (id, username, email)
  values (new.id, v_username, new.email);

  return new;
end;
$$;


-- ---------------------------------------------------------------------
--  5. Penerjemah username -> email, dipakai layar Login.
--     Supabase Auth hanya menerima email; aplikasi ini memakai username.
--     Security definer supaya bisa membaca profiles sebelum login.
--
--     Catatan: ini memungkinkan orang menebak username untuk mengetahui
--     email. Untuk satu toko dengan satu-dua akun, risikonya kecil.
-- ---------------------------------------------------------------------
create or replace function public.email_untuk_username(p_username text)
returns text
language sql
security definer
set search_path = public
stable
as $$
  select p.email
  from public.profiles p
  where lower(p.username) = lower(btrim(p_username))
  limit 1;
$$;