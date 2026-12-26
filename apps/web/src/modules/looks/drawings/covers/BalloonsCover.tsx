import { Confetti, CONFETTI_SIZE } from "../patterns";
import { useSvgId } from "../use-svg-id";
import { Scene } from "./Scene";

const WHITE = "#FFFFFF";
const BALLOONS: readonly (readonly [number, number, string])[] = [
  [150, 150, "var(--tint)"],
  [372, 140, "var(--main)"],
  [210, 92, "var(--main)"],
  [312, 84, "var(--accent)"],
  [262, 150, WHITE],
  [106, 232, "var(--main)"],
  [414, 226, WHITE],
  [190, 216, "var(--accent)"],
  [336, 212, "var(--tint)"],
];

export function BalloonsCover() {
  const confetti = useSvgId();
  return (
    <Scene>
      <defs>
        <pattern id={confetti} {...CONFETTI_SIZE} patternUnits="userSpaceOnUse">
          <Confetti colors={[WHITE, "var(--tint)"]} />
        </pattern>
      </defs>
      <rect width="520" height="420" fill="var(--soft)" />
      <rect width="520" height="420" fill={`url(#${confetti})`} opacity=".8" />

      <g fill="none" stroke="var(--deep)" strokeWidth="2.5">
        {BALLOONS.map(([x, y]) => (
          <path key={`${x}`} d={`M${x} ${y + 58} Q${(x + 260) / 2} ${y + 130} 260 330`} />
        ))}
      </g>
      {BALLOONS.map(([x, y, color]) => (
        <g key={x}>
          <ellipse cx={x} cy={y} rx="46" ry="55" fill={color} />
          <path d={`M${x - 7} ${y + 62} l7 -10 7 10Z`} fill={color} />
          <path
            d={`M${x - 24} ${y - 16} q4 -20 20 -24`}
            fill="none"
            stroke={color === WHITE ? "var(--tint)" : WHITE}
            strokeOpacity=".7"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
      ))}

      <rect x="184" y="322" width="152" height="98" fill={WHITE} />
      <rect x="172" y="300" width="176" height="34" rx="5" fill="var(--tint)" />
      <rect x="246" y="300" width="28" height="120" fill="var(--main)" />
      <path d="M260 302 C222 254 186 284 212 302Z M260 302 C298 254 334 284 308 302Z" fill="var(--main)" />

      {[76, 446].map((x) => (
        <g key={x}>
          <path d={`M${x} 312 l42 108 h-84Z`} fill="var(--main)" />
          <path d={`M${x - 13} 346 l33 18 M${x - 26} 378 l60 20`} stroke={WHITE} strokeWidth="9" />
          <circle cx={x} cy="310" r="13" fill="var(--accent)" />
        </g>
      ))}
    </Scene>
  );
}
