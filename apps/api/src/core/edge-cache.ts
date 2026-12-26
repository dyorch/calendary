import type { Context, MiddlewareHandler } from "hono";
import { every } from "hono/combine";
import { etag } from "hono/etag";
import { createMiddleware } from "hono/factory";
import type { AppBindings } from "./env";

/**
 * Where a public response is stored. The query string is left out, so adding
 * `?anything` cannot be used to skip the cache and hit the database. The
 * deployment id is added, so a new version never serves responses written by an
 * older one, whose shape may differ.
 */
function cacheKey(c: Context<AppBindings>, path: string): Request {
  const url = new URL(path, c.req.url);
  url.searchParams.set("version", c.env.CF_VERSION_METADATA.id);
  return new Request(url);
}

const storeAtEdge = (ttlSeconds: number) =>
  createMiddleware<AppBindings>(async (c, next) => {
    const key = cacheKey(c, c.req.path);

    const stored = await caches.default.match(key);
    if (stored) {
      c.res = new Response(stored.body, stored);
      c.header("X-Edge-Cache", "HIT");
    } else {
      await next();
      if (c.res.status !== 200) return;
      const copy = new Response(c.res.clone().body, c.res);
      copy.headers.set("Cache-Control", `public, max-age=${ttlSeconds}`);
      c.executionCtx.waitUntil(caches.default.put(key, copy));
      c.header("X-Edge-Cache", "MISS");
    }

    // The TTL is for the edge only. Browsers must ask every time, and get a 304
    // when nothing changed: they have no way to know that a write purged it.
    c.header("Cache-Control", "no-cache");
  });

/**
 * For reads that are the same for everyone. Never use it on a response that
 * depends on the caller: it would be served to the next visitor.
 */
export const publicRead = (ttlSeconds: number): MiddlewareHandler<AppBindings> =>
  every(etag({ weak: true }), storeAtEdge(ttlSeconds));

/**
 * Drops stored responses after a write. It only reaches the data center that
 * handled the write; the others catch up when the TTL expires.
 */
export async function purge(c: Context<AppBindings>, ...paths: string[]): Promise<void> {
  await Promise.all(paths.map((path) => caches.default.delete(cacheKey(c, path))));
}
