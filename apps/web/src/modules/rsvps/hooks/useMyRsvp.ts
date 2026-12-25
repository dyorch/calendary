import { useQuery } from "@tanstack/react-query";
import { rsvpsApi } from "../rsvps.api";
import { rsvpKeys } from "../rsvps.keys";

/** The visitor's own answer, or null when they have not answered yet. */
export function useMyRsvp(slug: string) {
  return useQuery({
    queryKey: rsvpKeys.mine(slug),
    queryFn: async () => (await rsvpsApi.mine(slug)).rsvp,
  });
}
