import { describe, expect, it } from "vitest";
import { countRows, createEvent, del, get, post } from "./helpers";

const rsvp = (overrides: Record<string, unknown> = {}) => ({
  name: "Dana",
  attending: true,
  guests: 2,
  message: "Can't wait",
  ...overrides,
});

describe("rsvps", () => {
  it("stores an rsvp and returns the public summary", async () => {
    const { event } = await createEvent("10.2.0.1");
    const response = await post(`/api/events/${event.slug}/rsvps`, rsvp(), "10.2.0.2");
    expect(response.status).toBe(201);

    const body = await response.json<{
      rsvp: { name: string; attending: boolean };
      summary: { attendingCount: number; totalGuests: number };
    }>();
    expect(body.rsvp.name).toBe("Dana");
    expect(body.summary).toMatchObject({ attendingCount: 1, totalGuests: 2 });
  });

  it("updates in place when the same client answers twice (no duplicate rows)", async () => {
    const { event } = await createEvent("10.2.1.1");
    const ip = "10.2.1.2";

    await post(`/api/events/${event.slug}/rsvps`, rsvp(), ip);
    const second = await post(
      `/api/events/${event.slug}/rsvps`,
      rsvp({ name: "Dana Updated", attending: false }),
      ip,
    );
    expect(second.status).toBe(201);

    expect(await countRows("rsvps")).toBe(1);
    const mine = await get(`/api/events/${event.slug}/rsvps/mine`, ip);
    const body = await mine.json<{ rsvp: { name: string; attending: boolean; guests: number } }>();
    expect(body.rsvp).toMatchObject({ name: "Dana Updated", attending: false, guests: 0 });
  });

  it("counts distinct clients separately", async () => {
    const { event } = await createEvent("10.2.2.1");
    await post(`/api/events/${event.slug}/rsvps`, rsvp({ guests: 1 }), "10.2.2.2");
    await post(`/api/events/${event.slug}/rsvps`, rsvp({ name: "Eli", guests: 0 }), "10.2.2.3");
    await post(
      `/api/events/${event.slug}/rsvps`,
      rsvp({ name: "Ana", attending: false }),
      "10.2.2.4",
    );

    const response = await get(`/api/events/${event.slug}/rsvps/summary`, "10.9.9.9");
    const body = await response.json<{
      summary: { attendingCount: number; totalGuests: number; notAttendingCount: number };
    }>();
    expect(body.summary).toEqual({ attendingCount: 2, totalGuests: 1, notAttendingCount: 1 });
  });

  it("rejects out-of-range guests", async () => {
    const { event } = await createEvent("10.2.3.1");
    const response = await post(`/api/events/${event.slug}/rsvps`, rsvp({ guests: 20 }), "10.2.3.2");
    expect(response.status).toBe(400);
  });

  it("exposes the full list only to the manage token holder", async () => {
    const { event, manageToken } = await createEvent("10.2.4.1");
    await post(`/api/events/${event.slug}/rsvps`, rsvp(), "10.2.4.2");

    const unauthorized = await get(`/api/events/${event.slug}/rsvps`, "10.2.4.3");
    expect(unauthorized.status).toBe(401);

    const wrongToken = await get(`/api/events/${event.slug}/rsvps`, "10.2.4.3", {
      Authorization: "Bearer not-the-token",
    });
    expect(wrongToken.status).toBe(401);

    const authorized = await get(`/api/events/${event.slug}/rsvps`, "10.2.4.3", {
      Authorization: `Bearer ${manageToken}`,
    });
    expect(authorized.status).toBe(200);
    const body = await authorized.json<{ rsvps: { name: string }[] }>();
    expect(body.rsvps).toHaveLength(1);
  });

  it("keeps rsvps scoped to their event", async () => {
    const a = await createEvent("10.2.5.1", { title: "Event A" });
    const b = await createEvent("10.2.5.2", { title: "Event B" });
    await post(`/api/events/${a.event.slug}/rsvps`, rsvp(), "10.2.5.3");

    const response = await get(`/api/events/${b.event.slug}/rsvps/summary`, "10.9.9.9");
    const body = await response.json<{ summary: { attendingCount: number } }>();
    expect(body.summary.attendingCount).toBe(0);
  });

  it("rejects rsvps for unknown events", async () => {
    const response = await post("/api/events/ghost/rsvps", rsvp(), "10.2.6.1");
    expect(response.status).toBe(404);
  });
});

describe("manage moderation", () => {
  it("deletes wishes only with a valid token", async () => {
    const { event, manageToken } = await createEvent("10.2.7.1");
    await post(
      `/api/events/${event.slug}/wishes`,
      { name: "Ana", message: "Feliz día" },
      "10.2.7.2",
    );
    const wishes = await get(`/api/events/${event.slug}/wishes`, "10.9.9.9");
    const [wish] = (await wishes.json<{ wishes: { id: number }[] }>()).wishes;
    expect(wish).toBeDefined();

    const unauthorized = await del(`/api/events/${event.slug}/wishes/${wish!.id}`, "10.2.7.3");
    expect(unauthorized.status).toBe(401);
    expect(await countRows("wishes")).toBe(1);

    const authorized = await del(`/api/events/${event.slug}/wishes/${wish!.id}`, "10.2.7.3", {
      Authorization: `Bearer ${manageToken}`,
    });
    expect(authorized.status).toBe(204);
    expect(await countRows("wishes")).toBe(0);
  });
});
