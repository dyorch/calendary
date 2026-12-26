import { describe, expect, it } from "vitest";
import { resolveLook } from "./look";

const look = (...[type, style]: [Parameters<typeof resolveLook>[0], Parameters<typeof resolveLook>[1]]) => {
  const { cover, ornament, digits } = resolveLook(type, style, "#D91E6E");
  return { cover, ornament, digits };
};

describe("resolveLook", () => {
  it("draws the same party in each style", () => {
    expect(look("wedding", "elegant")).toEqual({ cover: "hacienda", ornament: null, digits: "arch" });
    expect(look("wedding", "playful")).toEqual({ cover: "lemons", ornament: "tiles", digits: "tile" });
    expect(look("wedding", "casual")).toEqual({ cover: "picnic", ornament: "gingham", digits: "note" });
  });

  it("keeps what each party is about", () => {
    expect(look("birthday", "playful")).toEqual({ cover: "balloons", ornament: "bunting", digits: "candle" });
    expect(look("birthday", "night").cover).toBe("balloons");
    expect(look("farewell", "sweet").cover).toBe("flight");
  });

  it("falls back to the icon for types without a scene", () => {
    expect(look("graduation", "playful").cover).toBe("icon");
  });
});
