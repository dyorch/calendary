import { Scene } from "./Scene";

const CYPRESSES = [[92, 330, 27], [150, 262, 22], [808, 330, 27], [750, 262, 22], [38, 230, 20], [862, 230, 20]] as const;
const ARCHES = 7;

/** Hacienda with arches among cypresses, in shades of a single color. */
export function HaciendaCover() {
  return (
    <Scene width={900} height={600} align="xMidYMax">
      <rect width="900" height="600" fill="var(--soft)" />
      <circle cx="450" cy="190" r="104" fill="var(--tint)" />
      <circle cx="450" cy="190" r="116" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
      <path d="M0 372 Q160 268 330 330 T640 312 T900 350 V600 H0Z" fill="var(--tint)" />
      <path d="M0 430 Q220 372 450 404 T900 412 V600 H0Z" fill="var(--mid)" fillOpacity=".55" />

      <path d="M392 214 L450 168 L508 214Z" fill="var(--main)" />
      <rect x="402" y="214" width="96" height="110" fill="#FFFFFF" />
      <path d="M428 292 V258 a22 22 0 0 1 44 0 V292Z" fill="var(--mid)" />
      <path d="M196 322 L226 282 H674 L704 322Z" fill="var(--main)" />
      <rect x="214" y="322" width="472" height="138" fill="#FFFFFF" />
      {Array.from({ length: ARCHES }, (_, i) => (
        <path
          key={i}
          d={`M${236 + i * 62} 460 V376 a24 24 0 0 1 48 0 V460Z`}
          fill={i === 3 ? "var(--main)" : "var(--mid)"}
        />
      ))}
      <rect x="204" y="458" width="492" height="8" fill="var(--tint)" />

      {CYPRESSES.map(([x, height, width]) => {
        const [top, belly, foot] = [486 - height, 486 - height * 0.62, 486 - height * 0.12];
        return (
          <g key={x} fill="var(--main)">
            <path
              d={`M${x} ${top} C${x + width * 1.15} ${belly} ${x + width} ${foot} ${x} 486 C${x - width} ${foot} ${x - width * 1.15} ${belly} ${x} ${top}Z`}
            />
            <rect x={x - 3} y="482" width="6" height="18" />
          </g>
        );
      })}
      <path d="M0 494 Q450 462 900 494 V600 H0Z" fill="var(--mid)" />
      <path d="M424 474 H476 Q500 540 610 600 H290 Q400 540 424 474Z" fill="var(--soft)" />
    </Scene>
  );
}
