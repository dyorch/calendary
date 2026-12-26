/** Mirrors the `songs` table. Never crosses the HTTP boundary: see playlist.mapper. */
export interface SongRow {
  id: number;
  event_id: number;
  client_key: string;
  title: string;
  artist: string | null;
  suggested_by: string | null;
  spotify_id: string | null;
  image_url: string | null;
  created_at: string;
}

export interface SongWithVotesRow extends SongRow {
  votes: number;
}

export interface NewSongRecord {
  event_id: number;
  client_key: string;
  title: string;
  artist: string | null;
  suggested_by: string | null;
  spotify_id: string | null;
  image_url: string | null;
}

export class PlaylistRepository {
  constructor(private readonly db: D1Database) {}

  /** Returns null when the event already has that Spotify track (unique index). */
  insert(record: NewSongRecord): Promise<SongRow | null> {
    return this.db
      .prepare(
        `INSERT INTO songs (event_id, client_key, title, artist, suggested_by, spotify_id, image_url)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT DO NOTHING
         RETURNING *`,
      )
      .bind(
        record.event_id,
        record.client_key,
        record.title,
        record.artist,
        record.suggested_by,
        record.spotify_id,
        record.image_url,
      )
      .first<SongRow>();
  }

  async hasTrack(eventId: number, spotifyId: string): Promise<boolean> {
    const row = await this.db
      .prepare("SELECT 1 AS present FROM songs WHERE event_id = ? AND spotify_id = ?")
      .bind(eventId, spotifyId)
      .first<{ present: number }>();
    return row !== null;
  }

  async listWithVotes(eventId: number, limit: number): Promise<SongWithVotesRow[]> {
    const { results } = await this.db
      .prepare(
        `SELECT s.*, COUNT(v.voter_key) AS votes
         FROM songs s
         LEFT JOIN song_votes v ON v.song_id = s.id
         WHERE s.event_id = ?
         GROUP BY s.id
         ORDER BY votes DESC, s.created_at ASC
         LIMIT ?`,
      )
      .bind(eventId, limit)
      .all<SongWithVotesRow>();
    return results;
  }

  async votedSongIds(eventId: number, voterKey: string): Promise<number[]> {
    const { results } = await this.db
      .prepare(
        `SELECT v.song_id FROM song_votes v
         JOIN songs s ON s.id = v.song_id
         WHERE s.event_id = ? AND v.voter_key = ?`,
      )
      .bind(eventId, voterKey)
      .all<{ song_id: number }>();
    return results.map((r) => r.song_id);
  }

  findInEvent(eventId: number, songId: number): Promise<SongRow | null> {
    return this.db
      .prepare("SELECT * FROM songs WHERE id = ? AND event_id = ?")
      .bind(songId, eventId)
      .first<SongRow>();
  }

  /** Returns false when this voter already voted for the song (composite PK). */
  async addVote(songId: number, voterKey: string): Promise<boolean> {
    const result = await this.db
      .prepare("INSERT OR IGNORE INTO song_votes (song_id, voter_key) VALUES (?, ?)")
      .bind(songId, voterKey)
      .run();
    return result.meta.changes > 0;
  }

  async countVotes(songId: number): Promise<number> {
    const row = await this.db
      .prepare("SELECT COUNT(*) AS votes FROM song_votes WHERE song_id = ?")
      .bind(songId)
      .first<{ votes: number }>();
    return row?.votes ?? 0;
  }

  /** Creation timestamps for this client inside the window, oldest first. */
  async creationTimesSince(eventId: number, clientKey: string, sinceIso: string): Promise<string[]> {
    const { results } = await this.db
      .prepare(
        `SELECT created_at FROM songs
         WHERE event_id = ? AND client_key = ? AND created_at > ?
         ORDER BY created_at ASC`,
      )
      .bind(eventId, clientKey, sinceIso)
      .all<{ created_at: string }>();
    return results.map((r) => r.created_at);
  }

  async delete(eventId: number, songId: number): Promise<boolean> {
    const result = await this.db
      .prepare("DELETE FROM songs WHERE id = ? AND event_id = ?")
      .bind(songId, eventId)
      .run();
    return result.meta.changes > 0;
  }
}
