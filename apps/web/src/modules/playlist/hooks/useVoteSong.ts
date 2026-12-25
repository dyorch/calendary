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
  const songsKey = playlistKeys.songs(slug);
  const voteKey = playlistKeys.vote(slug);

  const updateSong = (songId: number, update: (song: SongDto) => SongDto) =>
    queryClient.setQueryData<SongDto[]>(
      songsKey,
      (songs) => songs && sortSongs(songs.map((song) => (song.id === songId ? update(song) : song))),
    );

  return useMutation({
    mutationKey: voteKey,
    mutationFn: (songId: number) => playlistApi.vote(slug, songId),
    onMutate: async (songId) => {
      // A refresh already on its way would overwrite the optimistic count.
      await queryClient.cancelQueries({ queryKey: songsKey });
      updateSong(songId, (song) => ({ ...song, votes: song.votes + 1, votedByMe: true }));
    },
    onError: (_, songId) => {
      updateSong(songId, (song) => ({ ...song, votes: song.votes - 1, votedByMe: false }));
    },
    onSettled: () => {
      // Ask for the real count once the last vote in flight has landed.
      if (queryClient.isMutating({ mutationKey: voteKey }) === 1) {
        void queryClient.invalidateQueries({ queryKey: songsKey });
      }
    },
  });
}
