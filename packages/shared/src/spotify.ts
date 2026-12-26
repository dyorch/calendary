const TRACK_URI = /^spotify:track:([A-Za-z0-9]{22})$/;
/** Links shared from some countries carry the language: `/intl-es/track/…`. */
const TRACK_PATH = /^\/(?:intl-[a-z-]+\/)?(?:embed\/)?track\/([A-Za-z0-9]{22})\/?$/i;

/** Id of the track people paste when they share a song. Null for anything else. */
export function parseSpotifyTrackId(text: string): string | null {
  const value = text.trim();
  const uri = TRACK_URI.exec(value);
  if (uri?.[1]) return uri[1];

  try {
    const url = new URL(value);
    if (url.hostname !== "open.spotify.com") return null;
    return TRACK_PATH.exec(url.pathname)?.[1] ?? null;
  } catch {
    return null;
  }
}

export const spotifyTrackUrl = (id: string) => `https://open.spotify.com/track/${id}`;

/** Public lookup of a track. It needs no account or key, and allows browsers. */
export const spotifyLookupUrl = (id: string) =>
  `https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyTrackUrl(id))}`;

export interface SpotifyTrack {
  id: string;
  title: string;
  imageUrl: string | null;
}

/** Reads a lookup response. Null when it does not look like a track. */
export function readSpotifyTrack(id: string, body: unknown): SpotifyTrack | null {
  if (typeof body !== "object" || body === null) return null;
  const { title, thumbnail_url: image } = body as Record<string, unknown>;
  if (typeof title !== "string" || title.trim() === "") return null;
  const isSafeImage = typeof image === "string" && image.startsWith("https://");
  return { id, title: title.trim(), imageUrl: isSafeImage ? image : null };
}
