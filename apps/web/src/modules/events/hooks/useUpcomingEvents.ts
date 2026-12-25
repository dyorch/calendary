import { useQuery } from "@tanstack/react-query";
import { eventsApi } from "../events.api";

export const upcomingEventsKey = ["events", "upcoming"] as const;

export function useUpcomingEvents() {
  return useQuery({
    queryKey: upcomingEventsKey,
    queryFn: async () => (await eventsApi.list()).events,
  });
}
