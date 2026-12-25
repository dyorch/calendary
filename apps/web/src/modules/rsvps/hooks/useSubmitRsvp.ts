import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { RsvpInput } from "@calendary/shared";
import { rsvpsApi } from "../rsvps.api";
import { rsvpKeys } from "../rsvps.keys";

export function useSubmitRsvp(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RsvpInput) => rsvpsApi.submit(slug, input),
    onSuccess: (saved) => {
      if (!saved) return;
      // The response already carries both: no need to ask for them again.
      queryClient.setQueryData(rsvpKeys.mine(slug), saved.rsvp);
      queryClient.setQueryData(rsvpKeys.summary(slug), saved.summary);
    },
  });
}
