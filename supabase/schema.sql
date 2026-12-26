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


-- Security hardening for fresh installations
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE OR REPLACE FUNCTION private.current_app_role()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT role FROM public.profiles WHERE id = auth.uid() $$;

CREATE OR REPLACE FUNCTION private.is_map_editor()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT coalesce(private.current_app_role() IN ('admin','moderator'), false) $$;

CREATE OR REPLACE FUNCTION private.politland_is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') $$;

CREATE OR REPLACE FUNCTION private.create_profile_for_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, email, role)
  VALUES (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)), new.email, 'player')
  ON CONFLICT (id) DO UPDATE SET email = excluded.email;
  RETURN new;
END;
$$;

CREATE OR REPLACE FUNCTION private.write_admin_audit_log()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE before_row jsonb; after_row jsonb; target text; verb text; summary text;
BEGIN
  IF tg_op = 'INSERT' THEN before_row := '{}'::jsonb; after_row := to_jsonb(new); verb := 'INSERT';
  ELSIF tg_op = 'UPDATE' THEN before_row := to_jsonb(old); after_row := to_jsonb(new); verb := 'UPDATE';
  ELSE before_row := to_jsonb(old); after_row := '{}'::jsonb; verb := 'DELETE';
  END IF;
  IF tg_table_name = 'profiles' THEN
    target := coalesce(after_row->>'id', before_row->>'id');
    IF tg_op = 'UPDATE' AND before_row->>'role' IS NOT DISTINCT FROM after_row->>'role'
       AND before_row->>'username' IS NOT DISTINCT FROM after_row->>'username' THEN RETURN new; END IF;
    summary := 'Изменение профиля: ' || coalesce(after_row->>'username', before_row->>'username', target);
  ELSIF tg_table_name = 'country_edits' THEN
    target := coalesce(after_row->>'country_key', before_row->>'country_key');
    summary := 'Изменение территории: ' || target;
  ELSE
    target := coalesce(after_row->>'id', before_row->>'id');
    summary := 'Изменение пользовательской области: ' || target;
  END IF;
  INSERT INTO public.admin_audit_logs(actor_id, action, target_id, details)
  VALUES (auth.uid(), lower(tg_table_name) || '_' || lower(verb), target,
    jsonb_build_object('summary', summary, 'before', before_row, 'after', after_row));
  IF tg_op = 'DELETE' THEN RETURN old; ELSE RETURN new; END IF;
END;
$$;

REVOKE ALL ON FUNCTION private.current_app_role() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_map_editor() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.politland_is_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.create_profile_for_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.write_admin_audit_log() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.current_app_role() TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_map_editor() TO authenticated;
GRANT EXECUTE ON FUNCTION private.politland_is_admin() TO authenticated;

DROP POLICY IF EXISTS "Profiles visible to owner and admins" ON public.profiles;
CREATE POLICY "Profiles visible to owner and admins" ON public.profiles FOR SELECT TO authenticated
USING (id = (SELECT auth.uid()) OR (SELECT private.current_app_role()) = 'admin');
DROP POLICY IF EXISTS "Admins manage profiles" ON public.profiles;
CREATE POLICY "Admins manage profiles" ON public.profiles FOR UPDATE TO authenticated
USING ((SELECT private.current_app_role()) = 'admin')
WITH CHECK ((SELECT private.current_app_role()) = 'admin');
DROP POLICY IF EXISTS "Admins read audit log" ON public.admin_audit_logs;
CREATE POLICY "Admins read audit log" ON public.admin_audit_logs FOR SELECT TO authenticated
USING ((SELECT private.current_app_role()) = 'admin');

