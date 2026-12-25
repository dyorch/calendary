import { EVENT_TYPE_CONFIG, EVENT_TYPES } from "@calendary/shared";
import { describe, expect, it } from "vitest";
import { resolveTheme } from "./event-theme";

describe("resolveTheme", () => {
  it.each(EVENT_TYPES)("uses the theme configured for %s", (type) => {
    expect(resolveTheme({ type, dressCode: null })).toBe(EVENT_TYPE_CONFIG[type].theme);
    expect(resolveTheme({ type, dressCode: "Formal" })).toBe(EVENT_TYPE_CONFIG[type].theme);
  });

  it.each(["Total Black", "todos de negro", "Noir"])("goes dark for the dress code %s", (dressCode) => {
    expect(resolveTheme({ type: "wedding", dressCode })).toBe("noir");
  });
});
