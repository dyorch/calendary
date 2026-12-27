const HOUR_MS = 3_600_000;

export function nowIso(): string {
  return new Date().toISOString();
}

export function hoursAgoIso(hours: number): string {
  return new Date(Date.now() - hours * HOUR_MS).toISOString();
}

export function daysFromNowIso(days: number): string {
  return new Date(Date.now() + days * 24 * HOUR_MS).toISOString();
}

/** Seconds until `startedAtIso + windowHours` elapses (never below 1). */
export function secondsUntilWindowEnds(startedAtIso: string, windowHours: number): number {
  const endsAt = Date.parse(startedAtIso) + windowHours * HOUR_MS;
  return Math.max(1, Math.ceil((endsAt - Date.now()) / 1000));
}
