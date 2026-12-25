import type {
  CreateEventInput,
  CreateEventResult,
  EventDto,
  EventSummaryDto,
} from "@calendary/shared";
import { request } from "@/shared/lib/http";

export const eventsApi = {
  list: () => request<{ events: EventSummaryDto[] }>("/api/events"),

  get: (slug: string) => request<{ event: EventDto }>(`/api/events/${slug}`),

  create: (input: CreateEventInput) =>
    request<CreateEventResult | undefined>("/api/events", { method: "POST", body: JSON.stringify(input) }),
};
