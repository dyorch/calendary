import { env } from "cloudflare:test";
import { COVER_MAX_BYTES, type EventDto } from "@calendary/shared";
import { beforeEach, describe, expect, it } from "vitest";
import { createEvent, del, get, send } from "./helpers";

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff, 0xe0];
const image = (signature: number[], size = 64) => {
  const bytes = new Uint8Array(size);
  bytes.set(signature);
  return bytes;
};

let n = 0;
let ip: string;
let event: EventDto;
let auth: { Authorization: string };

beforeEach(async () => {
  n += 1;
  ip = `10.10.0.${n}`;
  const created = await createEvent(ip, { title: `Cover party ${n}` });
  event = created.event;
  auth = { Authorization: `Bearer ${created.manageToken}` };
});

const upload = (body: BodyInit, headers: Record<string, string> = auth) =>
  send("PUT", `/api/events/${event.slug}/cover`, body, ip, headers);

async function storedPhotos() {
  return (await env.COVERS.list()).objects.length;
}

describe("cover photos", () => {
  it("stores the photo and serves it with its real type", async () => {
    expect(event.coverUrl).toBeNull();
    const response = await upload(image(PNG), { ...auth, "Content-Type": "text/html" });
    expect(response.status).toBe(200);
    const { event: updated } = await response.json<{ event: EventDto }>();
    expect(updated.coverUrl).toMatch(/^\/api\/covers\/[a-z2-9]{24}$/);

    const photo = await get(updated.coverUrl ?? "", "10.9.9.9");
    expect(photo.headers.get("Content-Type")).toBe("image/png");
    expect(photo.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(new Uint8Array(await photo.arrayBuffer())).toEqual(image(PNG));

    const page = await (await get(`/api/events/${event.slug}`, "10.9.9.9")).json<{ event: EventDto }>();
    expect(page.event.coverUrl).toBe(updated.coverUrl);
  });

  it("only accepts them from the creator of the event", async () => {
    expect((await upload(image(PNG), {})).status).toBe(401);
    expect((await upload(image(PNG), { Authorization: "Bearer nope" })).status).toBe(401);
    expect(await storedPhotos()).toBe(0);
  });

  it("rejects files that are not photos, whatever they claim to be", async () => {
    const response = await upload("<script>alert(1)</script>", { ...auth, "Content-Type": "image/png" });
    expect(response.status).toBe(415);
    expect(await storedPhotos()).toBe(0);
  });

  it("rejects photos over the limit", async () => {
    const response = await upload(image(JPEG, COVER_MAX_BYTES + 1));
    expect(response.status).toBe(413);
    expect(await storedPhotos()).toBe(0);
  });

  it("keeps a single photo per event and deletes it when asked", async () => {
    const first = await (await upload(image(PNG))).json<{ event: EventDto }>();
    await upload(image(JPEG));
    expect(await storedPhotos()).toBe(1);
    expect((await get(first.event.coverUrl ?? "", "10.9.9.9")).status).toBe(404);

    const removed = await del(`/api/events/${event.slug}/cover`, ip, auth);
    expect((await removed.json<{ event: EventDto }>()).event.coverUrl).toBeNull();
    expect(await storedPhotos()).toBe(0);
  });
});
