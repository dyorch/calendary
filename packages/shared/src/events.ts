import { z } from "zod";
import { EVENT_TYPES, type EventType } from "./event-types";
import { dateString, honeypot, line, optionalHttpUrl, optionalLine, optionalParagraph } from "./fields";

export const createEventSchema = z.object({
  type: z.enum(EVENT_TYPES).default("general"),
  title: line(80),
  hostName: line(60),
  description: optionalParagraph(600),
  startsAt: dateString(),
  venue: optionalLine(80),
  address: optionalLine(160),
  mapsUrl: optionalHttpUrl(300),
  dressCode: optionalLine(40),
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
