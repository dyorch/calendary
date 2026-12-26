import type { ReactNode } from "react";
import { PatternFill } from "../drawings/PatternFill";
import {
  CONFETTI_ROW_SIZE,
  ConfettiRow,
  Gingham,
  Pennants,
  pennantsSize,
  Scallops,
  SCALLOPS_SIZE,
  Tile,
  TILE_SIZE,
  Zigzag,
  ZIGZAG_SIZE,
} from "../drawings/patterns";
import type { OrnamentArt } from "../lib/look";
import { useLook } from "../lib/look-context";

const COLORS = ["var(--main)", "var(--tint)", "var(--accent)"];

const STRIPS: Record<OrnamentArt, { width: number; height: number; drawing: ReactNode }> = {
  bunting: { ...pennantsSize(COLORS.length), drawing: <Pennants colors={COLORS} /> },
  confetti: { ...CONFETTI_ROW_SIZE, drawing: <ConfettiRow colors={COLORS} /> },
  tiles: { ...TILE_SIZE, drawing: <Tile /> },
  scallops: { ...SCALLOPS_SIZE, drawing: <Scallops /> },
  zigzag: { ...ZIGZAG_SIZE, drawing: <Zigzag /> },
  gingham: { width: 32, height: 32, drawing: <Gingham size={32} /> },
};
/** Rows of the pattern in the strip, when one is too thin. */
const ROWS: Partial<Record<OrnamentArt, number>> = { gingham: 2 };
/** Drawings that hang from the edge: at the bottom they are upside down. */
const HANGING: readonly OrnamentArt[] = ["bunting", "scallops"];

export function Ornament({ edge }: { edge: "top" | "bottom" }) {
  const { ornament } = useLook();
  if (!ornament) return null;

  const { width, height, drawing } = STRIPS[ornament];
  const isFlipped = edge === "bottom" && HANGING.includes(ornament);
  return (
    <div
      className={`ornament${isFlipped ? " ornament--flipped" : ""}`}
      style={{ height: height * (ROWS[ornament] ?? 1) }}
    >
      <PatternFill width={width} height={height}>
        {drawing}
      </PatternFill>
    </div>
  );
}
