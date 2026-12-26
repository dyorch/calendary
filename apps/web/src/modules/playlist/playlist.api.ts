import type { SongDto, SongInput } from "@calendary/shared";
import { request, withAuth } from "@/shared/lib/http";

const path = (slug: string) => `/api/events/${slug}/songs`;

export const playlistApi = {
  list: (slug: string) => request<{ songs: SongDto[] }>(path(slug)),

  myVotes: (slug: string) => request<{ songIds: number[] }>(`${path(slug)}/votes/mine`),

  suggest: (slug: string, input: SongInput) =>
    request<{ song: SongDto } | undefined>(path(slug), { method: "POST", body: JSON.stringify(input) }),

  vote: (slug: string, songId: number) =>
    request<{ song: SongDto }>(`${path(slug)}/${songId}/votes`, { method: "POST" }),

  remove: (slug: string, songId: number, token: string) =>
    request<void>(`${path(slug)}/${songId}`, { method: "DELETE", headers: withAuth(token) }),
};
