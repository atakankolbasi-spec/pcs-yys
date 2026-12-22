-- Müşteri linki ve kantar (yük hesabı): veritabanı kurulumu.
--
-- 1) MÜŞTERİ LİNKİ: Her müşteri için ayrı, tahmin edilemez bir link. Linki açan kişi giriş yapmadan
--    YALNIZCA kendi müşterisinin araçlarını görür: plaka, tarih, durum, tesis giriş, işlem bitti, tesis çıkış
--    ve kalma süresi. Beyanname, nakliyeci, ruhsat, ücret, not ve başka müşterilerin araçları görünmez.
--    Linki yalnızca düzenleyiciler üretir ve yeniler (müşteri bloğundaki bağlantı düğmesi ya da müşteri
--    penceresinden). Link yenilenince eskisi hemen çalışmaz olur. Sayfa: musteri.html?k=ANAHTAR
-- 2) KANTAR: visits tablosuna "kantar_kg" (kantarda tartılan toplam ağırlık, kg) eklenir. Sitede araç
--    kaydındaki ruhsat kilosu (boş ağırlık) bu değerden düşülerek aracın içindeki yük hesaplanır:
--    yük = kantar − ruhsat.
--
-- Supabase > SQL Editor'de bir kez çalıştırın. Tekrar çalıştırmak zararsızdır.

-- ---------------------------------------------------------------------------------------------
-- Kantar
-- ---------------------------------------------------------------------------------------------
alter table public.visits add column if not exists kantar_kg integer;
-- Tablo yetkileri zaten tablo düzeyindeyse bu satır bir şey değiştirmez; sütun düzeyindeyse yeni sütunu da kapsar.
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'grant select (kantar_kg), insert (kantar_kg), update (kantar_kg) on public.visits to authenticated';
  end if;
end $$;

-- ---------------------------------------------------------------------------------------------
-- Müşteri linki
-- ---------------------------------------------------------------------------------------------
-- Müşteri adı küçük harfe ve tek boşluğa çevrilerek eşleştirilir ("ETL LOJ" ile "etl  loj" aynı müşteridir).
create or replace function private.cust_key(t text) returns text
language sql immutable set search_path = '' as $$
  select lower(regexp_replace(btrim(coalesce(t, '')), '\s+', ' ', 'g'))
$$;

create table if not exists private.customer_links (
  customer_key text primary key,
  customer text not null,
  token text not null unique,
  created_at timestamptz not null default now()
);
revoke all on private.customer_links from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then execute 'revoke all on private.customer_links from anon'; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then execute 'revoke all on private.customer_links from authenticated'; end if;
end $$;

-- Linkin anahtarını göster (yoksa oluştur): yalnızca düzenleyici
create or replace function public.get_customer_link(p_customer text) returns text
language plpgsql security definer set search_path = '' as $$
declare k text := private.cust_key(p_customer); t text;
begin
  if not coalesce((select private.is_editor()), false) then
    raise exception 'Bu işlem için düzenleyici yetkisi gerekli' using errcode = '42501';
  end if;
  if k = '' then raise exception 'Müşteri adı boş olamaz' using errcode = '22023'; end if;
  select c.token into t from private.customer_links c where c.customer_key = k;
  if t is null then
    insert into private.customer_links (customer_key, customer, token)
    values (k, btrim(p_customer), replace(gen_random_uuid()::text, '-', ''))
    on conflict (customer_key) do nothing;
    select c.token into t from private.customer_links c where c.customer_key = k;
  end if;
  return t;
end $$;

-- Yeni anahtar üret: eski link hemen çalışmaz olur
create or replace function public.rotate_customer_link(p_customer text) returns text
language plpgsql security definer set search_path = '' as $$
declare k text := private.cust_key(p_customer); t text := replace(gen_random_uuid()::text, '-', '');
begin
  if not coalesce((select private.is_editor()), false) then
    raise exception 'Bu işlem için düzenleyici yetkisi gerekli' using errcode = '42501';
  end if;
  if k = '' then raise exception 'Müşteri adı boş olamaz' using errcode = '22023'; end if;
  insert into private.customer_links (customer_key, customer, token) values (k, btrim(p_customer), t)
  on conflict (customer_key) do update set token = excluded.token, customer = excluded.customer, created_at = now();
  return t;
end $$;

-- Müşteri sayfasının listesi: seçilen tarih aralığındaki (varsayılan son 7 gün ve bugün) ve şu an tesiste olan araçlar.
-- Yalnızca o müşterinin araçları, yalnızca plaka / tarih / durum / saatler döner. En fazla 62 günlük aralık.
create or replace function public.customer_board(p_token text, p_from date default null, p_to date default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Istanbul')::date;
  l private.customer_links%rowtype;
  f date; t date;
begin
  select * into l from private.customer_links c where p_token is not null and c.token = p_token;
  if not found then
    raise exception 'Müşteri linki geçersiz ya da yenilenmiş' using errcode = '42501';
  end if;
  t := coalesce(p_to, today);
  f := coalesce(p_from, t - 7);
  if t < f then raise exception 'Bitiş tarihi başlangıçtan önce olamaz' using errcode = '22023'; end if;
  if t - f > 62 then raise exception 'En fazla 62 günlük aralık seçilebilir' using errcode = '22023'; end if;
  if f < today - 400 or t > today + 7 then raise exception 'Seçilen tarih aralığı desteklenmiyor' using errcode = '22023'; end if;
  return jsonb_build_object(
    'customer', l.customer, 'today', today, 'from', f, 'to', t, 'now', now(),
    'visits', coalesce((
      select jsonb_agg(jsonb_build_object(
               'plate', v.plate, 'visit_date', v.visit_date, 'visit_time', v.visit_time,
               'onsite', v.onsite, 't1', v.t1, 'done', v.done,
               'onsite_at', v.onsite_at, 'done_at', v.done_at, 'exit_at', v.exit_at)
             order by v.visit_date desc, v.visit_time desc nulls last, v.plate)
      from public.visits v
      where private.cust_key(v.customer) = l.customer_key
        and (v.visit_date between f and t
             -- şu an tesiste olan (giriş yapmış, çıkmamış) son iki haftanın araçları da görünsün
             or (v.visit_date >= today - 14 and v.visit_date < f and v.onsite_at is not null and v.exit_at is null))
    ), '[]'::jsonb));
end $$;

revoke all on function public.get_customer_link(text), public.rotate_customer_link(text) from public;
revoke all on function public.customer_board(text, date, date) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.get_customer_link(text), public.rotate_customer_link(text) from anon';
    execute 'grant execute on function public.customer_board(text, date, date) to anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function public.get_customer_link(text), public.rotate_customer_link(text) to authenticated';
    execute 'grant execute on function public.customer_board(text, date, date) to authenticated';
  end if;
end $$;
