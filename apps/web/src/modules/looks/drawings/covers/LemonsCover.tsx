import { Leaf, Lemon } from "../botany";
import { Tile, TILE_SIZE } from "../patterns";
import { useSvgId } from "../use-svg-id";
import { Scene } from "./Scene";

const LEAF_GREEN = "#2E7D5B";
const CENTER = { x: 260, y: 210 };
const WREATH_RADIUS = 138;

const onWreath = (degrees: number) => {
  const t = (degrees * Math.PI) / 180;
  return {
    x: CENTER.x + WREATH_RADIUS * Math.cos(t),
    y: CENTER.y + WREATH_RADIUS * Math.sin(t),
  };
};

/** Two rings inside a wreath of lemons, on a wall of tiles. */
export function LemonsCover() {
  const tiles = useSvgId();
  return (
    <Scene>
      <defs>
        <pattern id={tiles} {...TILE_SIZE} patternUnits="userSpaceOnUse">
          <Tile />
        </pattern>
      </defs>
      <rect width="520" height="420" fill={`url(#${tiles})`} />
      <circle cx={CENTER.x} cy={CENTER.y} r="186" fill="var(--main)" />
      <circle cx={CENTER.x} cy={CENTER.y} r="174" fill="#FFFFFF" />

      {Array.from({ length: 30 }, (_, i) => (
        <Leaf
          key={i}
          {...onWreath(i * 12)}
          angle={i * 12 + 90 + (i % 2 === 0 ? -38 : 38)}
          length={40}
          width={12}
          color={LEAF_GREEN}
        />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <Lemon key={i} {...onWreath(10 + i * 45)} angle={10 + i * 45 + (i % 2 === 0 ? 70 : 20)} scale={0.98} />
      ))}

      <g fill="none" strokeWidth="12">
        <circle cx="236" cy="218" r="42" stroke="var(--main)" />
        <circle cx="284" cy="218" r="42" stroke="#E5AE0E" />
        <path d="M260 183 A42 42 0 0 1 278 218" stroke="var(--main)" />
      </g>
      <path d="M236 176 l-14 -16 8 -10 h12 l8 10z" fill="var(--tint)" />
    </Scene>
  );
}
