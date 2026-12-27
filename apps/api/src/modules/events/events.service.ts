import {
  EVENT_TYPE_CONFIG,
  suggestedColor,
  type CreateEventData,
  type CreateEventResult,
  type EventDto,
  type EventSummaryDto,
  type EventVisibility,
} from "@calendary/shared";
import { DEMO_EVENTS, LIST_LIMITS, RATE_LIMITS } from "../../core/config";
import { generateToken, randomSuffix, sha256Hex } from "../../core/crypto";
import { notFound } from "../../core/errors";
import { enforceWindow } from "../../core/rate-limit";
import { daysFromNowIso, nowIso } from "../../core/time";
import type { CoverStore } from "../covers/cover.store";
import { toEventDto, toEventSummaryDto } from "./events.mapper";
import type { EventRepository, EventRow } from "./events.repository";

/** Private events rely on an address nobody can guess from the title. */
const PRIVATE_SUFFIX_LENGTH = 10;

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
  constructor(
    private readonly events: EventRepository,
    private readonly covers: CoverStore,
  ) {}

  async create(input: CreateEventData, creatorKey: string): Promise<CreateEventResult> {
    await enforceWindow(RATE_LIMITS.eventCreation, (since) =>
      this.events.creationTimesSince(creatorKey, since),
    );

    const style = input.style ?? EVENT_TYPE_CONFIG[input.type].style;
    const manageToken = generateToken();
    const row = await this.events.insert({
      slug: await this.uniqueSlug(input.title, input.visibility),
      type: input.type,
      style,
      color: input.color ?? suggestedColor(input.type, style),
      visibility: input.visibility,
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
    const rows = await this.events.listUpcomingPublic(nowIso(), LIST_LIMITS.upcomingEvents);
    return rows.map(toEventSummaryDto);
  }

  /** Runs every day; see `scheduled` in index.ts. */
  renewDemos(): Promise<number> {
    const { creatorKeyPrefix, renewDaysBefore, moveForwardDays } = DEMO_EVENTS;
    return this.events.moveForward(creatorKeyPrefix, daysFromNowIso(renewDaysBefore), moveForwardDays);
  }

  async setVisibility(event: EventRow, visibility: EventVisibility): Promise<EventDto> {
    await this.events.setVisibility(event.id, visibility);
    return toEventDto({ ...event, visibility });
  }

  /** Stores the photo first, so the event never points at a missing one. */
  async setCover(event: EventRow, photo: ArrayBuffer): Promise<EventDto> {
    const coverId = await this.covers.save(photo);
    await this.events.setCover(event.id, coverId);
    if (event.cover_id) await this.covers.delete(event.cover_id);
    return toEventDto({ ...event, cover_id: coverId });
  }

  async removeCover(event: EventRow): Promise<EventDto> {
    await this.events.setCover(event.id, null);
    if (event.cover_id) await this.covers.delete(event.cover_id);
    return toEventDto({ ...event, cover_id: null });
  }

  private async uniqueSlug(title: string, visibility: EventVisibility): Promise<string> {
    const base = slugify(title);
    if (visibility === "private") return `${base}-${randomSuffix(PRIVATE_SUFFIX_LENGTH)}`;
    if (!(await this.events.slugExists(base))) return base;
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = `${base}-${randomSuffix()}`;
      if (!(await this.events.slugExists(candidate))) return candidate;
    }
    return `${base}-${randomSuffix(8)}`;
  }
}
