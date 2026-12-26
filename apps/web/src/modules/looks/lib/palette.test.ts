import { EVENT_STYLES, EVENT_TYPES } from "@calendary/shared";
import { describe, expect, it } from "vitest";
import { contrast } from "./color";
import { buildPalette, paletteVariables } from "./palette";

// The swatches of the form, and the worst colors somebody could pick by hand.
const COLORS = [
  "#D91E6E", "#2346D1", "#1F7F5C", "#6B35C9", "#B5452C", "#1F3B30", "#5A1B3C", "#12707F",
  "#FFFFFF", "#FFFF00", "#7FFFD4", "#808080", "#000000",
];

const AA = 4.5;

describe("buildPalette", () => {
  it.each(EVENT_STYLES)("can be read with any color in the %s style", (style) => {
    for (const type of EVENT_TYPES) {
      for (const color of COLORS) {
        const p = buildPalette(type, style, color);
        const pairs = {
          "text on the page": [p.ink, p.ground],
          "text on soft blocks": [p.ink, p.soft],
          "text on panels": [p.ink, p.panel],
          "text on the main color": [p.onMain, p.main],
          "main button": [p.onCta, p.cta],
          "text on the accent": [p.deep, p.accent],
        } as const;
        for (const [name, [text, ground]] of Object.entries(pairs)) {
          expect(contrast(text, ground), `${name} (${type}, ${color})`).toBeGreaterThanOrEqual(AA);
        }
      }
    }
  });

  it("keeps the picked color when it can already be read", () => {
    expect(buildPalette("birthday", "playful", "#D91E6E").main).toBe("#D91E6E");
  });

  it("goes down to the page as custom properties", () => {
    const variables = paletteVariables(buildPalette("birthday", "playful", "#D91E6E"));
    expect(variables).toMatchObject({ "--main": "#D91E6E", "--on-main": "#FFFFFF" });
  });
});
