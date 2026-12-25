// Seeds the demo event ("Clari · Veintisiempre") into the local or remote D1
// database and prints the one-time manage URL for it.
//
//   npm run db:seed          → local database (wrangler dev)
//   npm run db:seed:remote   → production database
import { createHash, randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const remote = process.argv.includes("--remote");
const databaseName = "hb-calendary";

const event = {
  slug: "clari-veintisiempre",
  title: "Clari · Veintisiempre",
  host_name: "Clari",
  description:
    "Una noche para celebrar el veintisiempre de Clari. Ven de negro, trae tus mejores pasos y prepárate para brindar.",
  starts_at: "2026-08-23T02:00:00.000Z", // 2026-08-22 21:00 in Lima (UTC-5)
  venue: "Narciso Bar",
  address: "Ca. Narciso de la Colina 401, Miraflores 15074, Perú",
  maps_url: "https://maps.google.com/?q=Narciso+Bar,+Ca.+Narciso+de+la+Colina+401,+Miraflores",
  dress_code: "Total Black",
};

const manageToken = randomBytes(32).toString("base64url");
const manageTokenHash = createHash("sha256").update(manageToken).digest("hex");
const creatorKey = `seed:${randomBytes(8).toString("hex")}`;

const escape = (value) => (value === null ? "NULL" : `'${String(value).replaceAll("'", "''")}'`);

const sql = `
INSERT INTO events (slug, title, host_name, description, starts_at, venue, address, maps_url, dress_code, manage_token_hash, creator_key)
SELECT ${escape(event.slug)}, ${escape(event.title)}, ${escape(event.host_name)}, ${escape(event.description)},
       ${escape(event.starts_at)}, ${escape(event.venue)}, ${escape(event.address)}, ${escape(event.maps_url)},
       ${escape(event.dress_code)}, ${escape(manageTokenHash)}, ${escape(creatorKey)}
WHERE NOT EXISTS (SELECT 1 FROM events WHERE slug = ${escape(event.slug)});
`.trim();

// Invoke wrangler's JS entry point with the current Node binary instead of
// shelling out to `npx`: spawning .cmd shims without a shell fails on Windows,
// and a shell would mangle the quoting of the SQL argument.
const wranglerBin = fileURLToPath(new URL("../node_modules/wrangler/bin/wrangler.js", import.meta.url));

execFileSync(
  process.execPath,
  [wranglerBin, "d1", "execute", databaseName, remote ? "--remote" : "--local", "--command", sql],
  { stdio: "inherit" },
);

console.log("");
console.log(`Seeded event: /e/${event.slug}`);
console.log(`Manage URL:   /e/${event.slug}/manage#${manageToken}`);
console.log("Save the manage URL now — the token is not stored anywhere else.");
console.log("(If the event already existed, the token above is NOT valid for it.)");
