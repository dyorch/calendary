import type { EventDto, EventSummaryDto } from "@calendary/shared";
import { describe, expect, it } from "vitest";
import { createEvent, eventPayload, get, post, send } from "./helpers";

async function listedSlugs(): Promise<string[]> {
  // Reads go through the edge cache; writes purge it.
  const response = await get("/api/events", "10.9.9.9");
  const { events } = await response.json<{ events: EventSummaryDto[] }>();
  return events.map((event) => event.slug);
}

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

describe("private and public events", () => {
  it("is private unless the creator says otherwise", async () => {
    const { visibility: _, ...payload } = eventPayload({ title: "Quiet dinner" });
    const response = await post("/api/events", payload, "10.7.0.1");
    const { event } = await response.json<{ event: EventDto }>();

    expect(event.visibility).toBe("private");
    expect(await listedSlugs()).not.toContain(event.slug);
  });

  it("gives private events an address that cannot be guessed from the title", async () => {
    const { event } = await createEvent("10.7.0.2", { title: "Quiet dinner", visibility: "private" });
    expect(event.slug).toMatch(/^quiet-dinner-[a-z2-9]{10}$/);
    expect((await get("/api/events/quiet-dinner", "10.9.9.9")).status).toBe(404);
    expect((await get(`/api/events/${event.slug}`, "10.9.9.9")).status).toBe(200);
  });

  it("lists public events only", async () => {
    const open = await createEvent("10.7.0.3", { title: "Open party" });
    const closed = await createEvent("10.7.0.4", { title: "Closed party", visibility: "private" });
    const slugs = await listedSlugs();
    expect(slugs).toContain(open.event.slug);
    expect(slugs).not.toContain(closed.event.slug);
  });

  it("lets only the creator change it, and the list follows right away", async () => {
    const { event, manageToken } = await createEvent("10.7.0.5", { title: "Changing party" });
    const path = `/api/events/${event.slug}`;
    const makePrivate = JSON.stringify({ visibility: "private" });

    expect((await send("PATCH", path, makePrivate, "10.7.0.6")).status).toBe(401);
    expect(await listedSlugs()).toContain(event.slug);

    const changed = await send("PATCH", path, makePrivate, "10.7.0.5", bearer(manageToken));
    expect(changed.status).toBe(200);
    expect(await listedSlugs()).not.toContain(event.slug);
    const { event: current } = await (await get(path, "10.9.9.9")).json<{ event: EventDto }>();
    expect(current.visibility).toBe("private");
  });

  it("rejects an unknown visibility", async () => {
    const { event, manageToken } = await createEvent("10.7.0.7");
    const response = await send(
      "PATCH",
      `/api/events/${event.slug}`,
      JSON.stringify({ visibility: "secret" }),
      "10.7.0.7",
      bearer(manageToken),
    );
    expect(response.status).toBe(400);
  });
});
