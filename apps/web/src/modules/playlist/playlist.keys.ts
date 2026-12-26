import { eventScope } from "@/shared/lib/query-keys";

const root = (slug: string) => [...eventScope(slug), "playlist"] as const;

export const playlistKeys = {
  /** Prefix of everything below. */
  all: root,
  songs: (slug: string) => [...root(slug), "songs"] as const,
  myVotes: (slug: string) => [...root(slug), "my-votes"] as const,
  vote: (slug: string) => [...root(slug), "vote"] as const,
};
