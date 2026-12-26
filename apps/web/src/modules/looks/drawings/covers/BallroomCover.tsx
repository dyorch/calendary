import { Scene } from "./Scene";

const CENTER = 450;
/** Reach and height of each pair of arms of the chandelier. */
const ARMS = [[78, 196], [-78, 196], [140, 176], [-140, 176]] as const;

function Curtain() {
  return (
    <>
      <path d="M0 0 H250 C240 170 190 300 96 350 C120 440 128 520 116 600 H0Z" fill="var(--main)" />
      <path
        d="M60 0 C64 160 56 270 34 344 M130 0 C128 150 104 270 66 346 M196 0 C186 140 140 270 84 348 M52 366 C64 450 66 530 58 600"
        fill="none"
        stroke="var(--mid)"
        strokeWidth="4"
      />
      <path d="M0 338 Q60 372 108 340 L112 358 Q60 392 0 360Z" fill="var(--accent)" />
    </>
  );
}

/** Ballroom with a chandelier between curtains. */
export function BallroomCover() {
  return (
    <Scene width={900} height={600} align="xMidYMin">
      <rect width="900" height="600" fill="var(--soft)" />
      {[300, 450, 600].map((x) => (
        <g key={x}>
          <path d={`M${x - 56} 470 V250 a56 56 0 0 1 112 0 V470Z`} fill="#FFFFFF" />
          <path d={`M${x} 194 V470 M${x - 56} 300 h112 M${x - 56} 385 h112`} stroke="var(--tint)" strokeWidth="4" />
        </g>
      ))}
      <rect y="470" width="900" height="130" fill="var(--tint)" />
      <path
        d="M450 470 L160 600 M450 470 L740 600 M450 470 V600 M0 530 H900"
        stroke="var(--soft)"
        strokeWidth="3"
      />

      <path d="M450 0 V96" stroke="var(--accent)" strokeWidth="3" />
      <circle cx={CENTER} cy="104" r="9" fill="var(--accent)" />
      <path d="M450 112 V212" stroke="var(--accent)" strokeWidth="5" />
      {ARMS.map(([reach, y]) => {
        const x = CENTER + reach;
        return (
          <g key={reach}>
            <path
              d={`M450 212 C${CENTER + reach * 0.45} ${y + 72} ${x} ${y + 56} ${x} ${y}`}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="4"
            />
            <rect x={x - 11} y={y - 6} width="22" height="7" fill="var(--accent)" />
            <rect x={x - 5} y={y - 38} width="10" height="32" fill="#FFFFFF" />
            <path d={`M${x} ${y - 64} c9 12 7 20 0 24 c-7 -4 -9 -12 0 -24Z`} fill="var(--accent)" />
          </g>
        );
      })}
      <circle cx={CENTER} cy="226" r="12" fill="var(--accent)" />
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M${CENTER + i * 34} ${236 - Math.abs(i) * 8} l6 12 -6 12 -6 -12z`}
          fill="#FFFFFF"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />
      ))}

      <Curtain />
      <g transform="translate(900 0) scale(-1 1)">
        <Curtain />
      </g>
    </Scene>
  );
}
