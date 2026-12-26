import { parseSpotifyTrackId, SONG_LIMITS, type SongData, type SongDto } from "@calendary/shared";
import { LIST_LIMITS, RATE_LIMITS } from "../../core/config";
import { ApiError, notFound } from "../../core/errors";
import { enforceWindow } from "../../core/rate-limit";
import { toSongDto } from "./playlist.mapper";
import type { PlaylistRepository } from "./playlist.repository";
import type { SpotifyClient } from "./spotify.client";

const songExists = () => new ApiError(409, "song_exists");

export class PlaylistService {
  constructor(
    private readonly songs: PlaylistRepository,
    private readonly spotify: SpotifyClient,
  ) {}

  async suggest(eventId: number, clientKey: string, input: SongData): Promise<SongDto> {
    await enforceWindow(RATE_LIMITS.songsPerEvent, (since) =>
      this.songs.creationTimesSince(eventId, clientKey, since),
    );
    const row = await this.songs.insert({
      event_id: eventId,
      client_key: clientKey,
      artist: input.artist ?? null,
      suggested_by: input.suggestedBy ?? null,
      ...(await this.identify(eventId, input)),
    });
    if (!row) throw songExists();
    return toSongDto({ ...row, votes: 0 });
  }

  /** With a link, Spotify says what the song is; what the guest typed is ignored. */
  private async identify(eventId: number, { spotifyUrl, title = "" }: SongData) {
    const spotifyId = spotifyUrl === undefined ? null : parseSpotifyTrackId(spotifyUrl);
    if (!spotifyId) return { title, spotify_id: null, image_url: null };

    if (await this.songs.hasTrack(eventId, spotifyId)) throw songExists();
    const track = await this.spotify.getTrack(spotifyId);
    return {
      title: track.title.slice(0, SONG_LIMITS.title),
      spotify_id: spotifyId,
      image_url: track.imageUrl,
    };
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
