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
