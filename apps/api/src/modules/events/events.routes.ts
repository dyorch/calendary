import { Hono } from "hono";
import { COVER_MAX_BYTES, createEventSchema, updateEventSchema } from "@calendary/shared";
import { EDGE_TTL } from "../../core/config";
import { publicRead, purge } from "../../core/edge-cache";
import type { AppBindings } from "../../core/env";
import { ApiError } from "../../core/errors";
import { parseBody, readForm, readJson, slugParam } from "../../core/http";
import { apiPaths } from "../../core/paths";
import { requireManagedEvent } from "../manage/manage.guard";

export const eventsRoutes = new Hono<AppBindings>()
  .get("/", publicRead(EDGE_TTL.upcomingEvents), async (c) =>
    c.json({ events: await c.var.services.events.listUpcoming() }),
  )
  .post("/", async (c) => {
    const input = await readForm(c, createEventSchema);
    if (!input) return c.body(null, 204);

    const created = await c.var.services.events.create(input, c.var.clientKey);
    await purge(c, apiPaths.events());
    return c.json(created, 201);
  })
  .get("/:slug", publicRead(EDGE_TTL.event), async (c) =>
    c.json({ event: await c.var.services.events.getBySlug(slugParam(c)) }),
  )
  .patch("/:slug", async (c) => {
    const current = await requireManagedEvent(c);
    const { visibility } = parseBody(updateEventSchema, await readJson(c));
    const event = await c.var.services.events.setVisibility(current, visibility);
    await purge(c, apiPaths.event(event.slug), apiPaths.events());
    return c.json({ event });
  })
  // The body is the image itself. It comes after creating the event, with its
  // manage token, so nobody can fill the bucket without owning an event.
  .put("/:slug/cover", async (c) => {
    const current = await requireManagedEvent(c);
    if (Number(c.req.header("content-length")) > COVER_MAX_BYTES) throw new ApiError(413, "cover_too_large");
    const event = await c.var.services.events.setCover(current, await c.req.arrayBuffer());
    await purge(c, apiPaths.event(event.slug));
    return c.json({ event });
  })
  .delete("/:slug/cover", async (c) => {
    const event = await c.var.services.events.removeCover(await requireManagedEvent(c));
    await purge(c, apiPaths.event(event.slug));
    return c.json({ event });
  });
