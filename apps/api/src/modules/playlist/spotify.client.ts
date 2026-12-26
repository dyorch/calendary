import { readSpotifyTrack, spotifyLookupUrl, type SpotifyTrack } from "@calendary/shared";
import { ApiError } from "../../core/errors";

const TIMEOUT_MS = 5_000;

/**
 * Asks Spotify what a track is through its public oEmbed endpoint. The Web API
 * would also give the artist, but it requires a paid account behind the app.
 */
export class SpotifyClient {
  async getTrack(id: string): Promise<SpotifyTrack> {
    const response = await fetch(spotifyLookupUrl(id), {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }).catch(() => null);

    if (!response || response.status >= 500 || response.status === 429) {
      throw new ApiError(502, "spotify_unavailable");
    }
    if (!response.ok) throw new ApiError(404, "track_not_found");

    const track = readSpotifyTrack(id, await response.json().catch(() => null));
    if (!track) throw new ApiError(502, "spotify_unavailable");
    return track;
  }
}
