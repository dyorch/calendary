import type { SongDto } from "@calendary/shared";

/** Same order as the API: most voted first, then the oldest suggestion. */
export function sortSongs(songs: SongDto[]): SongDto[] {
  return [...songs].sort((a, b) => b.votes - a.votes || a.createdAt.localeCompare(b.createdAt));
}
