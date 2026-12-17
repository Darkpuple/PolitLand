-- WORLD RP MAP: secure role model and shared territory storage
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text,
  role text not null default 'player' check (role in ('admin','moderator','player')),
  created_at timestamptz not null default now()
);

create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_map_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_app_role() in ('admin','moderator'), false)
$$;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)), 'player')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_world_rp on auth.users;
create trigger on_auth_user_created_world_rp
after insert on auth.users
for each row execute procedure public.create_profile_for_new_user();

create table if not exists public.country_edits (
  country_key text primary key,
  owner text not null,
  color text not null,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.custom_areas (
  id uuid primary key default gen_random_uuid(),
  owner text not null,
  color text not null,
  geojson jsonb not null,
  created_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.country_edits enable row level security;
alter table public.custom_areas enable row level security;

drop policy if exists "Profiles visible to owner and admins" on public.profiles;
create policy "Profiles visible to owner and admins"
on public.profiles for select to authenticated
using (id = auth.uid() or public.current_app_role() = 'admin');

drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles"
on public.profiles for update to authenticated
using (public.current_app_role() = 'admin')
with check (public.current_app_role() = 'admin');

drop policy if exists "Country edits readable by everyone" on public.country_edits;
create policy "Country edits readable by everyone"
on public.country_edits for select to anon, authenticated
using (true);

drop policy if exists "Editors add country edits" on public.country_edits;
create policy "Editors add country edits"
on public.country_edits for insert to authenticated
with check (public.is_map_editor() and updated_by = auth.uid());

drop policy if exists "Editors update country edits" on public.country_edits;
create policy "Editors update country edits"
on public.country_edits for update to authenticated
using (public.is_map_editor())
with check (public.is_map_editor() and updated_by = auth.uid());

drop policy if exists "Editors delete country edits" on public.country_edits;
create policy "Editors delete country edits"
on public.country_edits for delete to authenticated
using (public.is_map_editor());

drop policy if exists "Custom areas readable by everyone" on public.custom_areas;
create policy "Custom areas readable by everyone"
on public.custom_areas for select to anon, authenticated
using (true);

drop policy if exists "Editors add custom areas" on public.custom_areas;
create policy "Editors add custom areas"
on public.custom_areas for insert to authenticated
with check (public.is_map_editor() and created_by = auth.uid());

drop policy if exists "Editors update custom areas" on public.custom_areas;
create policy "Editors update custom areas"
on public.custom_areas for update to authenticated
using (public.is_map_editor());

drop policy if exists "Editors delete custom areas" on public.custom_areas;
create policy "Editors delete custom areas"
on public.custom_areas for delete to authenticated
using (public.is_map_editor());

grant usage on schema public to anon, authenticated;
grant select on public.country_edits, public.custom_areas to anon, authenticated;
grant insert, update, delete on public.country_edits, public.custom_areas to authenticated;
grant select, update on public.profiles to authenticated;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.is_map_editor() to authenticated;


-- PolitLand Map: heads of state directory
-- PolitLand Map: Discord-linked heads of state directory
create table if not exists public.state_leaders (
  country_key text primary key,
  country_name text not null,
  leader_name text not null,
  discord_username text not null,
  discord_id text,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now(),
  constraint state_leaders_discord_id_format
    check (discord_id is null or discord_id ~ '^[0-9]{17,20}$')
);

alter table public.state_leaders enable row level security;

drop policy if exists "State leaders readable by everyone" on public.state_leaders;
create policy "State leaders readable by everyone"
on public.state_leaders for select to anon, authenticated
using (true);

drop policy if exists "Editors add state leaders" on public.state_leaders;
create policy "Editors add state leaders"
on public.state_leaders for insert to authenticated
with check (public.is_map_editor() and updated_by = auth.uid());

drop policy if exists "Editors update state leaders" on public.state_leaders;
create policy "Editors update state leaders"
on public.state_leaders for update to authenticated
using (public.is_map_editor())
with check (public.is_map_editor() and updated_by = auth.uid());

drop policy if exists "Editors delete state leaders" on public.state_leaders;
create policy "Editors delete state leaders"
on public.state_leaders for delete to authenticated
using (public.is_map_editor());

grant select on public.state_leaders to anon, authenticated;
grant insert, update, delete on public.state_leaders to authenticated;


-- Admin dashboard and audit log (same setup as supabase/admin-panel.sql)
-- PolitLand Map: admin dashboard, user directory and audit trail
alter table public.profiles add column if not exists email text;

update public.profiles p
set email = u.email
from auth.users u
where u.id = p.id and (p.email is distinct from u.email);

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.email,
    'player'
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

create table if not exists public.admin_audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.admin_audit_logs enable row level security;

drop policy if exists "Admins read audit log" on public.admin_audit_logs;
create policy "Admins read audit log"
on public.admin_audit_logs for select to authenticated
using (public.current_app_role() = 'admin');

grant select on public.admin_audit_logs to authenticated;
grant usage, select on sequence public.admin_audit_logs_id_seq to authenticated;

create or replace function public.write_admin_audit_log()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  before_row jsonb;
  after_row jsonb;
  target text;
  verb text;
  summary text;
begin
  if tg_op = 'INSERT' then
    before_row := '{}'::jsonb;
    after_row := to_jsonb(new);
    verb := 'INSERT';
  elsif tg_op = 'UPDATE' then
    before_row := to_jsonb(old);
    after_row := to_jsonb(new);
    verb := 'UPDATE';
  else
    before_row := to_jsonb(old);
    after_row := '{}'::jsonb;
    verb := 'DELETE';
  end if;

  if tg_table_name = 'profiles' then
    target := coalesce(after_row->>'id', before_row->>'id');
    if tg_op = 'UPDATE' and before_row->>'role' is not distinct from after_row->>'role'
       and before_row->>'username' is not distinct from after_row->>'username' then
      return new;
    end if;
    summary := 'Изменение профиля: ' || coalesce(after_row->>'username', before_row->>'username', target);
  elsif tg_table_name = 'country_edits' then
    target := coalesce(after_row->>'country_key', before_row->>'country_key');
    summary := 'Изменение территории: ' || target;
  else
    target := coalesce(after_row->>'id', before_row->>'id');
    summary := 'Изменение пользовательской области: ' || target;
  end if;

  insert into public.admin_audit_logs(actor_id, action, target_id, details)
  values (
    auth.uid(),
    lower(tg_table_name) || '_' || lower(verb),
    target,
    jsonb_build_object('summary', summary, 'before', before_row, 'after', after_row)
  );

  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$$;

drop trigger if exists audit_profiles_changes on public.profiles;
create trigger audit_profiles_changes
after update on public.profiles
for each row execute function public.write_admin_audit_log();

drop trigger if exists audit_country_edits_changes on public.country_edits;
create trigger audit_country_edits_changes
after insert or update or delete on public.country_edits
for each row execute function public.write_admin_audit_log();

drop trigger if exists audit_custom_areas_changes on public.custom_areas;
create trigger audit_custom_areas_changes
after insert or update or delete on public.custom_areas
for each row execute function public.write_admin_audit_log();
