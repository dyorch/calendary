import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { SongDto } from "@calendary/shared";
import { playlistApi } from "../playlist.api";
import { playlistKeys } from "../playlist.keys";

/** Moderation: needs the creator's token. */
export function useRemoveSong(slug: string, token: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (songId: number) => playlistApi.remove(slug, songId, token),
    onSuccess: (_, songId) => {
      queryClient.setQueryData<SongDto[]>(playlistKeys.songs(slug), (songs) =>
        songs?.filter((song) => song.id !== songId),
      );
    },
  });
}
