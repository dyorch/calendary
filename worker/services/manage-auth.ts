import { sha256Hex } from "../lib/crypto";
import { unauthorized } from "../lib/errors";
import type { EventRow } from "../repositories/rows";

/**
 * Creators authenticate with the token issued once at creation time;
 * only its SHA-256 hash is stored.
 */
export async function assertManageToken(event: EventRow, bearerToken: string | undefined): Promise<void> {
  if (!bearerToken) throw unauthorized();
  const hash = await sha256Hex(bearerToken);
  if (hash !== event.manage_token_hash) throw unauthorized();
}

export function bearerFrom(authorizationHeader: string | undefined): string | undefined {
  if (!authorizationHeader?.startsWith("Bearer ")) return undefined;
  const token = authorizationHeader.slice("Bearer ".length).trim();
  return token === "" ? undefined : token;
}
