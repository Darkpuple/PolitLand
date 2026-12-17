-- PolitLand: per-user permission overrides
create table if not exists public.politland_user_permissions (
  user_id uuid not null references auth.users(id) on delete cascade,
  permission text not null,
  enabled boolean not null default true,
  expires_at timestamptz,
  country_keys text[],
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  primary key (user_id, permission)
);

create index if not exists politland_user_permissions_user_idx
  on public.politland_user_permissions(user_id);

alter table public.politland_user_permissions enable row level security;

drop policy if exists "PolitLand user permissions readable by owner or admin"
  on public.politland_user_permissions;
create policy "PolitLand user permissions readable by owner or admin"
  on public.politland_user_permissions
  for select to authenticated
  using (user_id = auth.uid() or public.politland_is_admin());

drop policy if exists "PolitLand user permissions managed by admins"
  on public.politland_user_permissions;
create policy "PolitLand user permissions managed by admins"
  on public.politland_user_permissions
  for all to authenticated
  using (public.politland_is_admin())
  with check (public.politland_is_admin());

grant select, insert, update, delete
  on public.politland_user_permissions to authenticated;
