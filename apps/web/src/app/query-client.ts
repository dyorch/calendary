import { QueryClient } from "@tanstack/react-query";
import { ApiRequestError } from "@/shared/lib/http";

const MAX_RETRIES = 2;

/** A 4xx will fail again however many times it is repeated; anything else may be temporary. */
function isWorthRetrying(error: Error): boolean {
  return !(error instanceof ApiRequestError && error.status >= 400 && error.status < 500);
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Guests post while others look: refresh on focus, but not on every remount.
        staleTime: 15_000,
        retry: (failures, error) => failures < MAX_RETRIES && isWorthRetrying(error),
      },
    },
  });
}
