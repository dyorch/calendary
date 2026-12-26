import { Hono } from "hono";
import { createEventSchema } from "@calendary/shared";
import { EDGE_TTL } from "../../core/config";
import { publicRead, purge } from "../../core/edge-cache";
import type { AppBindings } from "../../core/env";
import { readForm, slugParam } from "../../core/http";
import { apiPaths } from "../../core/paths";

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
  );
