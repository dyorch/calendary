import { Hono } from "hono";
import type { AppBindings } from "../env";
import { ApiError } from "../lib/errors";
import { parseBody, wishSchema, isHoneypotTripped } from "../lib/validate";
import { EventRepository } from "../repositories/event-repository";
import { WishRepository } from "../repositories/wish-repository";
import { bearerFrom, assertManageToken } from "../services/manage-auth";
import { EventService } from "../services/event-service";
import { WishService } from "../services/wish-service";

export const wishesRoute = new Hono<AppBindings>()
  .get("/", async (c) => {
    const events = new EventService(new EventRepository(c.env.DB));
    const event = await events.requireRow(c.req.param("slug") ?? "");

    const service = new WishService(new WishRepository(c.env.DB));
    return c.json({ wishes: await service.list(event.id) });
  })
  .post("/", async (c) => {
    const input = parseBody(wishSchema, await c.req.json().catch(() => ({})));
    if (isHoneypotTripped(input)) return c.body(null, 204);

    const events = new EventService(new EventRepository(c.env.DB));
    const event = await events.requireRow(c.req.param("slug") ?? "");

    const service = new WishService(new WishRepository(c.env.DB));
    const wish = await service.post(event.id, c.get("clientKey"), input);
    return c.json({ wish }, 201);
  })
  .delete("/:id", async (c) => {
    const wishId = Number(c.req.param("id"));
    if (!Number.isInteger(wishId)) throw new ApiError(400, "invalid_input");

    const events = new EventService(new EventRepository(c.env.DB));
    const event = await events.requireRow(c.req.param("slug") ?? "");
    await assertManageToken(event, bearerFrom(c.req.header("authorization")));

    const service = new WishService(new WishRepository(c.env.DB));
    await service.remove(event.id, wishId);
    return c.body(null, 204);
  });
