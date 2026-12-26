import { Hono } from "hono";
import type { AppBindings } from "../../core/env";
import { notFound } from "../../core/errors";

export const coversRoutes = new Hono<AppBindings>().get("/:id", async (c) => {
  const photo = await c.var.services.covers.find(c.req.param("id"));
  if (!photo) throw notFound("cover_not_found");

  return c.body(photo.body, 200, {
    "Content-Type": photo.httpMetadata?.contentType ?? "application/octet-stream",
    // A new photo gets a new id, so a browser never has to ask again. It is not
    // kept at the edge: deleting a photo must take it down for everyone.
    "Cache-Control": "private, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  });
});
