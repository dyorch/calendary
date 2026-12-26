import { useQuery } from "@tanstack/react-query";
import { playlistApi } from "../playlist.api";
import { playlistKeys } from "../playlist.keys";

/** Ids of the songs this visitor has already voted for. */
export function useMyVotes(slug: string) {
  return useQuery({
    queryKey: playlistKeys.myVotes(slug),
    queryFn: async () => (await playlistApi.myVotes(slug)).songIds,
  });
}
