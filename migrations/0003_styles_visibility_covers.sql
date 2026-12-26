-- Look of the page, who can find it, and its cover photo.
-- Allowed styles and visibilities are validated by the API (see @calendary/shared).

ALTER TABLE events ADD COLUMN style TEXT NOT NULL DEFAULT 'playful';
ALTER TABLE events ADD COLUMN color TEXT NOT NULL DEFAULT '#D91E6E';
-- Private unless the creator says otherwise: only people with the link find it.
ALTER TABLE events ADD COLUMN visibility TEXT NOT NULL DEFAULT 'private';
-- Random id of the object in the covers bucket, or NULL to show the drawing.
ALTER TABLE events ADD COLUMN cover_id TEXT;

CREATE INDEX idx_events_visibility_starts_at ON events (visibility, starts_at);

-- Current events take the style their type suggests.
UPDATE events SET style = 'elegant', color = '#1F3B30' WHERE type = 'wedding';
UPDATE events SET style = 'elegant', color = '#5A1B3C' WHERE type IN ('quinceanera', 'anniversary');
UPDATE events SET style = 'sweet', color = '#1F7F5C' WHERE type = 'baby_shower';
UPDATE events SET style = 'sweet', color = '#2346D1' WHERE type = 'baptism';
UPDATE events SET style = 'playful', color = '#12707F' WHERE type = 'graduation';
UPDATE events SET style = 'night', color = '#FFA63D' WHERE type = 'farewell';
UPDATE events SET style = 'casual', color = '#B5452C' WHERE type = 'general';

-- The demo events are the only ones meant to be listed.
UPDATE events SET visibility = 'public' WHERE creator_key LIKE 'seed:%';
