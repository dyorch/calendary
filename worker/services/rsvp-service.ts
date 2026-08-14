import type { RsvpDto, RsvpInput, RsvpSummaryDto } from "../../shared/types";
import type { RsvpRepository } from "../repositories/rsvp-repository";
import { toRsvpDto, toRsvpSummaryDto } from "./mappers";

export class RsvpService {
  constructor(private readonly rsvps: RsvpRepository) {}

  /** Idempotent per client: repeating the form updates the previous answer. */
  async submit(eventId: number, clientKey: string, input: RsvpInput): Promise<RsvpDto> {
    const row = await this.rsvps.upsert(eventId, clientKey, {
      name: input.name,
      attending: input.attending ? 1 : 0,
      guests: input.attending ? (input.guests ?? 0) : 0,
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
