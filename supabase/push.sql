-- The rest notification on an iPhone (web push, Edge Function "push"). Run in Supabase after deploying that function:
-- SQL Editor -> New query -> paste -> Run (again after a change here; it can run more than once).
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- One row per device, only while a rest is running: the push address (made by Apple), the two keys to encrypt for it, and the end of the rest
-- in ms. No user, no training. Only the Edge Function reaches it: row level security is on and there is no policy.
create table if not exists public.fpt_push (
  id text primary key,            -- SHA-256 of the address
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  ends bigint not null,
  picked bigint not null default 0  -- the end the function was already called for
);
create index if not exists fpt_push_ends on public.fpt_push (ends);
-- The signed token for Apple's push service (at most one new one per hour).
create table if not exists public.fpt_push_jwt (id text primary key, jwt text not null, exp bigint not null);
alter table public.fpt_push enable row level security;
alter table public.fpt_push_jwt enable row level security;
revoke all on public.fpt_push, public.fpt_push_jwt from public, anon, authenticated;
grant select, insert, update, delete on public.fpt_push, public.fpt_push_jwt to service_role;

-- Against abuse (there is no login): at most 5000 rests at the same time.
create or replace function public.fpt_push_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.fpt_push where id = new.id) and (select count(*) from public.fpt_push) >= 5000 then
    raise exception 'fpt_push: full';
  end if;
  return new;
end $$;
drop trigger if exists fpt_push_limit on public.fpt_push;
create trigger fpt_push_limit before insert on public.fpt_push for each row execute function public.fpt_push_limit();

-- Every 10 s: call the function only when a rest ends within 15 s (or should have ended and is still here).
create or replace function public.fpt_push_tick() returns void
language plpgsql security definer set search_path = '' as $$
declare t bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
  delete from public.fpt_push where ends < t - 60000;
  update public.fpt_push set picked = ends where ends <= t + 15000 and (picked <> ends or ends < t - 3000);
  if found then
    perform net.http_post(
      url := 'https://vcbyebuhmefyydevjsur.supabase.co/functions/v1/push',
      body := '{"action":"due"}'::jsonb,
      headers := '{"Content-Type":"application/json","apikey":"sb_publishable_cupM_aiMLcFREDDAlqQhCw_GUk45Cko"}'::jsonb,
      timeout_milliseconds := 10000);
  end if;
end $$;
revoke all on function public.fpt_push_limit(), public.fpt_push_tick() from public, anon, authenticated;

-- The same name again replaces the job.
select cron.schedule('fpt-rest', '10 seconds', 'select public.fpt_push_tick()');
-- pg_cron notes every run and never tidies up: 8640 lines a day.
select cron.schedule('fpt-rest-clean', '7 * * * *', $$
  delete from cron.job_run_details where jobid in (select jobid from cron.job where jobname like 'fpt-rest%') and coalesce(end_time, start_time) < now() - interval '1 hour';
  delete from public.fpt_push_jwt where exp < extract(epoch from now()) * 1000;
$$);
