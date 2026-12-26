import { parseSpotifyTrackId, readSpotifyTrack } from "@calendary/shared";
import { describe, expect, it } from "vitest";

const ID = "1zi7xx7UVEFkmKfv06H8x0";

describe("parseSpotifyTrackId", () => {
  it.each([
    `https://open.spotify.com/track/${ID}`,
    `https://open.spotify.com/track/${ID}?si=9f1c&utm_source=copy-link`,
    `https://open.spotify.com/intl-es/track/${ID}`,
    `  https://open.spotify.com/track/${ID}/  `,
    `spotify:track:${ID}`,
  ])("finds the track in %s", (link) => {
    expect(parseSpotifyTrackId(link)).toBe(ID);
  });

  it.each([
    "",
    "La Flaca",
    "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M",
    `https://example.com/track/${ID}`,
    "https://open.spotify.com/track/short",
  ])("rejects %j", (text) => {
    expect(parseSpotifyTrackId(text)).toBeNull();
  });
});

describe("readSpotifyTrack", () => {
  it("ignores pictures that are not served over https", () => {
    const track = readSpotifyTrack(ID, { title: " One Dance ", thumbnail_url: "javascript:alert(1)" });
    expect(track).toEqual({ id: ID, title: "One Dance", imageUrl: null });
  });

  it("does not take anything else for a track", () => {
    expect(readSpotifyTrack(ID, null)).toBeNull();
    expect(readSpotifyTrack(ID, { error: "nope" })).toBeNull();
  });
});
