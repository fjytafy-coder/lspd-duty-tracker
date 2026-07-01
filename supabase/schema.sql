-- ============================================================================
-- LSPD Duty Tracker - Supabase schema
-- Run this once in Supabase Studio -> SQL Editor (whole file, top to bottom)
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.ranks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  level int not null unique,
  color text not null default '#3b82f6',
  created_at timestamptz not null default now()
);

create table if not exists public.officers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  discord_username text not null,
  discord_id text unique,
  discord_avatar text,
  display_name text,
  rank_id uuid references public.ranks (id) on delete set null,
  is_admin boolean not null default false,
  account_linked boolean not null default false,
  on_duty boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.duty_logs (
  id uuid primary key default gen_random_uuid(),
  officer_id uuid not null references public.officers (id) on delete cascade,
  clock_in timestamptz not null default now(),
  clock_out timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists duty_logs_officer_id_idx on public.duty_logs (officer_id);
create index if not exists officers_rank_id_idx on public.officers (rank_id);

-- ---------------------------------------------------------------------------
-- Helper: is the current session an admin officer?
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.officers
    where user_id = auth.uid() and is_admin = true
  );
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.ranks enable row level security;
alter table public.officers enable row level security;
alter table public.duty_logs enable row level security;

drop policy if exists ranks_select on public.ranks;
create policy ranks_select on public.ranks
  for select using (auth.role() = 'authenticated');

drop policy if exists ranks_admin_write on public.ranks;
create policy ranks_admin_write on public.ranks
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists officers_select on public.officers;
create policy officers_select on public.officers
  for select using (auth.role() = 'authenticated');

drop policy if exists officers_admin_write on public.officers;
create policy officers_admin_write on public.officers
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists duty_logs_select on public.duty_logs;
create policy duty_logs_select on public.duty_logs
  for select using (
    public.is_admin()
    or officer_id in (select id from public.officers where user_id = auth.uid())
  );

drop policy if exists duty_logs_admin_write on public.duty_logs;
create policy duty_logs_admin_write on public.duty_logs
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Clock in / clock out RPCs (run with definer's rights, so regular officers
-- never need direct UPDATE/INSERT grants on officers / duty_logs)
-- ---------------------------------------------------------------------------
create or replace function public.clock_in_officer()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_officer_id uuid;
begin
  select id into v_officer_id from public.officers where user_id = auth.uid();
  if v_officer_id is null then
    raise exception 'Officer profile not found';
  end if;
  if exists (select 1 from public.officers where id = v_officer_id and on_duty = true) then
    raise exception 'Already on duty';
  end if;

  insert into public.duty_logs (officer_id, clock_in) values (v_officer_id, now());
  update public.officers set on_duty = true where id = v_officer_id;
end;
$$;

create or replace function public.clock_out_officer()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_officer_id uuid;
  v_log_id uuid;
begin
  select id into v_officer_id from public.officers where user_id = auth.uid();
  if v_officer_id is null then
    raise exception 'Officer profile not found';
  end if;

  select id into v_log_id from public.duty_logs
    where officer_id = v_officer_id and clock_out is null
    order by clock_in desc limit 1;

  if v_log_id is null then
    raise exception 'Not currently on duty';
  end if;

  update public.duty_logs set clock_out = now() where id = v_log_id;
  update public.officers set on_duty = false where id = v_officer_id;
end;
$$;

grant execute on function public.clock_in_officer() to authenticated;
grant execute on function public.clock_out_officer() to authenticated;

-- ---------------------------------------------------------------------------
-- Auto-link / auto-create an officer profile the moment someone signs in
-- with Discord for the first time.
--
-- If an admin already added a placeholder row via the roster ("add officer
-- by Discord username"), this links that row to the real account and keeps
-- whatever rank the admin assigned. Otherwise it creates a fresh row at the
-- lowest rank so the person shows up and an admin can promote them.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_officer()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
  v_avatar text;
  v_discord_id text;
  v_existing_id uuid;
  v_lowest_rank_id uuid;
begin
  v_username := coalesce(
    new.raw_user_meta_data ->> 'user_name',
    new.raw_user_meta_data ->> 'full_name',
    split_part(new.email, '@', 1)
  );
  v_avatar := new.raw_user_meta_data ->> 'avatar_url';
  v_discord_id := new.raw_user_meta_data ->> 'provider_id';

  select id into v_existing_id from public.officers
    where account_linked = false and lower(discord_username) = lower(v_username)
    limit 1;

  if v_existing_id is not null then
    update public.officers
      set user_id = new.id,
          discord_id = v_discord_id,
          discord_avatar = v_avatar,
          account_linked = true
      where id = v_existing_id;
  else
    select id into v_lowest_rank_id from public.ranks order by level asc limit 1;

    insert into public.officers
      (user_id, discord_username, discord_id, discord_avatar, rank_id, account_linked)
    values
      (new.id, v_username, v_discord_id, v_avatar, v_lowest_rank_id, true);
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_officer();

-- ---------------------------------------------------------------------------
-- Seed default LSPD ranks (edit freely from the admin dashboard later)
-- ---------------------------------------------------------------------------
insert into public.ranks (name, level, color) values
  ('Chief of Police', 100, '#eab308'),
  ('Assistant Chief', 90, '#eab308'),
  ('Commander', 80, '#f59e0b'),
  ('Captain', 70, '#f59e0b'),
  ('Lieutenant', 60, '#3b82f6'),
  ('Sergeant', 50, '#3b82f6'),
  ('Corporal', 40, '#0ea5e9'),
  ('Officer III', 30, '#64748b'),
  ('Officer II', 20, '#64748b'),
  ('Cadet', 10, '#64748b')
on conflict (level) do nothing;

-- ---------------------------------------------------------------------------
-- Bootstrap the first admin
-- ---------------------------------------------------------------------------
-- 1. Log into the app once with the Discord account that should be Chief/Admin.
-- 2. Then run (replace the username):
--
--   update public.officers set is_admin = true, rank_id = (select id from public.ranks where level = 100)
--   where lower(discord_username) = lower('your-discord-username');
--
-- After that, manage everyone else from the Admin Dashboard in the app.
