# Calendary

**Every celebration deserves a page.**

Calendary is a full-stack event pages platform running entirely on Cloudflare's edge. Anyone can publish an event — no sign-up — and share a page with a live countdown, RSVPs, a wish wall and a collaborative playlist. Creators get a one-time manage link to see confirmations and moderate content.

| Home | Event page (noir mood) |
| --- | --- |
| ![Home](docs/screenshots/home-desktop.png) | ![Event](docs/screenshots/event-desktop.png) |

## Features

- **Public event pages** at `/e/:slug` with a live countdown that turns into a confetti celebration when the moment arrives.
- **RSVPs** — one per client per event (enforced by a `UNIQUE` constraint; resubmitting updates in place), with public attendance counters.
- **Wish wall** — guests leave public wishes for the host.
- **Collaborative playlist** — guests suggest songs and vote; one vote per client per song, enforced by a composite primary key.
- **Creator manage page** — a token shown exactly once at creation (only its SHA-256 hash is stored) unlocks the RSVP list and moderation (delete wishes/songs).
- **i18n** — Spanish and English UI with browser-language detection and a manual switcher; API errors are stable codes translated client-side.
- **Adaptive design** — an editorial "paper" theme by default; events with a black dress code switch the page to a "noir" mood.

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
    B -->|static assets| A[Workers Assets · web/dist]
    W --> S[Services · rules + mappers]
    S --> R[Repositories · prepared SQL]
    R --> D[(Cloudflare D1)]
```

Layered worker, one direction of dependencies: **routes** (thin HTTP handlers) → **services** (business rules, rate limits, snake_case ↔ camelCase mappers) → **repositories** (the only layer that touches D1). The API speaks camelCase; the database stays snake_case; `worker/services/mappers.ts` is the single crossing point. Shared request/response contracts live in `shared/types.ts` and are imported by both the worker and the SPA.

```
├── migrations/          # versioned D1 schema
├── shared/types.ts      # API contracts (camelCase) shared worker ↔ web
├── worker/
│   ├── routes/          # HTTP layer
│   ├── services/        # business logic, abuse limits, DTO mappers
│   ├── repositories/    # D1 access (snake_case rows)
│   ├── middleware/      # client key derivation
│   └── lib/             # validation, errors, crypto, time
├── web/                 # React + Vite SPA
│   └── src/
│       ├── design/      # tokens + UI primitives (paper / noir moods)
│       ├── i18n/        # es / en locales
│       ├── pages/       # Home, Event, Manage
│       └── components/  # Countdown, RSVP, WishWall, Playlist, Confetti
└── tests/               # integration suite: real worker + real D1
```

## Stack

Cloudflare **Workers** + **Hono** + **D1** · **React 19** + **Vite** + **TypeScript** (strict) · **i18next** · **Vitest** with `@cloudflare/vitest-pool-workers` (tests run inside the Workers runtime against a real local D1 with migrations applied).

## Local development

```bash
npm install
cp .dev.vars.example .dev.vars     # set any CLIENT_KEY_SALT value
npm run db:migrate                 # apply migrations to the local D1
npm run db:seed                    # optional: demo event + manage URL
npm run dev                        # build SPA + wrangler dev on :8787
```

For frontend iteration with hot reload, run `npm run dev:web` (Vite on :5173, proxying `/api` to :8787) alongside `wrangler dev`.

```bash
npm test          # 26 integration tests against D1
npm run typecheck # worker + web, strict mode
```

## Deploy

```bash
npx wrangler login
npx wrangler d1 create hb-calendary        # paste database_id into wrangler.jsonc
npm run db:migrate:remote
npx wrangler secret put CLIENT_KEY_SALT    # any long random string
npm run deploy
npm run db:seed:remote                     # optional: demo event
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
| `POST` | `/api/events/:slug/songs/:id/votes` | Vote a song |
| `DELETE` | `/api/events/:slug/songs/:id` 🔒 | Moderate song |

Errors are always `{ "error": { "code": "...", ... } }` with stable codes (`invalid_input`, `rate_limited`, `already_voted`, `event_not_found`, `invalid_manage_token`, …) so the client can localize them.
