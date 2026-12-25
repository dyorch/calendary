// snake_case rows → camelCase DTOs.
// Sensitive columns (manage_token_hash, creator_key) never leave here.

import type { EventDto, EventSummaryDto } from "@calendary/shared";
import type { EventRow } from "./events.repository";

export function toEventDto(row: EventRow): EventDto {
  return {
    slug: row.slug,
    type: row.type,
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
    type: row.type,
    title: row.title,
    hostName: row.host_name,
    startsAt: row.starts_at,
    venue: row.venue,
    dressCode: row.dress_code,
  };
}
