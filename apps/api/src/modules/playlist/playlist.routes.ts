import { Hono, type Context } from "hono";
import { EVENT_TYPE_CONFIG, songSchema } from "@calendary/shared";
import { EDGE_TTL } from "../../core/config";
import { publicRead, purge } from "../../core/edge-cache";
import type { AppBindings } from "../../core/env";
import { notFound } from "../../core/errors";
import { idParam, readForm, slugParam } from "../../core/http";
import { apiPaths } from "../../core/paths";
import type { EventRow } from "../events/events.repository";
import { requireManagedEvent } from "../manage/manage.guard";

/** Loads the event in the URL; its type may not have a playlist at all. */
async function requirePlaylistEvent(c: Context<AppBindings>): Promise<EventRow> {
  const event = await c.var.services.events.requireRow(slugParam(c));
  if (!EVENT_TYPE_CONFIG[event.type].playlist) throw notFound("playlist_unavailable");
  return event;
}

export const playlistRoutes = new Hono<AppBindings>()
  .get("/", publicRead(EDGE_TTL.activity), async (c) => {
    const event = await requirePlaylistEvent(c);
    return c.json({ songs: await c.var.services.playlist.list(event.id) });
  })
  // Apart from the list because it differs per caller, and the list is cached.
  .get("/votes/mine", async (c) => {
    const event = await requirePlaylistEvent(c);
    return c.json({ songIds: await c.var.services.playlist.votedBy(event.id, c.var.clientKey) });
  })
  .post("/", async (c) => {
    const { playlist } = c.var.services;
    const input = await readForm(c, songSchema);
    if (!input) return c.body(null, 204);

    const event = await requirePlaylistEvent(c);
    const song = await playlist.suggest(event.id, c.var.clientKey, input);
    await purge(c, apiPaths.songs(event.slug));
    return c.json({ song }, 201);
  })
  .post("/:id/votes", async (c) => {
    const { playlist } = c.var.services;
    const songId = idParam(c);
    const event = await requirePlaylistEvent(c);
    const song = await playlist.vote(event.id, songId, c.var.clientKey);
    await purge(c, apiPaths.songs(event.slug));
    return c.json({ song }, 201);
  })
  .delete("/:id", async (c) => {
    const songId = idParam(c);
    const event = await requireManagedEvent(c);
    await c.var.services.playlist.remove(event.id, songId);
    await purge(c, apiPaths.songs(event.slug));
    return c.body(null, 204);
  });
