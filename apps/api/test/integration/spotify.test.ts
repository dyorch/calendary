import { fetchMock } from "cloudflare:test";
import type { SongDto } from "@calendary/shared";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { countRows, createEvent, post } from "./helpers";

const TRACK = "1zi7xx7UVEFkmKfv06H8x0";
const LINK = `https://open.spotify.com/track/${TRACK}?si=abc123`;

beforeAll(() => {
  fetchMock.activate();
  fetchMock.disableNetConnect();
});
afterEach(() => fetchMock.assertNoPendingInterceptors());

function spotifyAnswers(status: number, body: object = {}) {
  fetchMock
    .get("https://open.spotify.com")
    .intercept({ path: (path) => path.startsWith("/oembed?url=") && path.includes(TRACK) })
    .reply(status, body);
}

async function errorCode(response: Response) {
  return (await response.json<{ error: { code: string } }>()).error.code;
}

describe("songs from a Spotify link", () => {
  it("takes the title and the picture from Spotify, not from the guest", async () => {
    spotifyAnswers(200, { title: "One Dance", thumbnail_url: "https://image-cdn.example/one.jpg" });
    const { event } = await createEvent("10.11.0.1");
    const response = await post(
      `/api/events/${event.slug}/songs`,
      { spotifyUrl: LINK, title: "Buy my stuff", suggestedBy: "Ana" },
      "10.11.0.2",
    );
    expect(response.status).toBe(201);
    const { song } = await response.json<{ song: SongDto }>();
    expect(song).toMatchObject({
      title: "One Dance",
      spotifyId: TRACK,
      imageUrl: "https://image-cdn.example/one.jpg",
      suggestedBy: "Ana",
    });
  });

  it("does not add the same track twice to an event", async () => {
    spotifyAnswers(200, { title: "One Dance" });
    const { event } = await createEvent("10.11.1.1");
    const path = `/api/events/${event.slug}/songs`;
    expect((await post(path, { spotifyUrl: LINK }, "10.11.1.2")).status).toBe(201);

    const repeated = await post(path, { spotifyUrl: `spotify:track:${TRACK}` }, "10.11.1.3");
    expect(repeated.status).toBe(409);
    expect(await errorCode(repeated)).toBe("song_exists");
    expect(await countRows("songs")).toBe(1);
  });

  it.each([
    [404, 404, "track_not_found"],
    [503, 502, "spotify_unavailable"],
    [429, 502, "spotify_unavailable"],
  ])("saves nothing when Spotify answers %i", async (upstream, status, code) => {
    spotifyAnswers(upstream);
    const { event } = await createEvent(`10.11.2.${upstream % 200}`);
    const response = await post(`/api/events/${event.slug}/songs`, { spotifyUrl: LINK }, "10.11.2.250");
    expect(response.status).toBe(status);
    expect(await errorCode(response)).toBe(code);
    expect(await countRows("songs")).toBe(0);
  });

  it.each([
    "https://evil.example/track/1zi7xx7UVEFkmKfv06H8x0",
    "https://open.spotify.com/album/1zi7xx7UVEFkmKfv06H8x0",
    "https://open.spotify.com.evil.example/track/1zi7xx7UVEFkmKfv06H8x0",
    "one dance",
  ])("never calls anywhere for %s", async (spotifyUrl) => {
    const { event } = await createEvent("10.11.3.1");
    const response = await post(`/api/events/${event.slug}/songs`, { spotifyUrl }, "10.11.3.2");
    expect(response.status).toBe(400);
  });

  it("still takes songs written by hand, and needs one or the other", async () => {
    const { event } = await createEvent("10.11.4.1");
    const path = `/api/events/${event.slug}/songs`;
    const manual = await post(path, { title: "La Flaca", artist: "Jarabe de Palo" }, "10.11.4.2");
    expect((await manual.json<{ song: SongDto }>()).song).toMatchObject({ spotifyId: null, imageUrl: null });

    const empty = await post(path, { suggestedBy: "Ana" }, "10.11.4.3");
    expect(empty.status).toBe(400);
  });
});