DROP POLICY IF EXISTS "Editors add country edits" ON public.country_edits;
CREATE POLICY "Editors add country edits" ON public.country_edits FOR INSERT TO authenticated
WITH CHECK ((SELECT private.is_map_editor()) AND updated_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Editors update country edits" ON public.country_edits;
CREATE POLICY "Editors update country edits" ON public.country_edits FOR UPDATE TO authenticated
USING ((SELECT private.is_map_editor()))
WITH CHECK ((SELECT private.is_map_editor()) AND updated_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Editors delete country edits" ON public.country_edits;
CREATE POLICY "Editors delete country edits" ON public.country_edits FOR DELETE TO authenticated
USING ((SELECT private.is_map_editor()));

DROP POLICY IF EXISTS "Editors add custom areas" ON public.custom_areas;
CREATE POLICY "Editors add custom areas" ON public.custom_areas FOR INSERT TO authenticated
WITH CHECK ((SELECT private.is_map_editor()) AND created_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Editors update custom areas" ON public.custom_areas;
CREATE POLICY "Editors update custom areas" ON public.custom_areas FOR UPDATE TO authenticated
USING ((SELECT private.is_map_editor()));
DROP POLICY IF EXISTS "Editors delete custom areas" ON public.custom_areas;
CREATE POLICY "Editors delete custom areas" ON public.custom_areas FOR DELETE TO authenticated
USING ((SELECT private.is_map_editor()));

DROP POLICY IF EXISTS "Editors add state leaders" ON public.state_leaders;
CREATE POLICY "Editors add state leaders" ON public.state_leaders FOR INSERT TO authenticated
WITH CHECK ((SELECT private.is_map_editor()) AND updated_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Editors update state leaders" ON public.state_leaders;
CREATE POLICY "Editors update state leaders" ON public.state_leaders FOR UPDATE TO authenticated
USING ((SELECT private.is_map_editor()))
WITH CHECK ((SELECT private.is_map_editor()) AND updated_by = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Editors delete state leaders" ON public.state_leaders;
CREATE POLICY "Editors delete state leaders" ON public.state_leaders FOR DELETE TO authenticated
USING ((SELECT private.is_map_editor()));

DROP POLICY IF EXISTS "PolitLand permissions managed by admins" ON public.politland_role_permissions;
DROP POLICY IF EXISTS "PolitLand role permissions insert by admins" ON public.politland_role_permissions;
DROP POLICY IF EXISTS "PolitLand role permissions update by admins" ON public.politland_role_permissions;
DROP POLICY IF EXISTS "PolitLand role permissions delete by admins" ON public.politland_role_permissions;
CREATE POLICY "PolitLand role permissions insert by admins" ON public.politland_role_permissions FOR INSERT TO authenticated
WITH CHECK ((SELECT private.politland_is_admin()));
CREATE POLICY "PolitLand role permissions update by admins" ON public.politland_role_permissions FOR UPDATE TO authenticated
USING ((SELECT private.politland_is_admin())) WITH CHECK ((SELECT private.politland_is_admin()));
CREATE POLICY "PolitLand role permissions delete by admins" ON public.politland_role_permissions FOR DELETE TO authenticated
USING ((SELECT private.politland_is_admin()));

DROP POLICY IF EXISTS "PolitLand user permissions managed by admins" ON public.politland_user_permissions;
DROP POLICY IF EXISTS "PolitLand user permissions readable by owner or admin" ON public.politland_user_permissions;
CREATE POLICY "PolitLand user permissions readable by owner or admin" ON public.politland_user_permissions FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()) OR (SELECT private.politland_is_admin()));
DROP POLICY IF EXISTS "PolitLand user permissions insert by admins" ON public.politland_user_permissions;
DROP POLICY IF EXISTS "PolitLand user permissions update by admins" ON public.politland_user_permissions;
DROP POLICY IF EXISTS "PolitLand user permissions delete by admins" ON public.politland_user_permissions;
CREATE POLICY "PolitLand user permissions insert by admins" ON public.politland_user_permissions FOR INSERT TO authenticated
WITH CHECK ((SELECT private.politland_is_admin()));
CREATE POLICY "PolitLand user permissions update by admins" ON public.politland_user_permissions FOR UPDATE TO authenticated
USING ((SELECT private.politland_is_admin())) WITH CHECK ((SELECT private.politland_is_admin()));
CREATE POLICY "PolitLand user permissions delete by admins" ON public.politland_user_permissions FOR DELETE TO authenticated
USING ((SELECT private.politland_is_admin()));

DROP TRIGGER IF EXISTS on_auth_user_created_world_rp ON auth.users;
CREATE TRIGGER on_auth_user_created_world_rp AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION private.create_profile_for_new_user();
DROP TRIGGER IF EXISTS audit_profiles_changes ON public.profiles;
CREATE TRIGGER audit_profiles_changes AFTER UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION private.write_admin_audit_log();
DROP TRIGGER IF EXISTS audit_country_edits_changes ON public.country_edits;
CREATE TRIGGER audit_country_edits_changes AFTER INSERT OR UPDATE OR DELETE ON public.country_edits
FOR EACH ROW EXECUTE FUNCTION private.write_admin_audit_log();
DROP TRIGGER IF EXISTS audit_custom_areas_changes ON public.custom_areas;
CREATE TRIGGER audit_custom_areas_changes AFTER INSERT OR UPDATE OR DELETE ON public.custom_areas
FOR EACH ROW EXECUTE FUNCTION private.write_admin_audit_log();

DROP FUNCTION IF EXISTS public.is_map_editor();
DROP FUNCTION IF EXISTS public.current_app_role();
DROP FUNCTION IF EXISTS public.politland_is_admin();
DROP FUNCTION IF EXISTS public.create_profile_for_new_user();
DROP FUNCTION IF EXISTS public.write_admin_audit_log();


-- PolitLand runtime schema contract (web app + Discord bot).
-- Keep the clean-install schema aligned with the tables used by the web app and Discord bot.
-- Safe to apply to an existing installation: all DDL is idempotent and preserves rows.

alter table public.state_leaders
  add column if not exists discord_nickname text;

create table if not exists public.state_organizations (
  discord_id text not null,
  organization_type text not null,
  display_name text not null,
  discord_username text not null,
  discord_nickname text not null,
  country_key text,
  country_name text,
  updated_at timestamptz not null default now(),
  primary key (discord_id, organization_type)
);

create index if not exists state_organizations_country_idx
  on public.state_organizations (country_key, organization_type);

alter table public.state_organizations enable row level security;
drop policy if exists "State organizations readable by signed-in users" on public.state_organizations;
create policy "State organizations readable by signed-in users"
  on public.state_organizations for select to authenticated
  using (true);

create table if not exists public.bot_processed_commands (
  message_id text primary key,
  created_at timestamptz not null default now()
);

alter table public.bot_processed_commands enable row level security;
revoke all on public.bot_processed_commands from anon, authenticated;
grant all on public.bot_processed_commands to service_role;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'state_organizations'
     ) then
    alter publication supabase_realtime add table public.state_organizations;
  end if;
end $$;
