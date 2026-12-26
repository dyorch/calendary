import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { SongDto } from "@calendary/shared";
import { sortSongs } from "../lib/sort-songs";
import { playlistApi } from "../playlist.api";
import { playlistKeys } from "../playlist.keys";

/**
 * Optimistic vote: the count goes up at once and comes back down if the API
 * rejects it. Only the voted song is touched, so several votes in flight do not
 * undo each other.
 */
export function useVoteSong(slug: string) {
  const queryClient = useQueryClient();
  const voteKey = playlistKeys.vote(slug);

  const addVotes = (songId: number, amount: 1 | -1) =>
    queryClient.setQueryData<SongDto[]>(
      playlistKeys.songs(slug),
      (songs) =>
        songs &&
        sortSongs(
          songs.map((song) => (song.id === songId ? { ...song, votes: song.votes + amount } : song)),
        ),
    );
  const setMyVotes = (update: (songIds: number[]) => number[]) =>
    queryClient.setQueryData<number[]>(playlistKeys.myVotes(slug), (songIds = []) =>
      update(songIds),
    );

  return useMutation({
    mutationKey: voteKey,
    mutationFn: (songId: number) => playlistApi.vote(slug, songId),
    onMutate: async (songId) => {
      // A refresh already on its way would overwrite the optimistic vote.
      await queryClient.cancelQueries({ queryKey: playlistKeys.all(slug) });
      addVotes(songId, 1);
      setMyVotes((songIds) => [...songIds, songId]);
    },
    onError: (_, songId) => {
      addVotes(songId, -1);
      setMyVotes((songIds) => songIds.filter((id) => id !== songId));
    },
    onSettled: () => {
      // Ask for the real votes once the last one in flight has landed.
      if (queryClient.isMutating({ mutationKey: voteKey }) === 1) {
        void queryClient.invalidateQueries({ queryKey: playlistKeys.all(slug) });
      }
    },
  });
}
