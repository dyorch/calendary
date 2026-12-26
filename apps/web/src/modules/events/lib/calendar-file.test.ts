import { describe, expect, it } from "vitest";
import { buildCalendarFile } from "./calendar-file";

const event = {
  slug: "party",
  title: "Dinner, drinks; dance",
  description: "Line one\nLine two",
  startsAt: "2027-01-24T01:00:00.000Z",
  createdAt: "2026-12-26T10:20:30.123Z",
  venue: "The Roof",
  address: null,
};

describe("buildCalendarFile", () => {
  it("describes the event in a way calendars understand", () => {
    const lines = buildCalendarFile(event, "https://calendary.dyorch.com/e/party").split("\r\n");
    expect(lines).toContain("DTSTART:20270124T010000Z");
    expect(lines).toContain("DTSTAMP:20261226T102030Z");
    expect(lines).toContain("SUMMARY:Dinner\\, drinks\\; dance");
    expect(lines).toContain("DESCRIPTION:Line one\\nLine two");
    expect(lines).toContain("LOCATION:The Roof");
  });

  it("leaves out what the event does not have", () => {
    const file = buildCalendarFile({ ...event, description: null, venue: null }, "https://x.test");
    expect(file).not.toMatch(/DESCRIPTION|LOCATION/);
  });
});
