/**
 * What plays after a song: the first one in the queue that has not played yet.
 * The queue is read again each time, so a song that gains votes moves forward.
 */
export function nextTrack(queue: string[], played: ReadonlySet<string>): string | null {
  return queue.find((id) => !played.has(id)) ?? null;
}
