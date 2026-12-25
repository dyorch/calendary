import { z } from "zod";
import { honeypot, line, optionalLine } from "./fields";

export const SONG_LIMITS = { title: 120, artist: 80, suggestedBy: 60 } as const;

export const songSchema = z.object({
  title: line(SONG_LIMITS.title),
  artist: optionalLine(SONG_LIMITS.artist),
  suggestedBy: optionalLine(SONG_LIMITS.suggestedBy),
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
