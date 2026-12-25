// snake_case rows → camelCase DTOs. client_key never leaves here.

import type { RsvpDto, RsvpSummaryDto } from "@calendary/shared";
import type { RsvpRow, RsvpSummaryRow } from "./rsvps.repository";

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
