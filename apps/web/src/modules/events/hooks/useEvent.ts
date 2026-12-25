import { useQuery } from "@tanstack/react-query";
import { eventScope } from "@/shared/lib/query-keys";
import { eventsApi } from "../events.api";

export function useEvent(slug: string) {
  return useQuery({
    queryKey: eventScope(slug),
    queryFn: async () => (await eventsApi.get(slug)).event,
    // Events cannot be edited once published.
    staleTime: 5 * 60_000,
  });
}
