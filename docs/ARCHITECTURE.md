# Architecture

How Calendary is organized, the rules that keep it that way, and what is left to build.
Read this before changing the code; update the [roadmap](#roadmap) when a phase lands.

Calendary publishes a page for any celebration, with no sign-up: countdown, RSVPs, a message
wall and a collaborative playlist. It runs as a single Cloudflare Worker that serves both the
API and the web client's static files, on top of D1.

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
│   │   │       ├── playlist/   # songs + votes
│   │   │       └── manage/     # guard for the creator's token
│   │   ├── scripts/            # demo events, one per type
│   │   └── test/integration/   # real worker + real local D1
│   └── web/                    # React + Vite client
│       └── src/
│           ├── app/            # providers, routes and layout
│           ├── modules/        # same names as the API: components/ · hooks/ · pages/ · *.api.ts
│           ├── shared/         # components/, hooks/ and lib/ with no knowledge of any module
│           ├── i18n/           # es / en
│           ├── styles/         # tokens, base, components, layout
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
   others together, may import another module. `shared/` never imports from `modules/`.
7. **Code, comments and docs are in English.** Spanish exists only in `i18n/locales/es.json`.

## Design decisions

**Limits without accounts.** Every request gets a client key: the SHA-256 of the caller's IP plus
a secret salt. The IP itself is never stored. Limits count that key's existing rows in D1, so they
hold no matter which Worker instance answers. "One per client" rules are database constraints.

**Creator access.** Creating an event returns a random 256-bit token once; only its hash is stored.
The manage link carries it after `#`, which browsers do not send to the server.

**Known trade-offs**

- Two guests on the same network share a client key, so the second RSVP replaces the first.
- A limit counts first and inserts after, without a transaction: two simultaneous requests could
  both pass.

## Event types

Every event has a `type`. What a type changes is declared once, in `EVENT_TYPE_CONFIG`
(`packages/shared/src/event-types.ts`), and read by both apps: the web client picks the theme and
hides the playlist, and the API rejects songs for types without one.

To add a type: add it to `EVENT_TYPES`, configure it, and translate it under `eventTypes` in both
locales. The compiler reports whichever step is missing. No migration is needed, because the
allowed values are validated by the API and not by the database.

| Type | Message wall title (es) | Default theme | Playlist |
| --- | --- | --- | --- |
| `birthday` | Muro de deseos | paper | yes |
| `quinceanera` | Deseos para la quinceañera | elegant | yes |
| `baby_shower` | Mensajes para la familia | soft | yes |
| `wedding` | Mensajes para los novios | elegant | yes |
| `anniversary` | Mensajes para la pareja | elegant | yes |
| `graduation` | Felicitaciones | festive | yes |
| `baptism` | Bendiciones y buenos deseos | soft | no |
| `farewell` | Mensajes de despedida | paper | yes |
| `general` | Mensajes | paper | yes |

Themes are sets of the same CSS tokens (`styles/tokens.css`). A black dress code switches any type
to `noir`. API clients that omit the type get `general`; events created before the column existed
are `birthday`.

## Data hooks and browser cache

Components never call `*.api.ts`: they use their module's hooks, which sit on TanStack Query.

| Module | Hooks |
| --- | --- |
| events | `useEvent`, `useUpcomingEvents`, `useCreateEvent`, `useCountdown`, `useEventTheme` |
| rsvps | `useMyRsvp`, `useRsvpSummary`, `useSubmitRsvp`, `useManagedRsvps` |
| wishes | `useWishes`, `usePostWish`, `useRemoveWish` |
| playlist | `useSongs`, `useMyVotes`, `useSuggestSong`, `useVoteSong`, `useRemoveSong` |
| manage | `useManageToken` |
| shared | `useClipboard` |

- **Keys are hierarchical.** Everything about one event hangs from `eventScope(slug)`, and each
  module declares its own in `*.keys.ts`.
- **Mutations write their response into the cache** instead of fetching again.
- **Votes are optimistic.** The count goes up at once and comes back down if the API rejects it.
  Only the voted song is touched, so a rejected vote does not undo another one in flight.
- **Data is fresh for 15 seconds** (5 minutes for the event itself, which cannot be edited) and
  refreshes when the tab regains focus. A 4xx is never retried.
- **`QueryState` renders loading, error and retry** the same way everywhere.

Forms use React Hook Form with the shared Zod schemas, so the browser and the API apply the same
rules. `shared/components/fields.tsx` ties each label, hint and error to its control.

## Edge cache

Reads that are the same for everyone are stored with the Workers Cache API
(`apps/api/src/core/edge-cache.ts`). It needs a custom domain: it has no effect on `*.workers.dev`.

| Endpoint | TTL | Purged by |
| --- | --- | --- |
| Event detail | 5 min | nothing: events cannot be edited |
| Upcoming events | 60 s | creating an event |
| Messages | 15 s | posting or removing one |
| Songs | 15 s | suggesting, voting or removing one |
| RSVP counters | 15 s | answering |

- **Private by default.** Every response is `no-store` unless its route opts in with `publicRead`.
  Forgetting to think about caching can make a route slower, never leak an answer.
- **Nothing that depends on the caller is stored.** That is why a visitor's own votes have their own
  endpoint, `GET /songs/votes/mine`, instead of a flag in the song list.
- **Purging only reaches the data center that handled the write.** Visitors served by another one
  see the change when the entry expires, at most 15 seconds later. That is why these TTLs are short.
- **Browsers revalidate every time** (`no-cache` + `ETag`) and get an empty 304 when nothing changed.
  Only the edge knows when a write purged something.
- **The query string is not part of the key,** so it cannot be used to skip the cache.
- **The deployment id is part of the key,** so a new version never serves responses written by an
  older one, whose shape may differ.

`X-Edge-Cache: HIT` or `MISS` shows what happened with each public read.

## Tests

`npm test` runs both suites:

- **API:** integration tests inside the Workers runtime, against a local D1 with the migrations
  applied.
- **Web:** hooks and forms with Testing Library, replacing only the network.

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
