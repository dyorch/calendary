import type {
  ApiErrorBody,
  CreateEventInput,
  CreateEventResult,
  EventDto,
  EventSummaryDto,
  RsvpDto,
  RsvpInput,
  RsvpSummaryDto,
  SongDto,
  SongInput,
  WishDto,
  WishInput,
} from "../../../shared/types";

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly retryAfterSeconds?: number,
  ) {
    super(code);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiRequestError(0, "network");
  }

  if (response.status === 204) return undefined as T;

  const body = (await response.json().catch(() => null)) as (T & Partial<ApiErrorBody>) | null;
  if (!response.ok) {
    const error = (body as ApiErrorBody | null)?.error;
    throw new ApiRequestError(
      response.status,
      error?.code ?? "internal_error",
      error?.retryAfterSeconds,
    );
  }
  if (body === null) throw new ApiRequestError(response.status, "internal_error");
  return body;
}

const withAuth = (token: string): HeadersInit => ({ Authorization: `Bearer ${token}` });

export const api = {
  listEvents: () => request<{ events: EventSummaryDto[] }>("/api/events"),

  createEvent: (input: CreateEventInput) =>
    request<CreateEventResult>("/api/events", { method: "POST", body: JSON.stringify(input) }),

  getEvent: (slug: string) => request<{ event: EventDto }>(`/api/events/${slug}`),

  submitRsvp: (slug: string, input: RsvpInput) =>
    request<{ rsvp: RsvpDto; summary: RsvpSummaryDto }>(`/api/events/${slug}/rsvps`, {
      method: "POST",
      body: JSON.stringify(input),
    }),

  myRsvp: (slug: string) => request<{ rsvp: RsvpDto | null }>(`/api/events/${slug}/rsvps/mine`),

  rsvpSummary: (slug: string) =>
    request<{ summary: RsvpSummaryDto }>(`/api/events/${slug}/rsvps/summary`),

  listWishes: (slug: string) => request<{ wishes: WishDto[] }>(`/api/events/${slug}/wishes`),

  postWish: (slug: string, input: WishInput) =>
    request<{ wish: WishDto }>(`/api/events/${slug}/wishes`, {
      method: "POST",
      body: JSON.stringify(input),
    }),

  listSongs: (slug: string) => request<{ songs: SongDto[] }>(`/api/events/${slug}/songs`),

  suggestSong: (slug: string, input: SongInput) =>
    request<{ song: SongDto }>(`/api/events/${slug}/songs`, {
      method: "POST",
      body: JSON.stringify(input),
    }),

  voteSong: (slug: string, songId: number) =>
    request<{ song: SongDto }>(`/api/events/${slug}/songs/${songId}/votes`, { method: "POST" }),

  listRsvpsForManager: (slug: string, token: string) =>
    request<{ rsvps: RsvpDto[]; summary: RsvpSummaryDto }>(`/api/events/${slug}/rsvps`, {
      headers: withAuth(token),
    }),

  deleteWish: (slug: string, wishId: number, token: string) =>
    request<void>(`/api/events/${slug}/wishes/${wishId}`, {
      method: "DELETE",
      headers: withAuth(token),
    }),

  deleteSong: (slug: string, songId: number, token: string) =>
    request<void>(`/api/events/${slug}/songs/${songId}`, {
      method: "DELETE",
      headers: withAuth(token),
    }),
};
