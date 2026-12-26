import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateEventInput, CreateEventResult } from "@calendary/shared";
import { eventScope } from "@/shared/lib/query-keys";
import { eventsApi } from "../events.api";
import { upcomingEventsKey } from "./useUpcomingEvents";

export interface NewEvent {
  input: CreateEventInput;
  photo: Blob | null;
}

export interface PublishedEvent extends CreateEventResult {
  /** The event exists even when its photo could not be uploaded. */
  coverFailed: boolean;
}

/** The photo goes second, because it needs the token of the new event. */
async function publish({ input, photo }: NewEvent): Promise<PublishedEvent | undefined> {
  const created = await eventsApi.create(input);
  if (!created) return undefined;
  if (!photo) return { ...created, coverFailed: false };
  try {
    const { event } = await eventsApi.uploadCover(created.event.slug, photo, created.manageToken);
    return { ...created, event, coverFailed: false };
  } catch {
    return { ...created, coverFailed: true };
  }
}

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: publish,
    onSuccess: (created) => {
      if (!created) return;
      queryClient.setQueryData(eventScope(created.event.slug), created.event);
      void queryClient.invalidateQueries({ queryKey: upcomingEventsKey });
    },
  });
}
