import { Hono } from "hono";
import { rsvpSchema } from "@calendary/shared";
import type { AppBindings } from "../../core/env";
import { readForm, slugParam } from "../../core/http";
import { requireManagedEvent } from "../manage/manage.guard";

export const rsvpsRoutes = new Hono<AppBindings>()
  .get("/", async (c) => {
    const { rsvps } = c.var.services;
    const event = await requireManagedEvent(c);
    return c.json({
      rsvps: await rsvps.listForManager(event.id),
      summary: await rsvps.summary(event.id),
    });
  })
  .post("/", async (c) => {
    const { events, rsvps } = c.var.services;
    const input = await readForm(c, rsvpSchema);
    if (!input) return c.body(null, 204);

    const event = await events.requireRow(slugParam(c));
    const rsvp = await rsvps.submit(event.id, c.var.clientKey, input);
    return c.json({ rsvp, summary: await rsvps.summary(event.id) }, 201);
  })
  .get("/mine", async (c) => {
    const { events, rsvps } = c.var.services;
    const event = await events.requireRow(slugParam(c));
    return c.json({ rsvp: await rsvps.mine(event.id, c.var.clientKey) });
  })
  .get("/summary", async (c) => {
    const { events, rsvps } = c.var.services;
    const event = await events.requireRow(slugParam(c));
    return c.json({ summary: await rsvps.summary(event.id) });
  });
