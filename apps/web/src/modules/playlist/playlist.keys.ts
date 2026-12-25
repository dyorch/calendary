import { eventScope } from "@/shared/lib/query-keys";

export const playlistKeys = {
  songs: (slug: string) => [...eventScope(slug), "songs"] as const,
  vote: (slug: string) => [...eventScope(slug), "songs", "vote"] as const,
};
