const HALF_YEAR_MS = 183 * 86_400_000;

/** "Sábado, 23 de enero". The year only shows up when it could be confused. */
export function formatEventDate(iso: string, language: string, now = Date.now()): string {
  const date = new Date(iso);
  const isFarAway = Math.abs(date.getTime() - now) > HALF_YEAR_MS;
  const text = new Intl.DateTimeFormat(language, {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(isFarAway && { year: "numeric" }),
  }).format(date);
  return text.charAt(0).toLocaleUpperCase(language) + text.slice(1);
}

/** "8 de la noche", or "8:30 de la noche" when it is not on the hour. */
export function formatEventTime(iso: string, language: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat(language, {
    hour: "numeric",
    ...(date.getMinutes() !== 0 && { minute: "2-digit" }),
    hour12: true,
    dayPeriod: "long",
  }).format(date);
}

/** The two parts of a calendar sheet: "enero" and "23". */
export function calendarSheet(iso: string, language: string): { month: string; day: number } {
  const date = new Date(iso);
  return {
    month: new Intl.DateTimeFormat(language, { month: "long" }).format(date),
    day: date.getDate(),
  };
}
