import type {
  CreateEventInput,
  CreateEventResult,
  EventDto,
  EventSummaryDto,
  UpdateEventInput,
} from "@calendary/shared";
import { request, withAuth } from "@/shared/lib/http";

const path = (slug: string) => `/api/events/${slug}`;

export const eventsApi = {
  list: () => request<{ events: EventSummaryDto[] }>("/api/events"),

  get: (slug: string) => request<{ event: EventDto }>(path(slug)),

  create: (input: CreateEventInput) =>
    request<CreateEventResult | undefined>("/api/events", { method: "POST", body: JSON.stringify(input) }),

  update: (slug: string, input: UpdateEventInput, token: string) =>
    request<{ event: EventDto }>(path(slug), {
      method: "PATCH",
      body: JSON.stringify(input),
      headers: withAuth(token),
    }),

  uploadCover: (slug: string, photo: Blob, token: string) =>
    request<{ event: EventDto }>(`${path(slug)}/cover`, {
      method: "PUT",
      body: photo,
      headers: withAuth(token),
    }),

  removeCover: (slug: string, token: string) =>
    request<{ event: EventDto }>(`${path(slug)}/cover`, { method: "DELETE", headers: withAuth(token) }),
};
