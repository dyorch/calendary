import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { SongDto, SongInput } from "@calendary/shared";
import { sortSongs } from "../lib/sort-songs";
import { playlistApi } from "../playlist.api";
import { playlistKeys } from "../playlist.keys";

export function useSuggestSong(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SongInput) => playlistApi.suggest(slug, input),
    onSuccess: (suggested) => {
      if (!suggested) return;
      queryClient.setQueryData<SongDto[]>(
        playlistKeys.songs(slug),
        (songs) => songs && sortSongs([...songs, suggested.song]),
      );
    },
  });
}
