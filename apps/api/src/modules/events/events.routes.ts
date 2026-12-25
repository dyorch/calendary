import { Hono } from "hono";
import { createEventSchema } from "@calendary/shared";
import type { AppBindings } from "../../core/env";
import { readForm, slugParam } from "../../core/http";

export const eventsRoutes = new Hono<AppBindings>()
  .get("/", async (c) => c.json({ events: await c.var.services.events.listUpcoming() }))
  .post("/", async (c) => {
    const input = await readForm(c, createEventSchema);
    if (!input) return c.body(null, 204);
    return c.json(await c.var.services.events.create(input, c.var.clientKey), 201);
  })
  .get("/:slug", async (c) =>
    c.json({ event: await c.var.services.events.getBySlug(slugParam(c)) }),
  );
