import type { EventStyle, EventType } from "@calendary/shared";
import { atLeastAsLightAs, mix, readableOn } from "./color";

const WHITE = "#FFFFFF";
const BLACK = "#000000";
const YELLOW = "#FFC93C";

/** Colors of a page. The creator picks one; the rest come out of it. */
export interface Palette {
  ground: string;
  ink: string;
  /** The picked color, darkened or lightened until it can be read on the ground. */
  main: string;
  onMain: string;
  /** The one color that does not depend on the picked one. */
  accent: string;
  accentSoft: string;
  deep: string;
  mid: string;
  tint: string;
  line: string;
  soft: string;
  panel: string;
  /** Main button on top of a block of the main color. */
  cta: string;
  onCta: string;
}

const ACCENTS: Record<EventStyle, string> = {
  elegant: "#A58A4F",
  playful: YELLOW,
  casual: "#E8B23A",
  sweet: "#FFB27D",
  night: "#FFDFA6",
};

/**
 * Minimum contrast with white, both ways: as text and as the ground of a button.
 * Calligraphy needs more than a thick display face.
 */
const TEXT_CONTRAST: Record<Exclude<EventStyle, "night">, number> = {
  elegant: 8,
  playful: 4.5,
  casual: 4.5,
  sweet: 4.5,
};

function nightPalette(color: string): Palette {
  const ground = "#191430";
  return {
    ground,
    ink: WHITE,
    main: readableOn(ground, color, WHITE, 6),
    onMain: ground,
    accent: ACCENTS.night,
    accentSoft: ground,
    deep: ground,
    mid: "#3B3169",
    tint: "#574A88",
    line: "#352C60",
    soft: "#2E2655",
    panel: "#251E45",
    cta: ground,
    onCta: WHITE,
  };
}

export function buildPalette(type: EventType, style: EventStyle, color: string): Palette {
  if (style === "night") return nightPalette(color);

  const isElegant = style === "elegant";
  const ground = mix(color, WHITE, isElegant ? 0.985 : 0.96);
  const main = readableOn(WHITE, color, BLACK, TEXT_CONTRAST[style]);
  const deep = mix(main, BLACK, 0.62);
  const hue = atLeastAsLightAs(main, isElegant ? 0.34 : 0.42);
  const accent = ACCENTS[style];
  // Sweet pages and the wedding with lemons use the accent on their main button.
  const hasAccentCta = style === "sweet" || (style === "playful" && type === "wedding");

  return {
    ground,
    ink: isElegant ? main : deep,
    main,
    onMain: WHITE,
    accent,
    accentSoft: mix(accent, WHITE, 0.7),
    deep,
    mid: mix(hue, WHITE, isElegant ? 0.28 : 0.42),
    tint: mix(hue, WHITE, isElegant ? 0.72 : 0.58),
    line: mix(hue, WHITE, 0.72),
    soft: mix(hue, WHITE, isElegant ? 0.9 : 0.86),
    panel: WHITE,
    cta: hasAccentCta ? accent : deep,
    onCta: hasAccentCta ? deep : WHITE,
  };
}

const toKebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** The palette as CSS custom properties: `onMain` becomes `--on-main`. */
export function paletteVariables(palette: Palette): Record<`--${string}`, string> {
  return Object.fromEntries(
    Object.entries(palette).map(([name, value]) => [`--${toKebab(name)}`, value]),
  );
}
