import type { ReactNode } from "react";
import { PatternFill } from "../drawings/PatternFill";
import {
  Confetti,
  CONFETTI_SIZE,
  Moons,
  MOONS_SIZE,
  Rings,
  RINGS_SIZE,
  Stripes,
  STRIPES_SIZE,
} from "../drawings/patterns";
import type { Look } from "../lib/look";
import { useLook } from "../lib/look-context";

function resolveGround({ style, digits }: Look): { width: number; height: number; drawing: ReactNode } | null {
  switch (style) {
    case "playful":
      if (digits === "tile") return { ...RINGS_SIZE, drawing: <Rings /> };
      return { ...CONFETTI_SIZE, drawing: <Confetti colors={["var(--soft)", "var(--accent-soft)"]} /> };
    case "sweet":
      return { ...MOONS_SIZE, drawing: <Moons color="var(--soft)" /> };
    case "night":
      return { ...STRIPES_SIZE, drawing: <Stripes /> };
    default:
      return null;
  }
}

/** Quiet pattern behind the whole page. */
export function Ground() {
  const ground = resolveGround(useLook());
  if (!ground) return null;
  const { drawing, ...size } = ground;
  return (
    <PatternFill {...size} className="ground">
      {drawing}
    </PatternFill>
  );
}
