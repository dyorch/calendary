import type { EventStyle, EventType } from "@calendary/shared";
import { buildPalette, type Palette } from "./palette";

export type CoverArt =
  | "balloons"
  | "lemons"
  | "crib-mobile"
  | "flight"
  | "picnic"
  | "hacienda"
  | "ballroom"
  /** The icon of the event type, for types without a scene of their own. */
  | "icon";
export type OrnamentArt = "bunting" | "confetti" | "tiles" | "scallops" | "zigzag" | "gingham";
export type DigitArt = "arch" | "candle" | "tile" | "sheet" | "note" | "block" | "flap";

/** Everything that changes from one page to another. */
export interface Look {
  type: EventType;
  style: EventStyle;
  palette: Palette;
  cover: CoverArt;
  /** Strip at the top and the bottom. Elegant pages have a frame instead. */
  ornament: OrnamentArt | null;
  digits: DigitArt;
}

const SCENES: Partial<Record<EventType, CoverArt>> = {
  birthday: "balloons",
  wedding: "lemons",
  baby_shower: "crib-mobile",
  farewell: "flight",
};
/** Outdoor lunches, whatever the reason. */
const PICNICS: readonly EventType[] = ["wedding", "anniversary", "quinceanera", "general"];

function resolveCover(type: EventType, style: EventStyle): CoverArt {
  if (style === "elegant") return type === "wedding" ? "hacienda" : "ballroom";
  if (style === "casual" && PICNICS.includes(type)) return "picnic";
  // A wall of white tiles would be the brightest thing on a dark page.
  if (style === "night" && type === "wedding") return "icon";
  return SCENES[type] ?? "icon";
}

function resolvePlayful(type: EventType): Pick<Look, "ornament" | "digits"> {
  switch (type) {
    case "wedding":
      return { ornament: "tiles", digits: "tile" };
    case "birthday":
      return { ornament: "bunting", digits: "candle" };
    case "graduation":
      return { ornament: "bunting", digits: "sheet" };
    default:
      return { ornament: "confetti", digits: "sheet" };
  }
}

const DECORATION: Record<Exclude<EventStyle, "playful">, Pick<Look, "ornament" | "digits">> = {
  elegant: { ornament: null, digits: "arch" },
  casual: { ornament: "gingham", digits: "note" },
  sweet: { ornament: "scallops", digits: "block" },
  night: { ornament: "zigzag", digits: "flap" },
};

/** The type decides what is drawn; the style, how. */
export function resolveLook(type: EventType, style: EventStyle, color: string): Look {
  return {
    type,
    style,
    palette: buildPalette(type, style, color),
    cover: resolveCover(type, style),
    ...(style === "playful" ? resolvePlayful(type) : DECORATION[style]),
  };
}
