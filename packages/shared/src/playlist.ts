import { z } from "zod";
import { honeypot, line, optionalLine } from "./fields";

export const songSchema = z.object({
  title: line(120),
  artist: optionalLine(80),
  suggestedBy: optionalLine(60),
  website: honeypot,
});

export type SongInput = z.input<typeof songSchema>;
export type SongData = z.output<typeof songSchema>;

export interface SongDto {
  id: number;
  title: string;
  artist: string | null;
  suggestedBy: string | null;
  votes: number;
  votedByMe: boolean;
  createdAt: string;
}
