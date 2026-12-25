import { useQuery } from "@tanstack/react-query";
import { wishesApi } from "../wishes.api";
import { wishKeys } from "../wishes.keys";

export function useWishes(slug: string) {
  return useQuery({
    queryKey: wishKeys.list(slug),
    queryFn: async () => (await wishesApi.list(slug)).wishes,
  });
}
