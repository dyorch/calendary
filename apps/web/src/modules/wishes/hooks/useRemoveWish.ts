import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { WishDto } from "@calendary/shared";
import { wishesApi } from "../wishes.api";
import { wishKeys } from "../wishes.keys";

/** Moderation: needs the creator's token. */
export function useRemoveWish(slug: string, token: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (wishId: number) => wishesApi.remove(slug, wishId, token),
    onSuccess: (_, wishId) => {
      queryClient.setQueryData<WishDto[]>(wishKeys.list(slug), (wishes) =>
        wishes?.filter((wish) => wish.id !== wishId),
      );
    },
  });
}
