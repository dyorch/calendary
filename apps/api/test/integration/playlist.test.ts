import { describe, expect, it } from "vitest";
import { countRows, createEvent, get, post } from "./helpers";

const song = (n: number) => ({ title: `Track ${n}`, artist: "Artist", suggestedBy: "Ana" });

describe("playlist abuse limits (against the database)", () => {
  it("allows at most 3 song suggestions per client per event per day", async () => {
    const { event } = await createEvent("10.4.0.1");
    const ip = "10.4.0.2";

    for (let i = 1; i <= 3; i++) {
      const response = await post(`/api/events/${event.slug}/songs`, song(i), ip);
      expect(response.status).toBe(201);
    }

    const fourth = await post(`/api/events/${event.slug}/songs`, song(4), ip);
    expect(fourth.status).toBe(429);
    expect(await countRows("songs")).toBe(3);
  });
});

describe("song votes", () => {
  it("accepts one vote per client per song, rejecting duplicates at the database", async () => {
    const { event } = await createEvent("10.4.1.1");
    const created = await post(`/api/events/${event.slug}/songs`, song(1), "10.4.1.2");
    const { song: dto } = await created.json<{ song: { id: number } }>();

    const first = await post(`/api/events/${event.slug}/songs/${dto.id}/votes`, {}, "10.4.1.3");
    expect(first.status).toBe(201);
    const firstBody = await first.json<{ song: { votes: number } }>();
    expect(firstBody.song.votes).toBe(1);

    const duplicate = await post(`/api/events/${event.slug}/songs/${dto.id}/votes`, {}, "10.4.1.3");
    expect(duplicate.status).toBe(409);
    const dupBody = await duplicate.json<{ error: { code: string } }>();
    expect(dupBody.error.code).toBe("already_voted");
    expect(await countRows("song_votes")).toBe(1);

    const otherClient = await post(`/api/events/${event.slug}/songs/${dto.id}/votes`, {}, "10.4.1.4");
    expect(otherClient.status).toBe(201);
    const otherBody = await otherClient.json<{ song: { votes: number } }>();
    expect(otherBody.song.votes).toBe(2);
  });

  it("orders the playlist by votes", async () => {
    const { event } = await createEvent("10.4.2.1");
    const first = await post(`/api/events/${event.slug}/songs`, song(1), "10.4.2.2");
    const second = await post(`/api/events/${event.slug}/songs`, song(2), "10.4.2.3");
    const a = (await first.json<{ song: { id: number } }>()).song;
    const b = (await second.json<{ song: { id: number } }>()).song;

    await post(`/api/events/${event.slug}/songs/${b.id}/votes`, {}, "10.4.2.4");
    await post(`/api/events/${event.slug}/songs/${b.id}/votes`, {}, "10.4.2.5");
    await post(`/api/events/${event.slug}/songs/${a.id}/votes`, {}, "10.4.2.6");

    const list = await get(`/api/events/${event.slug}/songs`, "10.9.9.9");
    const body = await list.json<{ songs: { title: string; votes: number }[] }>();
    expect(body.songs.map((s) => [s.title, s.votes])).toEqual([
      ["Track 2", 2],
      ["Track 1", 1],
    ]);
  });

  it("tells each client which songs it voted for, and keeps that out of the public list", async () => {
    const { event } = await createEvent("10.4.4.1");
    const created = await post(`/api/events/${event.slug}/songs`, song(1), "10.4.4.2");
    await post(`/api/events/${event.slug}/songs`, song(2), "10.4.4.2");
    const { song: voted } = await created.json<{ song: { id: number } }>();
    await post(`/api/events/${event.slug}/songs/${voted.id}/votes`, {}, "10.4.4.3");

    const mine = await get(`/api/events/${event.slug}/songs/votes/mine`, "10.4.4.3");
    expect(await mine.json()).toEqual({ songIds: [voted.id] });

    const someoneElse = await get(`/api/events/${event.slug}/songs/votes/mine`, "10.4.4.4");
    expect(await someoneElse.json()).toEqual({ songIds: [] });

    const list = await get(`/api/events/${event.slug}/songs`, "10.4.4.3");
    expect(await list.text()).not.toContain("votedByMe");
  });

  it("returns 404 when voting for a song outside the event", async () => {
    const { event } = await createEvent("10.4.3.1");
    const response = await post(`/api/events/${event.slug}/songs/9999/votes`, {}, "10.4.3.2");
    expect(response.status).toBe(404);
  });
});
