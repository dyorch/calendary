/** Mirrors the `rsvps` table. Never crosses the HTTP boundary: see rsvps.mapper. */
export interface RsvpRow {
  id: number;
  event_id: number;
  client_key: string;
  name: string;
  attending: number;
  guests: number;
  message: string | null;
  created_at: string;
}

export interface RsvpSummaryRow {
  attending_count: number;
  total_guests: number;
  not_attending_count: number;
}

export interface RsvpRecord {
  name: string;
  attending: number;
  guests: number;
  message: string | null;
}

export class RsvpRepository {
  constructor(private readonly db: D1Database) {}

  /** One RSVP per client per event: a repeat submission updates in place. */
  async upsert(eventId: number, clientKey: string, record: RsvpRecord): Promise<RsvpRow> {
    const row = await this.db
      .prepare(
        `INSERT INTO rsvps (event_id, client_key, name, attending, guests, message)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (event_id, client_key) DO UPDATE SET
           name = excluded.name,
           attending = excluded.attending,
           guests = excluded.guests,
           message = excluded.message
         RETURNING *`,
      )
      .bind(eventId, clientKey, record.name, record.attending, record.guests, record.message)
      .first<RsvpRow>();
    if (!row) throw new Error("rsvp upsert returned no row");
    return row;
  }

  findByClient(eventId: number, clientKey: string): Promise<RsvpRow | null> {
    return this.db
      .prepare("SELECT * FROM rsvps WHERE event_id = ? AND client_key = ?")
      .bind(eventId, clientKey)
      .first<RsvpRow>();
  }

  async listByEvent(eventId: number): Promise<RsvpRow[]> {
    const { results } = await this.db
      .prepare("SELECT * FROM rsvps WHERE event_id = ? ORDER BY created_at DESC")
      .bind(eventId)
      .all<RsvpRow>();
    return results;
  }

  async summary(eventId: number): Promise<RsvpSummaryRow> {
    const row = await this.db
      .prepare(
        `SELECT
           COALESCE(SUM(attending), 0) AS attending_count,
           COALESCE(SUM(CASE WHEN attending = 1 THEN guests ELSE 0 END), 0) AS total_guests,
           COALESCE(SUM(1 - attending), 0) AS not_attending_count
         FROM rsvps WHERE event_id = ?`,
      )
      .bind(eventId)
      .first<RsvpSummaryRow>();
    return row ?? { attending_count: 0, total_guests: 0, not_attending_count: 0 };
  }
}
