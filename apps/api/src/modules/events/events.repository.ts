import type { EventStyle, EventType, EventVisibility } from "@calendary/shared";

/** Mirrors the `events` table. Never crosses the HTTP boundary: see events.mapper. */
export interface EventRow {
  id: number;
  slug: string;
  type: EventType;
  style: EventStyle;
  color: string;
  visibility: EventVisibility;
  title: string;
  host_name: string;
  description: string | null;
  starts_at: string;
  venue: string | null;
  address: string | null;
  maps_url: string | null;
  dress_code: string | null;
  manage_token_hash: string;
  creator_key: string;
  cover_id: string | null;
  created_at: string;
}

export interface NewEventRecord {
  slug: string;
  type: EventType;
  style: EventStyle;
  color: string;
  visibility: EventVisibility;
  title: string;
  host_name: string;
  description: string | null;
  starts_at: string;
  venue: string | null;
  address: string | null;
  maps_url: string | null;
  dress_code: string | null;
  manage_token_hash: string;
  creator_key: string;
}

export class EventRepository {
  constructor(private readonly db: D1Database) {}

  async insert(record: NewEventRecord): Promise<EventRow> {
    const row = await this.db
      .prepare(
        `INSERT INTO events (slug, type, style, color, visibility, title, host_name, description,
                             starts_at, venue, address, maps_url, dress_code,
                             manage_token_hash, creator_key)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         RETURNING *`,
      )
      .bind(
        record.slug,
        record.type,
        record.style,
        record.color,
        record.visibility,
        record.title,
        record.host_name,
        record.description,
        record.starts_at,
        record.venue,
        record.address,
        record.maps_url,
        record.dress_code,
        record.manage_token_hash,
        record.creator_key,
      )
      .first<EventRow>();
    if (!row) throw new Error("event insert returned no row");
    return row;
  }

  findBySlug(slug: string): Promise<EventRow | null> {
    return this.db.prepare("SELECT * FROM events WHERE slug = ?").bind(slug).first<EventRow>();
  }

  async slugExists(slug: string): Promise<boolean> {
    const row = await this.db
      .prepare("SELECT 1 AS present FROM events WHERE slug = ?")
      .bind(slug)
      .first<{ present: number }>();
    return row !== null;
  }

  async setVisibility(id: number, visibility: EventVisibility): Promise<void> {
    await this.db.prepare("UPDATE events SET visibility = ? WHERE id = ?").bind(visibility, id).run();
  }

  async setCover(id: number, coverId: string | null): Promise<void> {
    await this.db.prepare("UPDATE events SET cover_id = ? WHERE id = ?").bind(coverId, id).run();
  }

  async listUpcomingPublic(nowIso: string, limit: number): Promise<EventRow[]> {
    const { results } = await this.db
      .prepare(
        `SELECT * FROM events
         WHERE visibility = 'public' AND starts_at >= ?
         ORDER BY starts_at ASC LIMIT ?`,
      )
      .bind(nowIso, limit)
      .all<EventRow>();
    return results;
  }

  /** Returns how many events moved. */
  async moveForward(creatorKeyPrefix: string, startingBeforeIso: string, days: number): Promise<number> {
    const { meta } = await this.db
      .prepare(
        `UPDATE events SET starts_at = strftime('%Y-%m-%dT%H:%M:%fZ', starts_at, ?)
         WHERE creator_key LIKE ? AND starts_at < ?`,
      )
      .bind(`+${days} days`, `${creatorKeyPrefix}%`, startingBeforeIso)
      .run();
    return meta.changes;
  }

  /** Creation timestamps for this client inside the window, oldest first. */
  async creationTimesSince(creatorKey: string, sinceIso: string): Promise<string[]> {
    const { results } = await this.db
      .prepare(
        `SELECT created_at FROM events
         WHERE creator_key = ? AND created_at > ?
         ORDER BY created_at ASC`,
      )
      .bind(creatorKey, sinceIso)
      .all<{ created_at: string }>();
    return results.map((r) => r.created_at);
  }
}
