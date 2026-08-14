import { Hono } from "hono";
import type { AppBindings } from "../env";
import { ApiError } from "../lib/errors";
import { parseBody, songSchema, isHoneypotTripped } from "../lib/validate";
import { EventRepository } from "../repositories/event-repository";
import { SongRepository } from "../repositories/song-repository";
import { bearerFrom, assertManageToken } from "../services/manage-auth";
import { EventService } from "../services/event-service";
import { SongService } from "../services/song-service";

function parseId(raw: string | undefined): number {
  const id = Number(raw);
  if (!Number.isInteger(id)) throw new ApiError(400, "invalid_input");
  return id;
}

export const songsRoute = new Hono<AppBindings>()
  .get("/", async (c) => {
    const events = new EventService(new EventRepository(c.env.DB));
    const event = await events.requireRow(c.req.param("slug") ?? "");

    const service = new SongService(new SongRepository(c.env.DB));
    return c.json({ songs: await service.list(event.id, c.get("clientKey")) });
  })
  .post("/", async (c) => {
    const input = parseBody(songSchema, await c.req.json().catch(() => ({})));
    if (isHoneypotTripped(input)) return c.body(null, 204);

    const events = new EventService(new EventRepository(c.env.DB));
    const event = await events.requireRow(c.req.param("slug") ?? "");

    const service = new SongService(new SongRepository(c.env.DB));
    const song = await service.suggest(event.id, c.get("clientKey"), input);
    return c.json({ song }, 201);
  })
  .post("/:id/votes", async (c) => {
    const songId = parseId(c.req.param("id"));

    const events = new EventService(new EventRepository(c.env.DB));
    const event = await events.requireRow(c.req.param("slug") ?? "");

    const service = new SongService(new SongRepository(c.env.DB));
    const song = await service.vote(event.id, songId, c.get("clientKey"));
    return c.json({ song }, 201);
  })
  .delete("/:id", async (c) => {
    const songId = parseId(c.req.param("id"));

    const events = new EventService(new EventRepository(c.env.DB));
    const event = await events.requireRow(c.req.param("slug") ?? "");
    await assertManageToken(event, bearerFrom(c.req.header("authorization")));

    const service = new SongService(new SongRepository(c.env.DB));
    await service.remove(event.id, songId);
    return c.body(null, 204);
  });
