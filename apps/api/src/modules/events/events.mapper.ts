// snake_case rows → camelCase DTOs.
// Sensitive columns (manage_token_hash, creator_key) never leave here.

import type { EventDto, EventSummaryDto } from "@calendary/shared";
import { apiPaths } from "../../core/paths";
import type { EventRow } from "./events.repository";

const coverUrl = (row: EventRow) => row.cover_id && apiPaths.cover(row.cover_id);

export function toEventDto(row: EventRow): EventDto {
  return {
    slug: row.slug,
    type: row.type,
    style: row.style,
    color: row.color,
    visibility: row.visibility,
    coverUrl: coverUrl(row),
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
    style: row.style,
    color: row.color,
    coverUrl: coverUrl(row),
    title: row.title,
    hostName: row.host_name,
    startsAt: row.starts_at,
    venue: row.venue,
  };
}
