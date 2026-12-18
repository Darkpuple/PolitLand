-- Discord account linking for PolitLand Bot.
-- The bot accesses these tables only through the server-side service_role key.
create table if not exists public.discord_account_links (
  discord_id text primary key check (discord_id ~ '^[0-9]{17,20}$'),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  discord_username text,
  linked_at timestamptz not null default now()
);

create table if not exists public.discord_link_requests (
  nonce text primary key check (nonce ~ '^[0-9a-f-]{36}$'),
  discord_id text not null check (discord_id ~ '^[0-9]{17,20}$'),
  guild_id text check (guild_id is null or guild_id ~ '^[0-9]{17,20}$'),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz
);

create index if not exists discord_link_requests_expiry_idx
  on public.discord_link_requests (expires_at);

alter table public.discord_account_links enable row level security;
alter table public.discord_link_requests enable row level security;

revoke all on public.discord_account_links from anon, authenticated;
revoke all on public.discord_link_requests from anon, authenticated;
grant all on public.discord_account_links to service_role;
grant all on public.discord_link_requests to service_role;
