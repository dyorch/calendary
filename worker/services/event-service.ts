import type { CreateEventInput, CreateEventResult, EventDto, EventSummaryDto } from "../../shared/types";
import { RATE_LIMITS, LIST_LIMITS } from "../config";
import { generateToken, randomSuffix, sha256Hex } from "../lib/crypto";
import { notFound } from "../lib/errors";
import { nowIso } from "../lib/time";
import type { EventRepository } from "../repositories/event-repository";
import type { EventRow } from "../repositories/rows";
import { toEventDto, toEventSummaryDto } from "./mappers";
import { enforceWindow } from "./rate-limit";

function slugify(title: string): string {
  const base = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  return base || "event";
}

export class EventService {
  constructor(private readonly events: EventRepository) {}

  async create(input: CreateEventInput, creatorKey: string): Promise<CreateEventResult> {
    await enforceWindow(RATE_LIMITS.eventCreation, (since) =>
      this.events.creationTimesSince(creatorKey, since),
    );

    const manageToken = generateToken();
    const row = await this.events.insert({
      slug: await this.uniqueSlug(input.title),
      title: input.title,
      host_name: input.hostName,
      description: input.description ?? null,
      starts_at: new Date(Date.parse(input.startsAt)).toISOString(),
      venue: input.venue ?? null,
      address: input.address ?? null,
      maps_url: input.mapsUrl ?? null,
      dress_code: input.dressCode ?? null,
      manage_token_hash: await sha256Hex(manageToken),
      creator_key: creatorKey,
    });

    return { event: toEventDto(row), manageToken };
  }

  async getBySlug(slug: string): Promise<EventDto> {
    return toEventDto(await this.requireRow(slug));
  }

  async requireRow(slug: string): Promise<EventRow> {
    const row = await this.events.findBySlug(slug);
    if (!row) throw notFound("event_not_found");
    return row;
  }

  async listUpcoming(): Promise<EventSummaryDto[]> {
    const rows = await this.events.listUpcoming(nowIso(), LIST_LIMITS.upcomingEvents);
    return rows.map(toEventSummaryDto);
  }

  private async uniqueSlug(title: string): Promise<string> {
    const base = slugify(title);
    if (!(await this.events.slugExists(base))) return base;
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = `${base}-${randomSuffix()}`;
      if (!(await this.events.slugExists(candidate))) return candidate;
    }
    return `${base}-${randomSuffix(8)}`;
  }
}
