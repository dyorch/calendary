import { z } from "zod";
import { honeypot, optionalLine } from "./fields";
import { parseSpotifyTrackId } from "./spotify";

export const SONG_LIMITS = { title: 120, artist: 80, suggestedBy: 60, spotifyUrl: 300 } as const;

/**
 * A song is either a Spotify link, whose title comes from Spotify, or a title
 * written by hand.
 */
export const songSchema = z
  .object({
    spotifyUrl: optionalLine(SONG_LIMITS.spotifyUrl).refine(
      (v) => v === undefined || parseSpotifyTrackId(v) !== null,
    ),
    title: optionalLine(SONG_LIMITS.title),
    artist: optionalLine(SONG_LIMITS.artist),
    suggestedBy: optionalLine(SONG_LIMITS.suggestedBy),
    website: honeypot,
  })
  .superRefine((song, ctx) => {
    if (song.spotifyUrl !== undefined || song.title !== undefined) return;
    // Same issue an empty required field raises, so forms show the same message.
    ctx.addIssue({ code: "too_small", origin: "string", minimum: 1, inclusive: true, path: ["title"] });
  });

export type SongInput = z.input<typeof songSchema>;
export type SongData = z.output<typeof songSchema>;

export interface SongDto {
  id: number;
  title: string;
  artist: string | null;
  suggestedBy: string | null;
  /** Null when the song was added by name: it is listed, but it cannot play. */
  spotifyId: string | null;
  imageUrl: string | null;
  votes: number;
  createdAt: string;
}
