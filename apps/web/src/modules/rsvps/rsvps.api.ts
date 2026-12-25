import type { RsvpDto, RsvpInput, RsvpSummaryDto } from "@calendary/shared";
import { request, withAuth } from "@/shared/lib/http";

const path = (slug: string) => `/api/events/${slug}/rsvps`;

export const rsvpsApi = {
  submit: (slug: string, input: RsvpInput) =>
    request<{ rsvp: RsvpDto; summary: RsvpSummaryDto } | undefined>(path(slug), {
      method: "POST",
      body: JSON.stringify(input),
    }),

  mine: (slug: string) => request<{ rsvp: RsvpDto | null }>(`${path(slug)}/mine`),

  summary: (slug: string) => request<{ summary: RsvpSummaryDto }>(`${path(slug)}/summary`),

  listForManager: (slug: string, token: string) =>
    request<{ rsvps: RsvpDto[]; summary: RsvpSummaryDto }>(path(slug), {
      headers: withAuth(token),
    }),
};
