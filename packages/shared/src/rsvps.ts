import { z } from "zod";
import { honeypot, line, optionalParagraph } from "./fields";

export const RSVP_LIMITS = { name: 60, message: 300, guests: 10 } as const;

export const rsvpSchema = z.object({
  name: line(RSVP_LIMITS.name),
  attending: z.boolean(),
  guests: z.number().int().min(0).max(RSVP_LIMITS.guests).default(0),
  message: optionalParagraph(RSVP_LIMITS.message),
  website: honeypot,
});

export type RsvpInput = z.input<typeof rsvpSchema>;
export type RsvpData = z.output<typeof rsvpSchema>;

export interface RsvpDto {
  id: number;
  name: string;
  attending: boolean;
  guests: number;
  message: string | null;
  createdAt: string;
}

export interface RsvpSummaryDto {
  attendingCount: number;
  totalGuests: number;
  notAttendingCount: number;
}
