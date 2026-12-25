import { useQuery } from "@tanstack/react-query";
import { rsvpsApi } from "../rsvps.api";
import { rsvpKeys } from "../rsvps.keys";

export function useRsvpSummary(slug: string) {
  return useQuery({
    queryKey: rsvpKeys.summary(slug),
    queryFn: async () => (await rsvpsApi.summary(slug)).summary,
  });
}
