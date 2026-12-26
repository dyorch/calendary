import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createEvent, del, get, post } from "./helpers";

const VISITOR = "10.9.9.9";

// Every test creates its own event so that nothing stored by one is seen by another.
let n = 0;
let slug: string;
let manage: { Authorization: string };

beforeEach(async () => {
  n += 1;
  const { event, manageToken } = await createEvent(`10.6.0.${n}`, { title: `Cache party ${n}` });
  slug = event.slug;
  manage = { Authorization: `Bearer ${manageToken}` };
});

/** Storing happens after the response is sent, so wait until it is there. */
async function warmUp(path: string) {
  await vi.waitFor(async () => {
    const response = await get(path, VISITOR);
    await response.arrayBuffer();
    expect(response.headers.get("X-Edge-Cache")).toBe("HIT");
  });
}

const publicPaths = () => ({
  "the event": `/api/events/${slug}`,
  "upcoming events": "/api/events",
  "the RSVP counters": `/api/events/${slug}/rsvps/summary`,
  "the messages": `/api/events/${slug}/wishes`,
  "the songs": `/api/events/${slug}/songs`,
});
type PublicRead = keyof ReturnType<typeof publicPaths>;

describe("public reads", () => {
  it.each<PublicRead>([
    "the event",
    "upcoming events",
    "the RSVP counters",
    "the messages",
    "the songs",
  ])("stores %s at the edge and serves it to other visitors", async (name) => {
    const path = publicPaths()[name];
    const first = await (await get(path, "10.6.9.1")).text();
    await warmUp(path);

    const second = await get(path, "10.6.9.2");
    expect(second.headers.get("X-Edge-Cache")).toBe("HIT");
    expect(await second.text()).toBe(first);
    // Browsers must revalidate: only the edge knows when a write purged it.
    expect(second.headers.get("Cache-Control")).toBe("no-cache");
  });

  it("answers from the edge without touching the database", async () => {
    await warmUp(`/api/events/${slug}/wishes`);
    await env.DB.exec("DROP TABLE wishes");
    expect((await get(`/api/events/${slug}/wishes`, VISITOR)).status).toBe(200);
  });

  it("replies 304 when the browser already has the latest version", async () => {
    const path = `/api/events/${slug}/wishes`;
    const etag = (await get(path, VISITOR)).headers.get("ETag");
    expect(etag).toBeTruthy();

    const unchanged = await get(path, VISITOR, { "If-None-Match": etag ?? "" });
    expect(unchanged.status).toBe(304);

    await post(path, { name: "Ana", message: "Hi" }, "10.6.9.3");
    const changed = await get(path, VISITOR, { "If-None-Match": etag ?? "" });
    expect(changed.status).toBe(200);
  });

  it("ignores the query string, so it cannot be used to skip the cache", async () => {
    await warmUp(`/api/events/${slug}`);
    const response = await get(`/api/events/${slug}?nocache=${Math.random()}`, VISITOR);
    expect(response.headers.get("X-Edge-Cache")).toBe("HIT");
  });

  it("does not store errors", async () => {
    const path = "/api/events/created-later";
    expect((await get(path, VISITOR)).status).toBe(404);
    const again = await get(path, VISITOR);
    expect(again.headers.get("X-Edge-Cache")).toBeNull();
    expect(again.headers.get("Cache-Control")).toBe("no-store");
  });
});

describe("a write is visible in the next read", () => {
  const addSong = async (title: string) =>
    (await (await post(`/api/events/${slug}/songs`, { title }, "10.6.9.4")).json<{
      song: { id: number };
    }>()).song.id;
  const addWish = async (message: string) =>
    (await (await post(`/api/events/${slug}/wishes`, { name: "Ana", message }, "10.6.9.4")).json<{
      wish: { id: number };
    }>()).wish.id;
  const read = async (path: string) => (await get(path, VISITOR)).text();

  it("new events", async () => {
    await warmUp("/api/events");
    await createEvent(`10.6.1.${n}`, { title: "Brand new" });
    expect(await read("/api/events")).toContain("Brand new");
  });

  it("RSVPs", async () => {
    const path = `/api/events/${slug}/rsvps/summary`;
    await warmUp(path);
    await post(`/api/events/${slug}/rsvps`, { name: "Ana", attending: true, guests: 2 }, "10.6.9.4");
    expect(JSON.parse(await read(path))).toMatchObject({
      summary: { attendingCount: 1, totalGuests: 2 },
    });
  });

  it("messages, posted and removed", async () => {
    const path = `/api/events/${slug}/wishes`;
    await warmUp(path);
    const id = await addWish("Hello");
    expect(await read(path)).toContain("Hello");

    await warmUp(path);
    await del(`${path}/${id}`, VISITOR, manage);
    expect(await read(path)).not.toContain("Hello");
  });

  it("songs: suggested, voted and removed", async () => {
    const path = `/api/events/${slug}/songs`;
    await warmUp(path);
    const id = await addSong("La Flaca");
    expect(await read(path)).toContain("La Flaca");

    await warmUp(path);
    await post(`${path}/${id}/votes`, {}, "10.6.9.5");
    expect(JSON.parse(await read(path))).toMatchObject({ songs: [{ votes: 1 }] });

    await warmUp(path);
    await del(`${path}/${id}`, VISITOR, manage);
    expect(await read(path)).not.toContain("La Flaca");
  });
});

describe("private responses are never stored", () => {
  it("whatever depends on the caller or on the manage token", async () => {
    const responses = {
      mine: await get(`/api/events/${slug}/rsvps/mine`, VISITOR),
      votes: await get(`/api/events/${slug}/songs/votes/mine`, VISITOR),
      guests: await get(`/api/events/${slug}/rsvps`, VISITOR, manage),
      rejected: await get(`/api/events/${slug}/rsvps`, VISITOR),
      created: await post(`/api/events/${slug}/wishes`, { name: "Ana", message: "Hi" }, VISITOR),
    };
    for (const [name, response] of Object.entries(responses)) {
      expect(response.headers.get("Cache-Control"), name).toBe("no-store");
      expect(response.headers.get("X-Edge-Cache"), name).toBeNull();
    }
  });

  it("one guest's answer does not reach another", async () => {
    await post(`/api/events/${slug}/rsvps`, { name: "Ana", attending: true }, "10.6.9.6");
    const path = `/api/events/${slug}/rsvps/mine`;
    expect(await (await get(path, "10.6.9.6")).text()).toContain("Ana");
    expect(await (await get(path, "10.6.9.7")).json()).toEqual({ rsvp: null });
  });
});
