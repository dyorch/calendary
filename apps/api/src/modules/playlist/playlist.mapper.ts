// snake_case rows → camelCase DTOs. client_key never leaves here.

import type { SongDto } from "@calendary/shared";
import type { SongWithVotesRow } from "./playlist.repository";

export function toSongDto(row: SongWithVotesRow): SongDto {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    suggestedBy: row.suggested_by,
    votes: row.votes,
    createdAt: row.created_at,
  };
}
