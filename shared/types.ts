// API contracts shared by the worker and the web client.
// Everything crossing the HTTP boundary is camelCase; database rows stay
// snake_case and are converted by the mappers in worker/services.

export interface EventDto {
  slug: string;
  title: string;
  hostName: string;
  description: string | null;
  startsAt: string;
  venue: string | null;
  address: string | null;
  mapsUrl: string | null;
  dressCode: string | null;
  createdAt: string;
}

export interface EventSummaryDto {
  slug: string;
  title: string;
  hostName: string;
  startsAt: string;
  venue: string | null;
  dressCode: string | null;
}

export interface CreateEventInput {
  title: string;
  hostName: string;
  description?: string;
  startsAt: string;
  venue?: string;
  address?: string;
  mapsUrl?: string;
  dressCode?: string;
}

export interface CreateEventResult {
  event: EventDto;
  /** Shown exactly once; only its hash is stored. */
  manageToken: string;
}

export interface RsvpInput {
  name: string;
  attending: boolean;
  guests?: number;
  message?: string;
}

export interface RsvpDto {
  id: number;
  name: string;
  attending: boolean;
  guests: number;
  message: string | null;
  createdAt: string;
}

export interface RsvpSummaryDto {
  attendingCount: number;
  totalGuests: number;
  notAttendingCount: number;
}

export interface WishInput {
  name: string;
  message: string;
}

export interface WishDto {
  id: number;
  name: string;
  message: string;
  createdAt: string;
}

export interface SongInput {
  title: string;
  artist?: string;
  suggestedBy?: string;
}

export interface SongDto {
  id: number;
  title: string;
  artist: string | null;
  suggestedBy: string | null;
  votes: number;
  votedByMe: boolean;
  createdAt: string;
}

export interface ApiErrorBody {
  error: {
    /** Stable machine-readable code; the client translates it. */
    code: string;
    retryAfterSeconds?: number;
    fields?: string[];
  };
}
