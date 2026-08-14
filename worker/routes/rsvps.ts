import { Hono } from "hono";
import type { AppBindings } from "../env";
import { parseBody, rsvpSchema, isHoneypotTripped } from "../lib/validate";
import { EventRepository } from "../repositories/event-repository";
import { RsvpRepository } from "../repositories/rsvp-repository";
import { EventService } from "../services/event-service";
import { RsvpService } from "../services/rsvp-service";

export const rsvpsRoute = new Hono<AppBindings>()
  .post("/", async (c) => {
    const input = parseBody(rsvpSchema, await c.req.json().catch(() => ({})));
    if (isHoneypotTripped(input)) return c.body(null, 204);

    const events = new EventService(new EventRepository(c.env.DB));
    const event = await events.requireRow(c.req.param("slug") ?? "");

    const service = new RsvpService(new RsvpRepository(c.env.DB));
    const rsvp = await service.submit(event.id, c.get("clientKey"), input);
    return c.json({ rsvp, summary: await service.summary(event.id) }, 201);
  })
  .get("/mine", async (c) => {
    const events = new EventService(new EventRepository(c.env.DB));
    const event = await events.requireRow(c.req.param("slug") ?? "");

    const service = new RsvpService(new RsvpRepository(c.env.DB));
    return c.json({ rsvp: await service.mine(event.id, c.get("clientKey")) });
  })
  .get("/summary", async (c) => {
    const events = new EventService(new EventRepository(c.env.DB));
    const event = await events.requireRow(c.req.param("slug") ?? "");

    const service = new RsvpService(new RsvpRepository(c.env.DB));
    return c.json({ summary: await service.summary(event.id) });
  });
