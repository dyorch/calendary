/** Mirrors the `wishes` table. Never crosses the HTTP boundary: see wishes.mapper. */
export interface WishRow {
  id: number;
  event_id: number;
  client_key: string;
  name: string;
  message: string;
  created_at: string;
}

export class WishRepository {
  constructor(private readonly db: D1Database) {}

  async insert(eventId: number, clientKey: string, name: string, message: string): Promise<WishRow> {
    const row = await this.db
      .prepare(
        `INSERT INTO wishes (event_id, client_key, name, message)
         VALUES (?, ?, ?, ?) RETURNING *`,
      )
      .bind(eventId, clientKey, name, message)
      .first<WishRow>();
    if (!row) throw new Error("wish insert returned no row");
    return row;
  }

  async listByEvent(eventId: number, limit: number): Promise<WishRow[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM wishes WHERE event_id = ? ORDER BY created_at DESC, id DESC LIMIT ?")
      .bind(eventId, limit)
      .all<WishRow>();
    return results;
  }

  /** Creation timestamps for this client inside the window, oldest first. */
  async creationTimesSince(eventId: number, clientKey: string, sinceIso: string): Promise<string[]> {
    const { results } = await this.db
      .prepare(
        `SELECT created_at FROM wishes
         WHERE event_id = ? AND client_key = ? AND created_at > ?
         ORDER BY created_at ASC`,
      )
      .bind(eventId, clientKey, sinceIso)
      .all<{ created_at: string }>();
    return results.map((r) => r.created_at);
  }

  async delete(eventId: number, wishId: number): Promise<boolean> {
    const result = await this.db
      .prepare("DELETE FROM wishes WHERE id = ? AND event_id = ?")
      .bind(wishId, eventId)
      .run();
    return result.meta.changes > 0;
  }
}
