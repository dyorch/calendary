import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { WishDto, WishInput } from "@calendary/shared";
import { wishesApi } from "../wishes.api";
import { wishKeys } from "../wishes.keys";

export function usePostWish(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: WishInput) => wishesApi.post(slug, input),
    onSuccess: (posted) => {
      if (!posted) return;
      queryClient.setQueryData<WishDto[]>(
        wishKeys.list(slug),
        (wishes) => wishes && [posted.wish, ...wishes],
      );
    },
  });
}
