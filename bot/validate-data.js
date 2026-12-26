const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..");
const geo = JSON.parse(fs.readFileSync(path.join(root, "assets/geodata/world/world_1914.geojson"), "utf8"));
const ru = JSON.parse(fs.readFileSync(path.join(root, "assets/geodata/world/countries-1914.ru.json"), "utf8"));
const names = [...new Set(geo.features.map(feature => feature.properties?.NAME).filter(Boolean))];

assert.equal(names.length, 143, "Unexpected number of named 1914 territories");
for (const name of names) assert.ok(Object.hasOwn(ru, name), `Missing Russian display name for: ${name}`);
for (const name of Object.keys(ru)) assert.ok(names.includes(name), `Stale country name not present in GeoJSON: ${name}`);
const schema = fs.readFileSync(path.join(root, "supabase/schema.sql"), "utf8");
const migration = fs.readFileSync(path.join(root, "supabase/migrations/20261226_sync_bot_schema_contract.sql"), "utf8");
const contract = schema + "\\n" + migration;
for (const required of [
  /create table if not exists public\\.state_organizations/i,
  /create table if not exists public\\.bot_processed_commands/i,
  /add column if not exists discord_nickname/i,
  /discord_nickname text not null/i
]) {
  assert.match(contract, required, `Missing database contract: ${required}`);
}
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
assert.match(html, /assets\\/css\\/politland\\.css/);
assert.match(html, /assets\\/js\\/politland\\.js/);
assert.ok(fs.existsSync(path.join(root, "assets/css/politland.css")));
assert.ok(fs.existsSync(path.join(root, "assets/js/politland.js")));
assert.ok(!fs.existsSync(path.join(root, "assets/geodata/world/countries.geojson")), "Legacy unused countries.geojson should stay removed");
console.log(`PolitLand checks OK: ${names.length} territories, schema contract and frontend assets.`);
