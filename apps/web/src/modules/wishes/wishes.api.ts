import type { WishDto, WishInput } from "@calendary/shared";
import { request, withAuth } from "@/shared/lib/http";

const path = (slug: string) => `/api/events/${slug}/wishes`;

export const wishesApi = {
  list: (slug: string) => request<{ wishes: WishDto[] }>(path(slug)),

  post: (slug: string, input: WishInput) =>
    request<{ wish: WishDto } | undefined>(path(slug), { method: "POST", body: JSON.stringify(input) }),

  remove: (slug: string, wishId: number, token: string) =>
    request<void>(`${path(slug)}/${wishId}`, { method: "DELETE", headers: withAuth(token) }),
};
