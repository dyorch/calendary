import { z } from "zod";
import { honeypot, line, optionalParagraph } from "./fields";

export const rsvpSchema = z.object({
  name: line(60),
  attending: z.boolean(),
  guests: z.number().int().min(0).max(10).default(0),
  message: optionalParagraph(300),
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
