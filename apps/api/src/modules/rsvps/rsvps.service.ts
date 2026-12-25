import type { RsvpData, RsvpDto, RsvpSummaryDto } from "@calendary/shared";
import { toRsvpDto, toRsvpSummaryDto } from "./rsvps.mapper";
import type { RsvpRepository } from "./rsvps.repository";

export class RsvpService {
  constructor(private readonly rsvps: RsvpRepository) {}

  /** Idempotent per client: repeating the form updates the previous answer. */
  async submit(eventId: number, clientKey: string, input: RsvpData): Promise<RsvpDto> {
    const row = await this.rsvps.upsert(eventId, clientKey, {
      name: input.name,
      attending: input.attending ? 1 : 0,
      guests: input.attending ? input.guests : 0,
      message: input.message ?? null,
    });
    return toRsvpDto(row);
  }

  async mine(eventId: number, clientKey: string): Promise<RsvpDto | null> {
    const row = await this.rsvps.findByClient(eventId, clientKey);
    return row ? toRsvpDto(row) : null;
  }

  async summary(eventId: number): Promise<RsvpSummaryDto> {
    return toRsvpSummaryDto(await this.rsvps.summary(eventId));
  }

  async listForManager(eventId: number): Promise<RsvpDto[]> {
    const rows = await this.rsvps.listByEvent(eventId);
    return rows.map(toRsvpDto);
  }
}
