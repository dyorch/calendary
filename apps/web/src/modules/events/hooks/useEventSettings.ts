import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { EventDto, EventVisibility } from "@calendary/shared";
import { eventScope } from "@/shared/lib/query-keys";
import { shrinkPhoto } from "@/shared/lib/shrink-photo";
import { eventsApi } from "../events.api";
import { upcomingEventsKey } from "./useUpcomingEvents";

/** What the creator can still change once the event is published. */
export function useEventSettings(slug: string, token: string) {
  const queryClient = useQueryClient();
  const onSuccess = ({ event }: { event: EventDto }) => {
    queryClient.setQueryData(eventScope(slug), event);
    void queryClient.invalidateQueries({ queryKey: upcomingEventsKey });
  };

  const setVisibility = useMutation({
    mutationFn: (visibility: EventVisibility) => eventsApi.update(slug, { visibility }, token),
    onSuccess,
  });
  const uploadCover = useMutation({
    mutationFn: async (file: File) => eventsApi.uploadCover(slug, await shrinkPhoto(file), token),
    onSuccess,
  });
  const removeCover = useMutation({
    mutationFn: () => eventsApi.removeCover(slug, token),
    onSuccess,
  });

  return { setVisibility, uploadCover, removeCover };
}
