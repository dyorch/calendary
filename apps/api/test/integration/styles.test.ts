import { EVENT_TYPE_CONFIG, EVENT_TYPES } from "@calendary/shared";
import { describe, expect, it } from "vitest";
import { createEvent, eventPayload, post } from "./helpers";

describe("event styles", () => {
  it.each(EVENT_TYPES)("starts %s with the look its type suggests", async (type) => {
    const { event } = await createEvent(`10.8.0.${EVENT_TYPES.indexOf(type) + 1}`, { type });
    const { style, color } = EVENT_TYPE_CONFIG[type];
    expect(event).toMatchObject({ style, color });
  });

  it("keeps the style and the color the creator picked", async () => {
    const { event } = await createEvent("10.8.1.1", {
      type: "wedding",
      style: "casual",
      color: "#6b35c9",
    });
    expect(event).toMatchObject({ style: "casual", color: "#6B35C9" });
  });

  it("gives a style its own color when only the style was picked", async () => {
    const { event } = await createEvent("10.8.1.2", { type: "birthday", style: "night" });
    expect(event).toMatchObject({ style: "night", color: "#FFA63D" });
  });

  it.each([{ style: "gothic" }, { color: "red" }, { color: "#fff;background:url(x)" }])(
    "rejects %o",
    async (overrides) => {
      const response = await post("/api/events", eventPayload(overrides as never), "10.8.1.3");
      expect(response.status).toBe(400);
    },
  );
});
