-- Schema for the event pages platform.
-- Conventions: snake_case everywhere, timestamps stored as UTC ISO-8601 text.

CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  host_name TEXT NOT NULL,
  description TEXT,
  starts_at TEXT NOT NULL,
  venue TEXT,
  address TEXT,
  maps_url TEXT,
  dress_code TEXT,
  manage_token_hash TEXT NOT NULL,
  creator_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX idx_events_creator_created ON events (creator_key, created_at);
CREATE INDEX idx_events_starts_at ON events (starts_at);

CREATE TABLE rsvps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL REFERENCES events (id) ON DELETE CASCADE,
  client_key TEXT NOT NULL,
  name TEXT NOT NULL,
  attending INTEGER NOT NULL CHECK (attending IN (0, 1)),
  guests INTEGER NOT NULL DEFAULT 0 CHECK (guests BETWEEN 0 AND 10),
  message TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (event_id, client_key)
);

CREATE TABLE wishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL REFERENCES events (id) ON DELETE CASCADE,
  client_key TEXT NOT NULL,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX idx_wishes_event_client_created ON wishes (event_id, client_key, created_at);

CREATE TABLE songs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL REFERENCES events (id) ON DELETE CASCADE,
  client_key TEXT NOT NULL,
  title TEXT NOT NULL,
  artist TEXT,
  suggested_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX idx_songs_event_client_created ON songs (event_id, client_key, created_at);

CREATE TABLE song_votes (
  song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
  voter_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (song_id, voter_key)
);
