# PolitLand Discord Bot

Node.js Discord bot using prefix commands:
- `!helpmap`
- `!leadermap [country]`
- `!syncmap`

## Environment variables

- `DISCORD_BOT_TOKEN`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (or `SUPABASE_SECRET_KEY`)
- `DISCORD_GUILD_ID` (default: configured PolitLand server)
- `REGISTERED_ROLE_ID` (default: Зарегистрирован)
- `COMMAND_ROLE_ID` (default: command-access role)
- `PREFIX` (default: `!`)

Enable Discord Developer Portal **Server Members Intent** and **Message Content Intent**.
The bot reads member roles and nicknames only. It never changes Discord roles.
Missing leaders are not deleted; only countries with exactly one valid role-holder are upserted.
