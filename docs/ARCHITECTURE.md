# Architecture

How Calendary is organized, the rules that keep it that way, and what is left to build.
Read this before changing the code; update the [roadmap](#roadmap) when a phase lands.

Calendary publishes a page for any celebration, with no sign-up: countdown, RSVPs, a message
wall and a playlist guests build together, dressed in one of five styles. It runs as a single
Cloudflare Worker that serves both the API and the web client's static files, on top of D1, with
cover photos in R2.

## Structure

```
calendary/
├── apps/
│   ├── api/                    # Cloudflare Worker: Hono + D1
│   │   ├── src/
│   │   │   ├── index.ts        # mounts middleware and modules, turns errors into JSON
│   │   │   ├── services.ts     # composition root: wires services to repositories
│   │   │   ├── core/           # config, env, errors, http, crypto, time, rate-limit, edge-cache
│   │   │   ├── middleware/     # client-key (hashed IP), services, private-by-default
│   │   │   └── modules/
│   │   │       ├── events/     # events.routes · .service · .repository · .mapper
│   │   │       ├── rsvps/
│   │   │       ├── wishes/
│   │   │       ├── playlist/   # songs + votes, and the client that asks Spotify what a link is
│   │   │       ├── covers/     # photos in R2
│   │   │       └── manage/     # guard for the creator's token
│   │   ├── scripts/            # demo events, one per type
│   │   └── test/integration/   # real worker + real local D1
│   └── web/                    # React + Vite client
│       └── src/
│           ├── app/            # providers and routes; each page is its own chunk
│           ├── modules/        # same names as the API: components/ · hooks/ · pages/ · *.api.ts
│           │   └── looks/      # only here: styles, palettes and every drawing
│           ├── shared/         # components/, hooks/ and lib/ with no knowledge of any module
│           ├── i18n/           # es / en
│           ├── styles/         # tokens, base, components, site, event, looks
│           └── test/           # setup and helpers; tests live next to what they test
├── packages/
│   └── shared/                 # Zod schemas, DTOs and error codes used by both apps
└── migrations/                 # versioned D1 schema
```

## Rules

1. **A module owns its feature end to end.** A playlist change stays inside `modules/playlist`,
   in the API and in the web client.
2. **API dependencies point one way:** routes → service → repository. Routes only translate HTTP,
   services hold the business rules and limits, repositories are the only code that runs SQL.
3. **Services are created in one place,** `services.ts`, and reach handlers as `c.var.services`.
4. **Database rows never leave the API.** Each module's mapper turns snake_case rows into
   camelCase DTOs and drops the sensitive columns (`client_key`, `creator_key`,
   `manage_token_hash`).
5. **Contracts live in `@calendary/shared`.** Input types are inferred from the Zod schemas, so a
   rule is written once and a type is never written twice.
6. **Web modules talk through their `index.ts`.** Only `events` pages and `manage`, which put the
   others together, may import another module. The exception is `looks`, which any module can use
   and which uses none. `shared/` never imports from `modules/`.
7. **Code, comments and docs are in English.** Spanish exists only in `i18n/locales/es.json`.

## Design decisions

**Limits without accounts.** Every request gets a client key: the SHA-256 of the caller's IP plus
a secret salt. The IP itself is never stored. Limits count that key's existing rows in D1, so they
hold no matter which Worker instance answers. "One per client" rules are database constraints.

**Creator access.** Creating an event returns a random 256-bit token once; only its hash is stored.
The manage link carries it after `#`, which browsers do not send to the server.

**Private events.** They are the default. Privacy rests on the address: a random suffix makes it
impossible to guess from the title, the event is left out of the public list, and its page asks not
to be indexed. There is no password, so anyone who gets the link can open it, and the form says so.
Making a public event private hides it from the list but keeps its address.

**Covers.** The browser redraws the photo at 1600 px, which also drops its metadata (where it was
taken, among other things), and uploads it after creating the event, with its manage token. That
way nobody can fill the bucket without owning an event, and there is at most one photo per event.
The API tells the type by the first bytes and serves it with `nosniff`. A photo that fails to upload
does not lose the event: it can be added from the manage page.

**Songs without an account.** Spotify's Web API requires a paid account behind the app, so it is not
used. A guest pastes a link; the API asks the public oEmbed endpoint for its title and picture, and
stores the track id. The web client plays the queue with Spotify's embedded player: when a song
ends, it loads the most voted one that has not played yet. The script is not loaded until somebody
presses play. oEmbed does not give the artist, and people who are not signed in to Spotify hear a
sample of each song.

**Demo events that never expire.** A daily cron trigger moves forward by twelve weeks every demo event
that is less than seven days away. Whole weeks keep its weekday and its time, and its messages and
songs stay. Only events created by the seed are touched: their creator key starts with `seed:`,
while a real one is a hash.

**Known trade-offs**

- Two guests on the same network share a client key, so the second RSVP replaces the first.
- A limit counts first and inserts after, without a transaction: two simultaneous requests could
  both pass.

## Types and styles

Every event has a `type` (what is celebrated) and a `style` (its tone). They are independent: any of
the nine types can wear any of the five styles.

What a type changes is declared once, in `EVENT_TYPE_CONFIG` (`packages/shared/src/event-types.ts`):
the style and color it suggests, and whether it has a playlist. Both apps read it, so the API also
rejects songs for types without one.

| Type | Message wall title (es) | Suggested style | Playlist |
| --- | --- | --- | --- |
| `birthday` | Mensajes de cumpleaños | playful | yes |
| `quinceanera` | Deseos para la quinceañera | elegant | yes |
| `baby_shower` | Mensajes para la familia | sweet | yes |
| `wedding` | Mensajes para los novios | elegant | yes |
| `anniversary` | Mensajes para la pareja | elegant | yes |
| `graduation` | Felicitaciones | playful | yes |
| `baptism` | Bendiciones y buenos deseos | sweet | no |
| `farewell` | Mensajes de despedida | night | yes |
| `general` | Mensajes | casual | yes |

To add a type or a style: add it to its list, configure it and translate it in both locales. The
compiler reports whichever step is missing. No migration is needed, because the allowed values are
validated by the API and not by the database.

### How a page gets dressed

The structure of the page is always the same. `<LookProvider type style color>` (`modules/looks`)
decides the rest:

1. **`resolveLook`** picks the cover drawing, the ornament and the kind of digits.
2. **`buildPalette`** derives every color from the one the creator picked. That color is darkened (or
   lightened, at night) until it can be read, and only one accent does not depend on it. A test
   checks WCAG AA for every style with the worst colors somebody could pick.
3. The palette goes down as CSS custom properties. Components and drawings only know names like
   `var(--main)`, so the same SVG works for any color.
4. **`styles/looks.css`** holds what CSS can do alone: lettering, corners, frames and layout.

API clients that omit the type get `general`; without a style or a color, the event takes the ones
its type suggests.

## Data hooks and browser cache

Components never call `*.api.ts`: they use their module's hooks, which sit on TanStack Query.

| Module | Hooks |
| --- | --- |
| events | `useEvent`, `useUpcomingEvents`, `useCreateEvent`, `useEventSettings`, `useCountdown`, `usePhoto` |
| rsvps | `useMyRsvp`, `useRsvpSummary`, `useSubmitRsvp`, `useManagedRsvps` |
| wishes | `useWishes`, `usePostWish`, `useRemoveWish` |
| playlist | `useSongs`, `useMyVotes`, `useSuggestSong`, `useVoteSong`, `useRemoveSong`, `useTrackPreview`, `useQueuePlayer` |
| looks | `useLook` |
| manage | `useManageToken` |
| shared | `useClipboard`, `useDocumentTitle` |

- **Keys are hierarchical.** Everything about one event hangs from `eventScope(slug)`, and each
  module declares its own in `*.keys.ts`.
- **Mutations write their response into the cache** instead of fetching again.
- **Votes are optimistic.** The count goes up at once and comes back down if the API rejects it.
  Only the voted song is touched, so a rejected vote does not undo another one in flight.
- **Data is fresh for 15 seconds** (5 minutes for the event itself, which barely changes) and
  refreshes when the tab regains focus. A 4xx is never retried.
- **`QueryState` renders loading, error and retry** the same way everywhere.

Forms use React Hook Form with the shared Zod schemas, so the browser and the API apply the same
rules. `shared/components/fields.tsx` ties each label, hint and error to its control.

## Edge cache

Reads that are the same for everyone are stored with the Workers Cache API
(`apps/api/src/core/edge-cache.ts`). It needs a custom domain: it has no effect on `*.workers.dev`.

| Endpoint | TTL | Purged by |
| --- | --- | --- |
| Event detail | 5 min | changing its cover or visibility |
| Upcoming events | 60 s | creating an event or changing its visibility |
| Messages | 15 s | posting or removing one |
| Songs | 15 s | suggesting, voting or removing one |
| RSVP counters | 15 s | answering |

- **Private by default.** Every response is `no-store` unless its route opts in with `publicRead`.
  Forgetting to think about caching can make a route slower, never leak an answer.
- **Nothing that depends on the caller is stored.** That is why a visitor's own votes have their own
  endpoint, `GET /songs/votes/mine`, instead of a flag in the song list.
- **Purging only reaches the data center that handled the write.** Visitors served by another one
  see the change when the entry expires: 15 seconds for what guests do, up to a minute for the list.
- **Cover photos are not stored at the edge,** so removing one takes it down for everyone. Browsers
  keep them, because a new photo always gets a new address.
- **Browsers revalidate every time** (`no-cache` + `ETag`) and get an empty 304 when nothing changed.
  Only the edge knows when a write purged something.
- **The query string is not part of the key,** so it cannot be used to skip the cache.
- **The deployment id is part of the key,** so a new version never serves responses written by an
  older one, whose shape may differ.

`X-Edge-Cache: HIT` or `MISS` shows what happened with each public read.

## Tests

`npm test` runs both suites:

- **API:** integration tests inside the Workers runtime, against a local D1 with the migrations
  applied and a local R2. Spotify is the only thing replaced.
- **Web:** hooks and forms with Testing Library, replacing only the network, plus the palettes.

The edge cache has its own suite: public reads are stored and refreshed by writes, and private ones
are never stored.

## Roadmap

Each phase is its own branch, reviewed before the next one starts.

- [x] **1. Modules.** Workspaces, feature modules, shared contracts. No behavior change.
- [x] **2. Event types.** Migration, shared config, themes, per-type copy, demo data for each type.
- [x] **3. Hooks and browser cache.** TanStack Query, React Hook Form, honeypot fix, hook tests.
- [x] **4. Edge cache.** Votes apart from the song list, cached public reads, header tests.
- [x] **5. Release.** `calendary` D1 database, builds from `main`, live at `calendary.dyorch.com`,
      demo events, new screenshots.
- [x] **6. Styles.** Five styles, cover photos, private and public events, songs that play.
