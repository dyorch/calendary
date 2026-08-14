// Boundary formatters: snake_case rows (repositories) → camelCase DTOs (API).
// Sensitive columns (manage_token_hash, creator_key, client_key) never leave here.

import type {
  EventDto,
  EventSummaryDto,
  RsvpDto,
  RsvpSummaryDto,
  SongDto,
  WishDto,
} from "../../shared/types";
import type { EventRow, RsvpRow, RsvpSummaryRow, SongWithVotesRow, WishRow } from "../repositories/rows";

export function toEventDto(row: EventRow): EventDto {
  return {
    slug: row.slug,
    title: row.title,
    hostName: row.host_name,
    description: row.description,
    startsAt: row.starts_at,
    venue: row.venue,
    address: row.address,
    mapsUrl: row.maps_url,
    dressCode: row.dress_code,
    createdAt: row.created_at,
  };
}

export function toEventSummaryDto(row: EventRow): EventSummaryDto {
  return {
    slug: row.slug,
    title: row.title,
    hostName: row.host_name,
    startsAt: row.starts_at,
    venue: row.venue,
    dressCode: row.dress_code,
  };
}

export function toRsvpDto(row: RsvpRow): RsvpDto {
  return {
    id: row.id,
    name: row.name,
    attending: row.attending === 1,
    guests: row.guests,
    message: row.message,
    createdAt: row.created_at,
  };
}

export function toRsvpSummaryDto(row: RsvpSummaryRow): RsvpSummaryDto {
  return {
    attendingCount: row.attending_count,
    totalGuests: row.total_guests,
    notAttendingCount: row.not_attending_count,
  };
}

export function toWishDto(row: WishRow): WishDto {
  return {
    id: row.id,
    name: row.name,
    message: row.message,
    createdAt: row.created_at,
  };
}

export function toSongDto(row: SongWithVotesRow): SongDto {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    suggestedBy: row.suggested_by,
    votes: row.votes,
    votedByMe: row.voted_by_me === 1,
    createdAt: row.created_at,
  };
}
