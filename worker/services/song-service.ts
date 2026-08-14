import type { SongDto, SongInput } from "../../shared/types";
import { LIST_LIMITS, RATE_LIMITS } from "../config";
import { ApiError, notFound } from "../lib/errors";
import type { SongRepository } from "../repositories/song-repository";
import { toSongDto } from "./mappers";
import { enforceWindow } from "./rate-limit";

export class SongService {
  constructor(private readonly songs: SongRepository) {}

  async suggest(eventId: number, clientKey: string, input: SongInput): Promise<SongDto> {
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
    return toSongDto({ ...row, votes: 0, voted_by_me: 0 });
  }

  async list(eventId: number, voterKey: string): Promise<SongDto[]> {
    const rows = await this.songs.listWithVotes(eventId, voterKey, LIST_LIMITS.songs);
    return rows.map(toSongDto);
  }

  /** One vote per client per song, enforced by the composite primary key. */
  async vote(eventId: number, songId: number, voterKey: string): Promise<SongDto> {
    const song = await this.songs.findInEvent(eventId, songId);
    if (!song) throw notFound("song_not_found");

    const added = await this.songs.addVote(songId, voterKey);
    if (!added) throw new ApiError(409, "already_voted");

    const votes = await this.songs.countVotes(songId);
    return toSongDto({ ...song, votes, voted_by_me: 1 });
  }

  async remove(eventId: number, songId: number): Promise<void> {
    const deleted = await this.songs.delete(eventId, songId);
    if (!deleted) throw notFound("song_not_found");
  }
}
