import { Duck } from "../creatures";
import { Moons, MOONS_SIZE } from "../patterns";
import { useSvgId } from "../use-svg-id";
import { Scene } from "./Scene";

/** x, and where each string starts and ends. */
const STRINGS = [[74, 94, 196], [168, 66, 262], [260, 56, 176], [352, 66, 268], [446, 94, 200]] as const;

export function CribMobileCover() {
  const sky = useSvgId();
  return (
    <Scene>
      <defs>
        <pattern id={sky} {...MOONS_SIZE} patternUnits="userSpaceOnUse">
          <Moons color="#FFFFFF" />
        </pattern>
      </defs>
      <rect width="520" height="420" fill="var(--soft)" />
      <rect width="520" height="420" fill={`url(#${sky})`} opacity=".45" />

      <g fill="none" stroke="var(--deep)" strokeLinecap="round">
        <path d="M260 -4 V52" strokeWidth="6" />
        <path d="M70 96 Q260 10 450 96" strokeWidth="11" />
        {STRINGS.map(([x, from, to]) => (
          <path key={x} d={`M${x} ${from} V${to}`} strokeWidth="3" />
        ))}
      </g>
      <circle cx="260" cy="54" r="14" fill="var(--accent)" />

      <path d="M92 196 a48 48 0 1 0 28 72 a38 38 0 0 1 -28 -72z" fill="#FFFFFF" />
      <Duck x={160} y={300} scale={1.15} body="var(--accent)" beak="var(--deep)" eye="var(--deep)" wing="#FFFFFF" />
      <path
        d="M260 174 l16 34 38 4 -28 26 8 37 -34 -19 -34 19 8 -37 -28 -26 38 -4z"
        fill="var(--main)"
      />
      <path d="M302 318 a24 24 0 0 1 6 -47 a34 34 0 0 1 64 -6 a28 28 0 0 1 30 53z" fill="#FFFFFF" />
      <path
        d="M322 330 v16 M352 330 v22 M382 330 v16"
        stroke="var(--main)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M446 262 C412 238 416 206 434 206 C442 206 446 213 446 217 C446 213 450 206 458 206 C476 206 480 238 446 262Z"
        fill="var(--accent)"
      />
      <path d={`M0 420 V392 q26 -26 52 0 ${"t52 0 ".repeat(9)}V420Z`} fill="var(--tint)" />
    </Scene>
  );
}
