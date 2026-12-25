import { z } from "zod";
import { EVENT_TYPES, type EventType } from "./event-types";
import { dateString, honeypot, line, optionalHttpUrl, optionalLine, optionalParagraph } from "./fields";

/** Maximum lengths, used by the schema and by the form inputs. */
export const EVENT_LIMITS = {
  title: 80,
  hostName: 60,
  description: 600,
  venue: 80,
  address: 160,
  mapsUrl: 300,
  dressCode: 40,
} as const;

export const createEventSchema = z.object({
  type: z.enum(EVENT_TYPES).default("general"),
  title: line(EVENT_LIMITS.title),
  hostName: line(EVENT_LIMITS.hostName),
  description: optionalParagraph(EVENT_LIMITS.description),
  startsAt: dateString(),
  venue: optionalLine(EVENT_LIMITS.venue),
  address: optionalLine(EVENT_LIMITS.address),
  mapsUrl: optionalHttpUrl(EVENT_LIMITS.mapsUrl),
  dressCode: optionalLine(EVENT_LIMITS.dressCode),
  website: honeypot,
});

/** What the client sends. */
export type CreateEventInput = z.input<typeof createEventSchema>;
/** What the services receive once the body has been validated and normalized. */
export type CreateEventData = z.output<typeof createEventSchema>;

export interface EventDto {
  slug: string;
  type: EventType;
  title: string;
  hostName: string;
  description: string | null;
  startsAt: string;
  venue: string | null;
  address: string | null;
  mapsUrl: string | null;
  dressCode: string | null;
  createdAt: string;
}

export interface EventSummaryDto {
  slug: string;
  type: EventType;
  title: string;
  hostName: string;
  startsAt: string;
  venue: string | null;
  dressCode: string | null;
}

export interface CreateEventResult {
  event: EventDto;
  /** Shown exactly once; only its hash is stored. */
  manageToken: string;
}
