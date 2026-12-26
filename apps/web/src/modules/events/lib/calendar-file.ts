import type { EventDto } from "@calendary/shared";

const escapeText = (text: string) =>
  text.replaceAll("\\", "\\\\").replaceAll(";", "\\;").replaceAll(",", "\\,").replaceAll("\n", "\\n");

/** 2027-01-23T20:00:00.000Z → 20270123T200000Z */
const toStamp = (iso: string) => iso.replace(/[-:]|\.\d+/g, "");

type CalendarEvent = Pick<
  EventDto,
  "slug" | "title" | "description" | "startsAt" | "createdAt" | "venue" | "address"
>;

/** The event in iCalendar format, which every calendar app can open. */
export function buildCalendarFile(event: CalendarEvent, pageUrl: string): string {
  const place = [event.venue, event.address].filter(Boolean).join(", ");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Calendary//ES",
    "BEGIN:VEVENT",
    `UID:${event.slug}@calendary.dyorch.com`,
    `DTSTAMP:${toStamp(event.createdAt)}`,
    `DTSTART:${toStamp(event.startsAt)}`,
    `SUMMARY:${escapeText(event.title)}`,
    ...(event.description ? [`DESCRIPTION:${escapeText(event.description)}`] : []),
    ...(place ? [`LOCATION:${escapeText(place)}`] : []),
    `URL:${pageUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export const calendarFileHref = (event: CalendarEvent, pageUrl: string) =>
  `data:text/calendar;charset=utf-8,${encodeURIComponent(buildCalendarFile(event, pageUrl))}`;
