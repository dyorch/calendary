import { useQuery } from "@tanstack/react-query";
import { rsvpsApi } from "../rsvps.api";
import { rsvpKeys } from "../rsvps.keys";

/** Full guest list. Only the creator's token unlocks it; idle until there is one. */
export function useManagedRsvps(slug: string, token: string | null) {
  return useQuery({
    queryKey: rsvpKeys.managed(slug, token ?? ""),
    queryFn: () => rsvpsApi.listForManager(slug, token ?? ""),
    enabled: token !== null,
  });
}
