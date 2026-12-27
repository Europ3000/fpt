-- Anonymous usage counts (src/js/usage.js). Run in Supabase: SQL Editor -> New query -> paste -> Run (again after a
-- change here; it can run more than once). Then look at them with:
--   select * from stats_dagen;      -- per day: devices that opened FPT, new ones, installs, who saved a set
--   select * from stats_functies;   -- which parts are used, last 7 and 30 days
--   select * from stats_maanden;    -- per month: how many devices, new ones, languages
-- No user, no device, no address: only "on this day, so many times this name, on this kind of device".

create table if not exists public.fpt_usage (
  day date not null,
  what text not null check (what ~ '^[a-z0-9-]{1,32}$'),
  platform text not null check (platform in ('web', 'app', 'android', 'ios')),   -- app = installed from the website
  n bigint not null default 0,
  primary key (day, what, platform)
);
alter table public.fpt_usage enable row level security;   -- no policy: the app only adds, through the function below
revoke all on public.fpt_usage from public, anon, authenticated;

-- One call of a device: each name adds 1. No login needed, so anyone could send made-up counts; a day holds at most
-- 600 different rows, so that cannot fill the database.
create or replace function public.fpt_count(p_day date, p_platform text, p_what text[]) returns void
language plpgsql security definer set search_path = '' as $$
declare w text;
begin
  if p_day is null or p_day < current_date - 31 or p_day > current_date + 1 then return; end if;
  if p_platform is null or p_platform not in ('web', 'app', 'android', 'ios') then return; end if;
  if p_what is null or cardinality(p_what) > 80 then return; end if;
  for w in select distinct u from unnest(p_what) as u where u ~ '^[a-z0-9-]{1,32}$' order by u loop
    if exists (select 1 from public.fpt_usage where day = p_day and what = w and platform = p_platform)
       or (select count(*) from public.fpt_usage where day = p_day) < 600 then
      insert into public.fpt_usage as t (day, what, platform, n) values (p_day, w, p_platform, 1)
      on conflict (day, what, platform) do update set n = t.n + 1;
    end if;
  end loop;
end $$;
revoke all on function public.fpt_count(date, text, text[]) from public;
grant execute on function public.fpt_count(date, text, text[]) to anon, authenticated;

-- The reports. security_invoker + revoke: only you (in the dashboard) can read them, not the app.
create or replace view public.stats_dagen with (security_invoker = true) as
select day as dag,
  coalesce(sum(n) filter (where what = 'open'), 0) as actief,
  coalesce(sum(n) filter (where what = 'new'), 0) as nieuw,
  coalesce(sum(n) filter (where what = 'install'), 0) as op_beginscherm_gezet,
  coalesce(sum(n) filter (where what = 'set'), 0) as sets_gelogd,
  coalesce(sum(n) filter (where what = 'open' and platform = 'web'), 0) as website,
  coalesce(sum(n) filter (where what = 'open' and platform = 'app'), 0) as geinstalleerde_webapp,
  coalesce(sum(n) filter (where what = 'open' and platform = 'android'), 0) as android_app,
  coalesce(sum(n) filter (where what = 'open' and platform = 'ios'), 0) as iphone_app
from public.fpt_usage group by day order by day desc;

-- "7 dagen" = on how many device-days it was used; "procent" = of the device-days that FPT was opened (30 days).
create or replace view public.stats_functies with (security_invoker = true) as
with f as (
  select what,
    coalesce(sum(n) filter (where day > current_date - 7), 0) as d7,
    sum(n) as d30
  from public.fpt_usage where day > current_date - 30 group by what
), o as (select nullif(sum(d30) filter (where what = 'open'), 0) as opens from f)
select f.what as onderdeel, f.d7 as "7 dagen", f.d30 as "30 dagen", round(100 * f.d30 / o.opens) as procent
from f, o
where f.what not in ('open', 'week', 'month', 'new', 'install') and f.what not like 'age-%' and f.what not like 'lang-%'
order by f.d30 desc, f.what;

create or replace view public.stats_maanden with (security_invoker = true) as
select to_char(day, 'YYYY-MM') as maand,
  coalesce(sum(n) filter (where what = 'month'), 0) as toestellen,
  coalesce(sum(n) filter (where what = 'new'), 0) as nieuw,
  coalesce(sum(n) filter (where what = 'lang-nl'), 0) as nederlands,
  coalesce(sum(n) filter (where what = 'lang-en'), 0) as engels,
  coalesce(sum(n) filter (where what = 'lang-fr'), 0) as frans,
  coalesce(sum(n) filter (where what like 'lang-%' and what not in ('lang-nl', 'lang-en', 'lang-fr')), 0) as andere_taal
from public.fpt_usage group by 1 order by 1 desc;

-- Do people stay? Per week: devices that week, by how long they have had FPT.
create or replace view public.stats_weken with (security_invoker = true) as
select date_trunc('week', day)::date as week,
  coalesce(sum(n) filter (where what = 'week'), 0) as toestellen,
  coalesce(sum(n) filter (where what = 'age-new'), 0) as eerste_week,
  coalesce(sum(n) filter (where what = 'age-weeks'), 0) as week_2_tot_4,
  coalesce(sum(n) filter (where what = 'age-month'), 0) as langer_dan_4_weken
from public.fpt_usage group by 1 order by 1 desc;

revoke all on public.stats_dagen, public.stats_functies, public.stats_maanden, public.stats_weken from public, anon, authenticated;
