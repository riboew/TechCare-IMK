-- Prasyarat: migrasi 001–004 sudah terpasang.
-- Mengganti dua fungsi dengan signature yang sama; tidak membuat tabel,
-- tidak menambah role, tidak menulis ulang data.

begin;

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
  v_baris public.tiket%rowtype;
begin
  -- Kunci yang sama dipakai simpan_item_biaya.
  select *
    into v_baris
    from public.tiket
   where id = p_tiket_id
   for update;

  if not found then
    raise exception 'Tiket % tidak ditemukan.', p_tiket_id;
  end if;

  if p_status is null then
    raise exception 'Status tujuan wajib diisi.';
  end if;

  if not exists (
    select 1
      from (values
        (1::smallint, 2::smallint),  -- AJUKAN
        (1::smallint, 6::smallint),  -- BATALKAN
        (2::smallint, 1::smallint),  -- KEMBALI
        (2::smallint, 3::smallint),  -- MULAI
        (2::smallint, 6::smallint),  -- BATALKAN
        (3::smallint, 4::smallint),  -- TERBITKAN
        (3::smallint, 6::smallint),  -- BATALKAN
        (4::smallint, 5::smallint)   -- SERAHKAN
      ) as transisi(dari, ke)
     where transisi.dari = v_baris.status
       and transisi.ke = p_status
  ) then
    raise exception 'Perpindahan status tiket % dari % ke % tidak diizinkan.',
      p_tiket_id, v_baris.status, p_status;
  end if;

  if p_status = 2 and not exists (
    select 1
      from public.item_biaya
     where tiket_id = p_tiket_id
       and harga > 0
  ) then
    raise exception 'Tiket % belum memiliki rincian biaya berharga untuk diajukan.',
      p_tiket_id;
  end if;

  if p_status = 4 and coalesce((
    select sum(harga)
      from public.item_biaya
     where tiket_id = p_tiket_id
  ), 0) <= 0 then
    raise exception 'Tiket % belum memiliki total biaya untuk diterbitkan.',
      p_tiket_id;
  end if;

  -- Alasan hanya disimpan untuk status batal. Data bayar hanya untuk
  -- status diserahkan. Timestamp browser dan p_hapus_bayar tetap ada
  -- di signature untuk kompatibilitas, tetapi tidak dipercaya.
  update public.tiket
     set status       = p_status,
         alasan_batal = case when p_status = 6
                             then nullif(btrim(p_alasan_batal), '')
                             else null end,
         alasan_kode  = case when p_status = 6
                             then nullif(btrim(p_alasan_kode), '')
                             else null end,
         metode_bayar = case when p_status = 5
                             then coalesce(nullif(btrim(p_metode_bayar), ''), 'Tunai')
                             else null end,
         dibayar_pada = case when p_status = 5 then now()
                             else null end
   where id = v_baris.id
   returning * into v_baris;

  insert into public.log_tiket (tiket_id, status)
  values (p_tiket_id, p_status);

  return v_baris;
end;
$$;

create or replace function public.simpan_item_biaya(
  p_tiket_id text,
  p_items    jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status smallint;
  v_items  jsonb := coalesce(p_items, '[]'::jsonb);
  v_item   jsonb;
  v_nama   text;
  v_harga  numeric;
  v_baris  integer := 0;
begin
  -- Kunci baris tiket yang sama dengan ubah_status_tiket.
  select status
    into v_status
    from public.tiket
   where id = p_tiket_id
   for update;

  if not found then
    raise exception 'Tiket % tidak ditemukan.', p_tiket_id;
  end if;

  if v_status >= 3 then
    raise exception 'Rincian biaya tiket % terkunci pada status %.',
      p_tiket_id, v_status;
  end if;

  if jsonb_typeof(v_items) <> 'array' then
    raise exception 'Rincian biaya harus berupa array JSON.';
  end if;

  if jsonb_array_length(v_items) > 10 then
    raise exception 'Rincian biaya paling banyak 10 baris.';
  end if;

  -- Semua validasi terjadi sebelum delete. Klien normal sudah mengirim
  -- bentuk ini lewat serializeItems(), jadi baris kosong tidak ikut.
  for v_item in
    select e.value from jsonb_array_elements(v_items) as e(value)
  loop
    v_baris := v_baris + 1;

    if jsonb_typeof(v_item) <> 'object' then
      raise exception 'Baris rincian biaya % bukan objek.', v_baris;
    end if;

    if coalesce(v_item ->> 'jenis', '') not in ('Jasa', 'Sparepart') then
      raise exception 'Jenis biaya baris % harus Jasa atau Sparepart.', v_baris;
    end if;

    if jsonb_typeof(v_item -> 'nama') is distinct from 'string' then
      raise exception 'Nama biaya baris % harus berupa teks.', v_baris;
    end if;

    v_nama := btrim(v_item ->> 'nama');
    if char_length(v_nama) < 1 or char_length(v_nama) > 30 then
      raise exception 'Nama biaya baris % harus 1–30 karakter.', v_baris;
    end if;

    if jsonb_typeof(v_item -> 'harga') is distinct from 'number' then
      raise exception 'Harga baris % harus berupa angka.', v_baris;
    end if;

    v_harga := (v_item ->> 'harga')::numeric;
    if v_harga < 0 or v_harga > 999999999 or v_harga <> trunc(v_harga) then
      raise exception 'Harga baris % harus bilangan bulat 0–999999999.', v_baris;
    end if;
  end loop;

  -- Daftar kosong tetap sah sebagai draf.
  delete from public.item_biaya where tiket_id = p_tiket_id;

  insert into public.item_biaya (tiket_id, jenis, nama, harga, urutan)
  select p_tiket_id,
         e.value ->> 'jenis',
         btrim(e.value ->> 'nama'),
         (e.value ->> 'harga')::integer,
         e.pos::smallint
    from jsonb_array_elements(v_items) with ordinality as e(value, pos);
end;
$$;

revoke all on function public.ubah_status_tiket(
  text, smallint, text, text, text, timestamptz, boolean
) from public, anon;
grant execute on function public.ubah_status_tiket(
  text, smallint, text, text, text, timestamptz, boolean
) to authenticated;

revoke all on function public.simpan_item_biaya(text, jsonb) from public, anon;
grant execute on function public.simpan_item_biaya(text, jsonb) to authenticated;

commit;
