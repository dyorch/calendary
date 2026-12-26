import { createMiddleware } from "hono/factory";

/**
 * Anything a route does not explicitly publish with `publicRead` is marked as
 * not storable: forgetting about caching must never leak a private response.
 */
export const privateByDefault = createMiddleware(async (c, next) => {
  await next();
  if (!c.res.headers.has("Cache-Control")) c.header("Cache-Control", "no-store");
});
