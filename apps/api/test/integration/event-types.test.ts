import { env } from "cloudflare:test";
import { EVENT_TYPE_CONFIG, EVENT_TYPES, type EventDto } from "@calendary/shared";
import { describe, expect, it } from "vitest";
import { countRows, createEvent, eventPayload, futureIso, get, post } from "./helpers";

const withoutPlaylist = EVENT_TYPES.filter((type) => !EVENT_TYPE_CONFIG[type].playlist);

describe("event types", () => {
  it.each(EVENT_TYPES.map((type, i) => ({ type, ip: `10.5.0.${i + 1}` })))(
    "stores and serves a $type",
    async ({ type, ip }) => {
      const { event } = await createEvent(ip, { type, title: `Party ${type}` });
      expect(event.type).toBe(type);

      const detail = await get(`/api/events/${event.slug}`, "10.9.9.9");
      expect((await detail.json<{ event: EventDto }>()).event.type).toBe(type);

      const list = await get("/api/events", "10.9.9.9");
      expect((await list.json<{ events: EventDto[] }>()).events[0]?.type).toBe(type);
    },
  );

  it("falls back to general when the client does not send a type", async () => {
    const { event } = await createEvent("10.5.1.1");
    expect(event.type).toBe("general");
  });

  it("rejects unknown types without storing anything", async () => {
    const response = await post(
      "/api/events",
      { ...eventPayload(), type: "funeral" },
      "10.5.1.2",
    );
    expect(response.status).toBe(400);
    const body = await response.json<{ error: { code: string; fields: string[] } }>();
    expect(body.error).toMatchObject({ code: "invalid_input", fields: ["type"] });
    expect(await countRows("events")).toBe(0);
  });

  it("treats rows written before the type column as birthdays", async () => {
    await env.DB.prepare(
      `INSERT INTO events (slug, title, host_name, starts_at, manage_token_hash, creator_key)
       VALUES ('legacy', 'Legacy', 'Alex', ?, 'hash', 'key')`,
    )
      .bind(futureIso())
      .run();

    const response = await get("/api/events/legacy", "10.9.9.9");
    expect((await response.json<{ event: EventDto }>()).event.type).toBe("birthday");
  });
});

describe("types without a playlist", () => {
  it("exist, so the rule below is actually exercised", () => {
    expect(withoutPlaylist.length).toBeGreaterThan(0);
  });

  it.each(withoutPlaylist.map((type, i) => ({ type, ip: `10.5.2.${i + 1}` })))(
    "$type rejects reading and suggesting songs",
    async ({ type, ip }) => {
      const { event } = await createEvent(ip, { type });

      const list = await get(`/api/events/${event.slug}/songs`, "10.5.3.1");
      expect(list.status).toBe(404);

      const suggestion = await post(`/api/events/${event.slug}/songs`, { title: "Song" }, "10.5.3.1");
      expect(suggestion.status).toBe(404);
      const body = await suggestion.json<{ error: { code: string } }>();
      expect(body.error.code).toBe("playlist_unavailable");
      expect(await countRows("songs")).toBe(0);
    },
  );
});
