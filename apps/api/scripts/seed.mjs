// Seeds one demo event per type, with guests, messages and songs, and prints
// their manage URLs (only valid for events this run actually created) unless it
// runs in CI.
//
//   npm run db:seed                     → local database
//   npm run db:seed:remote              → production database
//   npm run db:seed:remote -- --fresh   → same, replacing the demo events that
//                                         are already there (they expire)
import { execFileSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { demoEvents } from "./demo-events.mjs";

const DATABASE_NAME = "calendary";
const LIMA_UTC_OFFSET_HOURS = 5;
const SATURDAY = 6;
const remote = process.argv.includes("--remote");
const fresh = process.argv.includes("--fresh");
const SPOTIFY_IMAGES = "https://image-cdn-ak.spotifycdn.com/image";

const quote = (value) =>
  value === null || value === undefined ? "NULL" : `'${String(value).replaceAll("'", "''")}'`;
const values = (...items) => items.map(quote).join(", ");

/** The first Saturday at least `inDays` from today. */
function startsAt({ inDays, hour }) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + inDays);
  date.setUTCDate(date.getUTCDate() + ((SATURDAY - date.getUTCDay() + 7) % 7));
  date.setUTCHours(hour + LIMA_UTC_OFFSET_HOURS, 0, 0, 0);
  return date.toISOString();
}

// Identifies this run: guests are only added to events it created, so running
// the seed twice does not duplicate anything.
const creatorKey = `seed:${randomBytes(8).toString("hex")}`;
const guestKey = (name) => `seed-guest:${name}`;

function eventStatements(event, manageToken) {
  const manageTokenHash = createHash("sha256").update(manageToken).digest("hex");
  const created = `FROM events WHERE slug = ${quote(event.slug)} AND creator_key = ${quote(creatorKey)}`;

  return [
    `INSERT INTO events (slug, type, style, color, visibility, title, host_name, description, starts_at, venue, address, dress_code, manage_token_hash, creator_key)
     SELECT ${values(event.slug, event.type, event.style, event.color, "public", event.title, event.host, event.description, startsAt(event), event.venue, event.address, event.dressCode, manageTokenHash, creatorKey)}
     WHERE NOT EXISTS (SELECT 1 FROM events WHERE slug = ${quote(event.slug)})`,

    ...event.rsvps.map(
      ([name, attending, guests]) =>
        `INSERT INTO rsvps (event_id, client_key, name, attending, guests)
         SELECT id, ${values(guestKey(name), name)}, ${attending ? 1 : 0}, ${guests} ${created}`,
    ),

    ...event.wishes.map(
      ([name, message]) =>
        `INSERT INTO wishes (event_id, client_key, name, message)
         SELECT id, ${values(guestKey(name), name, message)} ${created}`,
    ),

    ...event.songs.flatMap(({ title, artist, suggestedBy, votes, track, image }) => [
      `INSERT INTO songs (event_id, client_key, title, artist, suggested_by, spotify_id, image_url)
       SELECT id, ${values(guestKey(suggestedBy ?? "anon"), title, artist, suggestedBy, track, `${SPOTIFY_IMAGES}/${image}`)} ${created}`,
      ...Array.from(
        { length: votes },
        (_, i) =>
          `INSERT INTO song_votes (song_id, voter_key)
           SELECT songs.id, ${quote(`seed-voter:${i}`)} FROM songs JOIN events ON events.id = songs.event_id
           WHERE events.slug = ${quote(event.slug)} AND events.creator_key = ${quote(creatorKey)} AND songs.title = ${quote(title)}`,
      ),
    ]),
  ];
}

const seeded = demoEvents.map((event) => ({ event, manageToken: randomBytes(32).toString("base64url") }));
// Guests, messages, songs and votes go with their event (ON DELETE CASCADE).
const cleanUp = fresh ? ["DELETE FROM events WHERE creator_key LIKE 'seed:%'"] : [];
const sql = [...cleanUp, ...seeded.flatMap(({ event, manageToken }) => eventStatements(event, manageToken))]
  .map((statement) => `${statement.replaceAll(/\s+/g, " ")};`)
  .join("\n");

const directory = mkdtempSync(join(tmpdir(), "calendary-seed-"));
const file = join(directory, "seed.sql");
writeFileSync(file, sql);

try {
  // Invoke wrangler's JS entry point with the current Node binary instead of
  // shelling out to `npx`: spawning .cmd shims without a shell fails on Windows.
  const wranglerBin = createRequire(import.meta.url).resolve("wrangler/bin/wrangler.js");
  execFileSync(
    process.execPath,
    [wranglerBin, "d1", "execute", DATABASE_NAME, remote ? "--remote" : "--local", "--yes", "--file", file],
    { stdio: "inherit" },
  );
} finally {
  rmSync(directory, { recursive: true });
}

// Whoever has a manage URL controls the event, so they stay out of build logs.
if (process.env.CI) {
  console.log("\nSeed done. Manage URLs are not printed in CI.");
} else {
  console.log("\nManage URLs (shown only now; not valid for events that already existed):");
  for (const { event, manageToken } of seeded) {
    console.log(`  ${event.type.padEnd(12)} /e/${event.slug}/manage#${manageToken}`);
  }
}
