# PolitLand Discord Bot

Node.js Discord bot using prefix commands:
- `!helpmap`
- `!leadermap [country]`
- `!syncmap`

## Environment variables

Required secrets:
- `DISCORD_BOT_TOKEN`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_SECRET_KEY`)

Optional overrides:
- `DISCORD_GUILD_ID`
- `REGISTERED_ROLE_ID`
- `COMMAND_ROLE_ID`
- `PREFIX`
- `ORGANIZATION_ROLES_JSON` (JSON array of `{ "id": "...", "type": "..." }` objects)

Non-secret default Discord IDs and organization-role definitions live in `bot/config.json`. Environment variables override them, so server-specific settings can be changed without editing bot logic. Never commit bot tokens or Supabase service-role keys.

## Country catalog

The bot reads territory keys from `assets/geodata/world/world_1914.geojson`. Russian display names are in `assets/geodata/world/countries-1914.ru.json`. Run `npm test` from this directory to verify that both files contain the same 143 territories.

Enable Discord Developer Portal **Server Members Intent** and **Message Content Intent**.
The bot reads member roles and nicknames only. It never changes Discord roles.
Missing or invalid leaders are removed from the current leader table during a full sync; accounts and Discord roles are not changed.
