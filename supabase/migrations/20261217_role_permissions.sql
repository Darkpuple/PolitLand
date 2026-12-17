-- PolitLand: granular role permissions
create table if not exists public.politland_role_permissions (
  role text not null check (role in ('player','moderator','admin')),
  permission text not null,
  enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  primary key (role, permission)
);

create or replace function public.politland_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.politland_role_permissions enable row level security;

drop policy if exists "PolitLand permissions readable by authenticated" on public.politland_role_permissions;
create policy "PolitLand permissions readable by authenticated"
on public.politland_role_permissions
for select to authenticated
using (true);

drop policy if exists "PolitLand permissions managed by admins" on public.politland_role_permissions;
create policy "PolitLand permissions managed by admins"
on public.politland_role_permissions
for all to authenticated
using (public.politland_is_admin())
with check (public.politland_is_admin());

grant select, insert, update, delete on public.politland_role_permissions to authenticated;
grant execute on function public.politland_is_admin() to authenticated;

insert into public.politland_role_permissions (role, permission, enabled)
values
 ('player','edit_territories',false),
 ('player','manage_cities',false),
 ('player','copy_territories',false),
 ('player','merge_territories',false),
 ('player','split_territories',false),
 ('player','manage_flags',false),
 ('player','manage_leaders',false),
 ('player','import_export',false),
 ('moderator','edit_territories',true),
 ('moderator','manage_cities',true),
 ('moderator','copy_territories',true),
 ('moderator','merge_territories',true),
 ('moderator','split_territories',true),
 ('moderator','manage_flags',true),
 ('moderator','manage_leaders',true),
 ('moderator','import_export',true)
on conflict (role, permission) do nothing;
