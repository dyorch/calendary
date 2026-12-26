import { describe, expect, it } from "vitest";
import { calendarSheet, formatEventDate, formatEventTime } from "./format-date";

// Without an offset, so they mean the same local time wherever the tests run.
const evening = new Date("2027-01-23T20:00:00").toISOString();
const halfPast = new Date("2027-01-23T20:30:00").toISOString();
const monthBefore = Date.parse("2026-12-26T00:00:00Z");

describe("event dates", () => {
  it("reads like people say it", () => {
    expect(formatEventDate(evening, "es", monthBefore)).toBe("Sábado, 23 de enero");
    expect(formatEventTime(evening, "es")).toBe("8 de la noche");
    expect(formatEventTime(halfPast, "es")).toBe("8:30 de la noche");
    expect(formatEventDate(evening, "en", monthBefore)).toBe("Saturday, January 23");
  });

  it("adds the year when the event is far away", () => {
    const yearBefore = Date.parse("2026-01-10T00:00:00Z");
    expect(formatEventDate(evening, "es", yearBefore)).toBe("Sábado, 23 de enero de 2027");
  });

  it("splits the date for a calendar sheet", () => {
    expect(calendarSheet(evening, "es")).toEqual({ month: "enero", day: 23 });
  });
});
