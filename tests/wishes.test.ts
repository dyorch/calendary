import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { clientKeyFor, countRows, createEvent, get, hoursAgoIso, post } from "./helpers";

const wish = (n: number) => ({ name: "Ana", message: `Wish number ${n}` });

describe("wish wall abuse limits (against the database)", () => {
  it("allows at most 5 wishes per client per event per hour", async () => {
    const { event } = await createEvent("10.3.0.1");
    const ip = "10.3.0.2";

    for (let i = 1; i <= 5; i++) {
      const response = await post(`/api/events/${event.slug}/wishes`, wish(i), ip);
      expect(response.status).toBe(201);
    }

    const sixth = await post(`/api/events/${event.slug}/wishes`, wish(6), ip);
    expect(sixth.status).toBe(429);
    const body = await sixth.json<{ error: { code: string; retryAfterSeconds: number } }>();
    expect(body.error.code).toBe("rate_limited");
    expect(body.error.retryAfterSeconds).toBeLessThanOrEqual(3600);
    expect(await countRows("wishes")).toBe(5);

    // A different client still can post.
    const other = await post(`/api/events/${event.slug}/wishes`, wish(7), "10.3.0.3");
    expect(other.status).toBe(201);
  });

  it("frees a slot once a wish leaves the 1h window", async () => {
    const { event } = await createEvent("10.3.1.1");
    const ip = "10.3.1.2";
    for (let i = 1; i <= 5; i++) {
      await post(`/api/events/${event.slug}/wishes`, wish(i), ip);
    }

    const key = await clientKeyFor(ip);
    await env.DB.prepare(
      "UPDATE wishes SET created_at = ? WHERE id = (SELECT MIN(id) FROM wishes WHERE client_key = ?)",
    )
      .bind(hoursAgoIso(2), key)
      .run();

    const again = await post(`/api/events/${event.slug}/wishes`, wish(6), ip);
    expect(again.status).toBe(201);
  });

  it("scopes the limit per event", async () => {
    const a = await createEvent("10.3.2.1", { title: "A" });
    const b = await createEvent("10.3.2.2", { title: "B" });
    const ip = "10.3.2.3";

    for (let i = 1; i <= 5; i++) {
      await post(`/api/events/${a.event.slug}/wishes`, wish(i), ip);
    }
    const onOtherEvent = await post(`/api/events/${b.event.slug}/wishes`, wish(1), ip);
    expect(onOtherEvent.status).toBe(201);
  });

  it("lists wishes newest first and validates input", async () => {
    const { event } = await createEvent("10.3.3.1");
    await post(`/api/events/${event.slug}/wishes`, wish(1), "10.3.3.2");
    await post(`/api/events/${event.slug}/wishes`, wish(2), "10.3.3.3");

    const list = await get(`/api/events/${event.slug}/wishes`, "10.9.9.9");
    const body = await list.json<{ wishes: { message: string }[] }>();
    expect(body.wishes.map((w) => w.message)).toEqual(["Wish number 2", "Wish number 1"]);

    const invalid = await post(`/api/events/${event.slug}/wishes`, { name: "", message: "" }, "10.3.3.4");
    expect(invalid.status).toBe(400);
  });
});
