import { Hono } from "hono";
import { songSchema } from "@calendary/shared";
import type { AppBindings } from "../../core/env";
import { idParam, readForm, slugParam } from "../../core/http";
import { requireManagedEvent } from "../manage/manage.guard";

export const playlistRoutes = new Hono<AppBindings>()
  .get("/", async (c) => {
    const { events, playlist } = c.var.services;
    const event = await events.requireRow(slugParam(c));
    return c.json({ songs: await playlist.list(event.id, c.var.clientKey) });
  })
  .post("/", async (c) => {
    const { events, playlist } = c.var.services;
    const input = await readForm(c, songSchema);
    if (!input) return c.body(null, 204);

    const event = await events.requireRow(slugParam(c));
    return c.json({ song: await playlist.suggest(event.id, c.var.clientKey, input) }, 201);
  })
  .post("/:id/votes", async (c) => {
    const { events, playlist } = c.var.services;
    const songId = idParam(c);
    const event = await events.requireRow(slugParam(c));
    return c.json({ song: await playlist.vote(event.id, songId, c.var.clientKey) }, 201);
  })
  .delete("/:id", async (c) => {
    const songId = idParam(c);
    const event = await requireManagedEvent(c);
    await c.var.services.playlist.remove(event.id, songId);
    return c.body(null, 204);
  });
