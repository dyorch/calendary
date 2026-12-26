import { useQuery } from "@tanstack/react-query";
import { parseSpotifyTrackId, readSpotifyTrack, spotifyLookupUrl } from "@calendary/shared";

/**
 * Title and picture of the track a guest pasted, so they can see it is the
 * right one before adding it. Asked straight to Spotify, which allows it; the
 * API looks it up again when the song is saved.
 */
export function useTrackPreview(link: string) {
  const id = parseSpotifyTrackId(link);

  return useQuery({
    queryKey: ["spotify-track", id],
    queryFn: async ({ signal }) => {
      if (!id) return null;
      const response = await fetch(spotifyLookupUrl(id), { signal });
      return response.ok ? readSpotifyTrack(id, await response.json()) : null;
    },
    enabled: id !== null,
    staleTime: Infinity,
    retry: false,
  });
}
