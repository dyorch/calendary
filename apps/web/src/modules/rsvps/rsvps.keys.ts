import { eventScope } from "@/shared/lib/query-keys";

export const rsvpKeys = {
  mine: (slug: string) => [...eventScope(slug), "rsvps", "mine"] as const,
  summary: (slug: string) => [...eventScope(slug), "rsvps", "summary"] as const,
  managed: (slug: string, token: string) =>
    [...eventScope(slug), "rsvps", "managed", token] as const,
};
