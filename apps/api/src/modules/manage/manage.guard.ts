import type { Context } from "hono";
import { sha256Hex } from "../../core/crypto";
import type { AppBindings } from "../../core/env";
import { unauthorized } from "../../core/errors";
import { slugParam } from "../../core/http";
import type { EventRow } from "../events/events.repository";

function bearerFrom(authorizationHeader: string | undefined): string | undefined {
  if (!authorizationHeader?.startsWith("Bearer ")) return undefined;
  const token = authorizationHeader.slice("Bearer ".length).trim();
  return token === "" ? undefined : token;
}

/**
 * Loads the event in the URL and checks that the caller is its creator.
 * Creators authenticate with the token issued once at creation time;
 * only its SHA-256 hash is stored.
 */
export async function requireManagedEvent(c: Context<AppBindings>): Promise<EventRow> {
  const event = await c.var.services.events.requireRow(slugParam(c));
  const token = bearerFrom(c.req.header("authorization"));
  if (!token) throw unauthorized();
  if ((await sha256Hex(token)) !== event.manage_token_hash) throw unauthorized();
  return event;
}
