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
