// snake_case rows → camelCase DTOs. client_key never leaves here.

import type { WishDto } from "@calendary/shared";
import type { WishRow } from "./wishes.repository";

export function toWishDto(row: WishRow): WishDto {
  return {
    id: row.id,
    name: row.name,
    message: row.message,
    createdAt: row.created_at,
  };
}
