import type { SongData, SongDto } from "@calendary/shared";
import { LIST_LIMITS, RATE_LIMITS } from "../../core/config";
import { ApiError, notFound } from "../../core/errors";
import { enforceWindow } from "../../core/rate-limit";
import { toSongDto } from "./playlist.mapper";
import type { PlaylistRepository } from "./playlist.repository";

export class PlaylistService {
  constructor(private readonly songs: PlaylistRepository) {}

  async suggest(eventId: number, clientKey: string, input: SongData): Promise<SongDto> {
    await enforceWindow(RATE_LIMITS.songsPerEvent, (since) =>
      this.songs.creationTimesSince(eventId, clientKey, since),
    );
    const row = await this.songs.insert(
      eventId,
      clientKey,
      input.title,
      input.artist ?? null,
      input.suggestedBy ?? null,
    );
    return toSongDto({ ...row, votes: 0 });
  }

  async list(eventId: number): Promise<SongDto[]> {
    const rows = await this.songs.listWithVotes(eventId, LIST_LIMITS.songs);
    return rows.map(toSongDto);
  }

  /** Ids of the songs this client has already voted for. */
  votedBy(eventId: number, voterKey: string): Promise<number[]> {
    return this.songs.votedSongIds(eventId, voterKey);
  }

  /** One vote per client per song, enforced by the composite primary key. */
  async vote(eventId: number, songId: number, voterKey: string): Promise<SongDto> {
    const song = await this.songs.findInEvent(eventId, songId);
    if (!song) throw notFound("song_not_found");

    const added = await this.songs.addVote(songId, voterKey);
    if (!added) throw new ApiError(409, "already_voted");

    const votes = await this.songs.countVotes(songId);
    return toSongDto({ ...song, votes });
  }

  async remove(eventId: number, songId: number): Promise<void> {
    const deleted = await this.songs.delete(eventId, songId);
    if (!deleted) throw notFound("song_not_found");
  }
}
