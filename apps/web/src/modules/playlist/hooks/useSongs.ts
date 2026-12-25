import { useQuery } from "@tanstack/react-query";
import { playlistApi } from "../playlist.api";
import { playlistKeys } from "../playlist.keys";

interface UseSongsOptions {
  /** Off for event types without a playlist. */
  enabled?: boolean;
}

export function useSongs(slug: string, { enabled = true }: UseSongsOptions = {}) {
  return useQuery({
    queryKey: playlistKeys.songs(slug),
    queryFn: async () => (await playlistApi.list(slug)).songs,
    enabled,
  });
}
