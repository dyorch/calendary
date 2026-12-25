import { useMutation, useQueryClient } from "@tanstack/react-query";
import { eventScope } from "@/shared/lib/query-keys";
import { eventsApi } from "../events.api";
import { upcomingEventsKey } from "./useUpcomingEvents";

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: eventsApi.create,
    onSuccess: (created) => {
      if (!created) return;
      queryClient.setQueryData(eventScope(created.event.slug), created.event);
      void queryClient.invalidateQueries({ queryKey: upcomingEventsKey });
    },
  });
}
