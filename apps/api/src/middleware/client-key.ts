import { createMiddleware } from "hono/factory";
import { sha256Hex } from "../core/crypto";
import type { AppBindings } from "../core/env";

/**
 * Derives a stable, non-reversible key for the calling client from its IP.
 * Raw IPs are never stored; every abuse limit keys off this hash.
 */
export const clientKey = createMiddleware<AppBindings>(async (c, next) => {
  const ip =
    c.req.header("cf-connecting-ip") ??
    c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  c.set("clientKey", await sha256Hex(`${ip}:${c.env.CLIENT_KEY_SALT}`));
  await next();
});
