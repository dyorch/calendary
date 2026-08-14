import { Hono } from "hono";
import type { AppBindings } from "../env";
import { parseBody, createEventSchema, isHoneypotTripped } from "../lib/validate";
import { EventRepository } from "../repositories/event-repository";
import { RsvpRepository } from "../repositories/rsvp-repository";
import { bearerFrom, assertManageToken } from "../services/manage-auth";
import { EventService } from "../services/event-service";
import { RsvpService } from "../services/rsvp-service";

export const eventsRoute = new Hono<AppBindings>()
  .get("/", async (c) => {
    const service = new EventService(new EventRepository(c.env.DB));
    return c.json({ events: await service.listUpcoming() });
  })
  .post("/", async (c) => {
    const input = parseBody(createEventSchema, await c.req.json().catch(() => ({})));
    if (isHoneypotTripped(input)) return c.body(null, 204);

    const service = new EventService(new EventRepository(c.env.DB));
    const result = await service.create(input, c.get("clientKey"));
    return c.json(result, 201);
  })
  .get("/:slug", async (c) => {
    const service = new EventService(new EventRepository(c.env.DB));
    return c.json({ event: await service.getBySlug(c.req.param("slug")) });
  })
  .get("/:slug/rsvps", async (c) => {
    const events = new EventService(new EventRepository(c.env.DB));
    const event = await events.requireRow(c.req.param("slug"));
    await assertManageToken(event, bearerFrom(c.req.header("authorization")));

    const rsvps = new RsvpService(new RsvpRepository(c.env.DB));
    return c.json({
      rsvps: await rsvps.listForManager(event.id),
      summary: await rsvps.summary(event.id),
    });
  });
