# Calendary

**Every celebration deserves a page.**

Calendary is a full-stack event pages platform running entirely on Cloudflare's edge. Anyone can publish an event — no sign-up — and share a page with a live countdown, RSVPs, a message wall and a collaborative playlist. Creators get a one-time manage link to see confirmations and moderate content.

**Live:** [calendary.dyorch.com](https://calendary.dyorch.com), with one demo event per type.

| Home | Wedding | Farewell, black dress code | Baby shower, mobile |
| --- | --- | --- | --- |
| ![Home](docs/screenshots/home-desktop.png) | ![Wedding page](docs/screenshots/event-desktop.png) | ![Farewell page in the dark theme](docs/screenshots/event-noir.png) | ![Baby shower page on a phone](docs/screenshots/event-mobile.png) |

## Features

- **Nine kinds of celebration** — birthday, quinceañera, baby shower, wedding, anniversary, graduation, baptism, farewell or a general event. The type sets the page's theme, its wording and whether it has a playlist.
- **Public event pages** at `/e/:slug` with a live countdown that turns into a confetti celebration when the moment arrives.
- **RSVPs** — one per client per event (enforced by a `UNIQUE` constraint; resubmitting updates in place), with public attendance counters.
- **Message wall** — guests leave public messages for the host.
- **Collaborative playlist** — guests suggest songs and vote; one vote per client per song, enforced by a composite primary key.
- **Creator manage page** — a token shown exactly once at creation (only its SHA-256 hash is stored) unlocks the RSVP list and moderation (delete wishes/songs).
- **i18n** — Spanish and English UI with browser-language detection and a manual switcher; API errors are stable codes translated client-side.
- **Edge cache** — public reads are served from Cloudflare's cache and purged when a guest writes; anything that depends on the visitor is never stored.
- **Adaptive design** — four themes chosen by event type, plus a dark "noir" one for events with a black dress code.

## Abuse prevention (no login, still safe)

Every limit is enforced in the service layer against real database state, keyed by a salted SHA-256 hash of the client IP (raw IPs are never stored), and covered by integration tests:

| Action | Limit | Enforced by |
| --- | --- | --- |
| Create event | 1 per client / 24 h | Sliding window over `events.creator_key` → `429` + `Retry-After` |
| RSVP | 1 per client per event | `UNIQUE (event_id, client_key)` → upsert |
| Post wish | 5 per client per event / 1 h | Sliding window over `wishes` |
| Suggest song | 3 per client per event / 24 h | Sliding window over `songs` |
| Vote song | 1 per client per song | `PRIMARY KEY (song_id, voter_key)` → `409` |

Plus: honeypot fields on every public form (silently dropped), strict input validation with length caps, and text-only rendering of user content.

## Architecture

```mermaid
flowchart LR
    B[Browser · React SPA] -->|/api/*| W[Cloudflare Worker · Hono]
    B -->|static assets| A[Workers Assets · apps/web/dist]
    W --> S[Services · rules]
    S --> R[Repositories · prepared SQL]
    R --> D[(Cloudflare D1)]
```

The repo is an npm workspace with three parts, organized by feature:

```
├── apps/api/         # Cloudflare Worker: routes → services → repositories, one folder per module
├── apps/web/         # React client, with the same modules as the API
├── packages/shared/  # Zod schemas, DTOs and error codes used by both
└── migrations/       # versioned D1 schema
```

Dependencies point one way: **routes** (thin HTTP handlers) → **services** (business rules, rate limits) → **repositories** (the only code that touches D1). The API speaks camelCase and the database snake_case; each module's mapper is the single crossing point.

The full structure, the rules behind it and the roadmap are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Stack

Cloudflare **Workers** + **Hono** + **D1** · **React 19** + **Vite** + **TypeScript** (strict) · **TanStack Query** · **React Hook Form** + **Zod** · **i18next** · **Vitest** with `@cloudflare/vitest-pool-workers` (tests run inside the Workers runtime against a real local D1 with migrations applied).

## Local development

```bash
npm install
cp apps/api/.dev.vars.example apps/api/.dev.vars   # set any CLIENT_KEY_SALT value
npm run db:migrate                 # apply migrations to the local D1
npm run db:seed                    # optional: one demo event per type + manage URLs
npm run dev                        # build SPA + wrangler dev on :8787
```

For frontend iteration with hot reload, run `npm run dev:web` (Vite on :5173, proxying `/api` to :8787) alongside `wrangler dev`.

```bash
npm test          # 84 tests: API against D1, and web hooks and forms
npm run typecheck # api, web and shared, strict mode
```

## Deploy

The live site is built by Cloudflare from this repo: every push to `main` runs `npm run build` and then `npm run release`, which applies pending migrations, deploys and, the first time, creates the `CLIENT_KEY_SALT` secret with a random value.

To deploy your own copy, use your `database_id` and domain in `apps/api/wrangler.jsonc`, and then:

```bash
cd apps/api
npx wrangler login
npx wrangler d1 create calendary           # prints the database_id
cd ../..
npm run build
npm run release
npm run db:seed:remote                     # optional: demo events
```

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/events` | Upcoming events |
| `POST` | `/api/events` | Create event → event + one-time manage token |
| `GET` | `/api/events/:slug` | Public event detail |
| `POST` | `/api/events/:slug/rsvps` | Submit / update RSVP |
| `GET` | `/api/events/:slug/rsvps/mine` | Caller's RSVP |
| `GET` | `/api/events/:slug/rsvps/summary` | Public counters |
| `GET` | `/api/events/:slug/rsvps` 🔒 | Full RSVP list (Bearer manage token) |
| `GET/POST` | `/api/events/:slug/wishes` | List / post wishes |
| `DELETE` | `/api/events/:slug/wishes/:id` 🔒 | Moderate wish |
| `GET/POST` | `/api/events/:slug/songs` | List / suggest songs |
| `GET` | `/api/events/:slug/songs/votes/mine` | Songs the caller voted for |
| `POST` | `/api/events/:slug/songs/:id/votes` | Vote a song |
| `DELETE` | `/api/events/:slug/songs/:id` 🔒 | Moderate song |

Errors are always `{ "error": { "code": "...", ... } }` with stable codes (`invalid_input`, `rate_limited`, `already_voted`, `event_not_found`, `invalid_manage_token`, …) so the client can localize them.
