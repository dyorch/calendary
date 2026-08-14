import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import {
  clientKeyFor,
  countRows,
  createEvent,
  eventPayload,
  futureIso,
  get,
  hoursAgoIso,
  post,
} from "./helpers";

describe("event creation", () => {
  it("creates an event and returns a one-time manage token", async () => {
    const response = await post("/api/events", eventPayload({ title: "Año Nuevo en Casa" }), "10.0.0.1");
    expect(response.status).toBe(201);

    const body = await response.json<{ event: Record<string, unknown>; manageToken: string }>();
    expect(body.manageToken).toMatch(/^[A-Za-z0-9_-]{40,}$/);
    // Diacritics are stripped and the slug is URL-safe.
    expect(body.event.slug).toBe("ano-nuevo-en-casa");
    // The API speaks camelCase and never leaks internal columns.
    expect(body.event.hostName).toBe("Alex");
    expect(body.event).not.toHaveProperty("host_name");
    expect(body.event).not.toHaveProperty("manage_token_hash");
    expect(body.event).not.toHaveProperty("creator_key");
    expect(body.event).not.toHaveProperty("id");
  });

  it("serves the created event publicly by slug", async () => {
    const { event } = await createEvent("10.0.0.2", { title: "Brunch" });
    const response = await get(`/api/events/${event.slug}`, "10.9.9.9");
    expect(response.status).toBe(200);
    const body = await response.json<{ event: { title: string } }>();
    expect(body.event.title).toBe("Brunch");
  });

  it("returns 404 with a stable code for unknown slugs", async () => {
    const response = await get("/api/events/does-not-exist", "10.0.0.3");
    expect(response.status).toBe(404);
    const body = await response.json<{ error: { code: string } }>();
    expect(body.error.code).toBe("event_not_found");
  });

  it("rejects invalid input with the offending fields", async () => {
    const response = await post(
      "/api/events",
      { title: "", hostName: "x".repeat(100), startsAt: "not-a-date" },
      "10.0.0.4",
    );
    expect(response.status).toBe(400);
    const body = await response.json<{ error: { code: string; fields: string[] } }>();
    expect(body.error.code).toBe("invalid_input");
    expect(body.error.fields).toEqual(expect.arrayContaining(["title", "hostName", "startsAt"]));
  });

  it("silently drops honeypot submissions without touching the database", async () => {
    const before = await countRows("events");
    const response = await post(
      "/api/events",
      eventPayload({ website: "http://spam.example" } as never),
      "10.0.0.5",
    );
    expect(response.status).toBe(204);
    expect(await countRows("events")).toBe(before);
  });

  it("deduplicates slugs for repeated titles", async () => {
    const first = await createEvent("10.0.0.6", { title: "Game Night" });
    const second = await createEvent("10.0.0.7", { title: "Game Night" });
    expect(first.event.slug).toBe("game-night");
    expect(second.event.slug).toMatch(/^game-night-[a-z2-9]{4}$/);
  });

  it("lists only upcoming events", async () => {
    await createEvent("10.0.1.1", { title: "Future Fest", startsAt: futureIso(10) });
    await createEvent("10.0.1.2", { title: "Past Fest", startsAt: hoursAgoIso(48) });

    const response = await get("/api/events", "10.9.9.9");
    const body = await response.json<{ events: { title: string }[] }>();
    const titles = body.events.map((e) => e.title);
    expect(titles).toContain("Future Fest");
    expect(titles).not.toContain("Past Fest");
  });
});

describe("event creation abuse limits (against the database)", () => {
  it("allows at most one event per client every 24 hours", async () => {
    const ip = "10.1.0.1";
    await createEvent(ip);

    const second = await post("/api/events", eventPayload({ title: "Another" }), ip);
    expect(second.status).toBe(429);
    expect(second.headers.get("Retry-After")).toMatch(/^\d+$/);
    const body = await second.json<{ error: { code: string; retryAfterSeconds: number } }>();
    expect(body.error.code).toBe("rate_limited");
    expect(body.error.retryAfterSeconds).toBeGreaterThan(0);
    expect(body.error.retryAfterSeconds).toBeLessThanOrEqual(24 * 3600);

    expect(await countRows("events")).toBe(1);
  });

  it("does not let one client's limit affect another client", async () => {
    await createEvent("10.1.0.2");
    const other = await post("/api/events", eventPayload({ title: "Other Client" }), "10.1.0.3");
    expect(other.status).toBe(201);
  });

  it("lifts the limit once the previous creation leaves the 24h window", async () => {
    const ip = "10.1.0.4";
    await createEvent(ip);

    // Age the row directly in D1: the limit must read real database state.
    const key = await clientKeyFor(ip);
    await env.DB.prepare("UPDATE events SET created_at = ? WHERE creator_key = ?")
      .bind(hoursAgoIso(25), key)
      .run();

    const again = await post("/api/events", eventPayload({ title: "After Window" }), ip);
    expect(again.status).toBe(201);
  });
});
