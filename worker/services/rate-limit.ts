import { rateLimited } from "../lib/errors";
import { hoursAgoIso, secondsUntilWindowEnds } from "../lib/time";

interface Window {
  max: number;
  windowHours: number;
}

/**
 * Sliding-window limit backed by the rows already in the database.
 * `fetchTimesSince` must return creation timestamps inside the window,
 * oldest first; when the window is full, the caller gets a 429 with the
 * seconds until the oldest row falls out of it.
 */
export async function enforceWindow(
  window: Window,
  fetchTimesSince: (sinceIso: string) => Promise<string[]>,
): Promise<void> {
  const times = await fetchTimesSince(hoursAgoIso(window.windowHours));
  if (times.length < window.max) return;
  const oldest = times[0];
  throw rateLimited(oldest ? secondsUntilWindowEnds(oldest, window.windowHours) : 60);
}
