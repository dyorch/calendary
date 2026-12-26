import { Hono } from "hono";
import { wishSchema } from "@calendary/shared";
import { EDGE_TTL } from "../../core/config";
import { publicRead, purge } from "../../core/edge-cache";
import type { AppBindings } from "../../core/env";
import { idParam, readForm, slugParam } from "../../core/http";
import { apiPaths } from "../../core/paths";
import { requireManagedEvent } from "../manage/manage.guard";

export const wishesRoutes = new Hono<AppBindings>()
  .get("/", publicRead(EDGE_TTL.activity), async (c) => {
    const { events, wishes } = c.var.services;
    const event = await events.requireRow(slugParam(c));
    return c.json({ wishes: await wishes.list(event.id) });
  })
  .post("/", async (c) => {
    const { events, wishes } = c.var.services;
    const input = await readForm(c, wishSchema);
    if (!input) return c.body(null, 204);

    const event = await events.requireRow(slugParam(c));
    const wish = await wishes.post(event.id, c.var.clientKey, input);
    await purge(c, apiPaths.wishes(event.slug));
    return c.json({ wish }, 201);
  })
  .delete("/:id", async (c) => {
    const wishId = idParam(c);
    const event = await requireManagedEvent(c);
    await c.var.services.wishes.remove(event.id, wishId);
    await purge(c, apiPaths.wishes(event.slug));
    return c.body(null, 204);
  });
