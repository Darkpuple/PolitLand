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
