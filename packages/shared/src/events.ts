import { z } from "zod";
import { EVENT_TYPES, type EventType } from "./event-types";
import {
  dateString,
  hexColor,
  honeypot,
  line,
  optionalHttpUrl,
  optionalLine,
  optionalParagraph,
} from "./fields";
import { EVENT_STYLES, EVENT_VISIBILITIES, type EventStyle, type EventVisibility } from "./styles";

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
  /** Without a style or a color, the page takes the ones its type suggests. */
  style: z.enum(EVENT_STYLES).optional(),
  color: hexColor().optional(),
  visibility: z.enum(EVENT_VISIBILITIES).default("private"),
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

/** The only thing about a published event its creator can change, besides the cover. */
export const updateEventSchema = z.object({ visibility: z.enum(EVENT_VISIBILITIES) });

export type UpdateEventInput = z.input<typeof updateEventSchema>;

/** What the client sends. */
export type CreateEventInput = z.input<typeof createEventSchema>;
/** What the services receive once the body has been validated and normalized. */
export type CreateEventData = z.output<typeof createEventSchema>;

export interface EventDto {
  slug: string;
  type: EventType;
  style: EventStyle;
  color: string;
  visibility: EventVisibility;
  /** Path of the cover photo, or null to show the drawing of the style. */
  coverUrl: string | null;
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
  style: EventStyle;
  color: string;
  coverUrl: string | null;
  title: string;
  hostName: string;
  startsAt: string;
  venue: string | null;
}

export interface CreateEventResult {
  event: EventDto;
  /** Shown exactly once; only its hash is stored. */
  manageToken: string;
}
