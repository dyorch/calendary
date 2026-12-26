-- Songs added with a Spotify link play on the page; the rest are just a name.

ALTER TABLE songs ADD COLUMN spotify_id TEXT;
ALTER TABLE songs ADD COLUMN image_url TEXT;

CREATE UNIQUE INDEX idx_songs_event_spotify ON songs (event_id, spotify_id)
WHERE spotify_id IS NOT NULL;
