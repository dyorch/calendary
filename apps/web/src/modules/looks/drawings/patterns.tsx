// Pieces that repeat to make a pattern. Each one comes with its size, to be
// passed to <PatternFill>. Colors are the custom properties of the page.

const turn = (degrees: number, x: number, y: number) => `rotate(${degrees} ${x} ${y})`;

export function Pennants({ colors }: { colors: string[] }) {
  return (
    <>
      <path d={`M0 5 H${56 * colors.length}`} stroke="var(--deep)" strokeWidth="4" />
      {colors.map((color, i) => (
        <path key={i} d={`M${i * 56 + 4} 5 h48 l-24 49 Z`} fill={color} />
      ))}
    </>
  );
}
export const pennantsSize = (count: number) => ({ width: 56 * count, height: 60 });

/** x, y, and how much each piece is turned. */
const CONFETTI: readonly (readonly [number, number, number])[] = [
  [30, 38, 20], [96, 22, 140], [158, 52, 60], [226, 28, 100], [292, 60, 15],
  [58, 98, 75], [122, 112, 160], [190, 104, 35], [258, 122, 120], [306, 140, 50],
  [24, 164, 10], [86, 172, 90], [150, 178, 145], [214, 186, 70], [276, 204, 30],
  [46, 232, 130], [112, 240, 55], [176, 252, 5], [240, 258, 95], [300, 276, 155],
  [22, 294, 40], [84, 300, 110], [146, 304, 80], [210, 302, 20],
];
export const CONFETTI_SIZE = { width: 320, height: 320 };

function ConfettiPiece({ x, y, angle, kind, color }: { x: number; y: number; angle: number; kind: number; color: string }) {
  const transform = turn(angle, x, y);
  switch (kind) {
    case 0:
      return <circle cx={x} cy={y} r="6" fill={color} />;
    case 1:
      return <rect x={x - 9} y={y - 3.5} width="18" height="7" rx="2" fill={color} transform={transform} />;
    case 2:
      return (
        <path
          d={`M${x - 10} ${y} q5 -9 10 0 t10 0`}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          transform={transform}
        />
      );
    default:
      return <path d={`M${x} ${y - 8} l8 14 h-16 Z`} fill={color} transform={transform} />;
  }
}

export function Confetti({ colors }: { colors: string[] }) {
  return CONFETTI.map(([x, y, angle], i) => (
    <ConfettiPiece
      key={i}
      x={x}
      y={y}
      angle={angle}
      kind={i % 4}
      color={colors[i % colors.length] ?? "currentColor"}
    />
  ));
}

/** The same pieces in a row, for a strip. */
const CONFETTI_ROW_HEIGHTS = [16, 40, 24, 46, 14, 36, 22, 44];
export const CONFETTI_ROW_SIZE = { width: 360, height: 58 };

export function ConfettiRow({ colors }: { colors: string[] }) {
  return Array.from({ length: 15 }, (_, i) => (
    <ConfettiPiece
      key={i}
      x={16 + i * 24}
      y={CONFETTI_ROW_HEIGHTS[i % CONFETTI_ROW_HEIGHTS.length] ?? 24}
      angle={(i * 53) % 170}
      kind={i % 4}
      color={colors[i % colors.length] ?? "currentColor"}
    />
  ));
}

/** Tile with a flower in the middle and quarters of a circle in the corners. */
export const TILE_SIZE = { width: 80, height: 80 };
export function Tile() {
  const corners = [[0, 0], [80, 0], [0, 80], [80, 80]] as const;
  return (
    <>
      <rect width="80" height="80" fill="#FFFFFF" />
      {corners.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="24" fill="var(--main)" />
          <circle cx={x} cy={y} r="15" fill="#FFFFFF" />
          <circle cx={x} cy={y} r="8" fill="var(--accent)" />
        </g>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse
          key={i}
          cx="40"
          cy="25"
          rx="5.5"
          ry="11"
          fill={i % 2 === 0 ? "var(--main)" : "var(--tint)"}
          transform={turn(i * 45, 40, 40)}
        />
      ))}
      <circle cx="40" cy="40" r="6.5" fill="var(--accent)" />
      <rect x=".75" y=".75" width="78.5" height="78.5" fill="none" stroke="var(--main)" strokeOpacity=".28" strokeWidth="1.5" />
    </>
  );
}

export const SCALLOPS_SIZE = { width: 192, height: 40 };
export function Scallops() {
  return (
    <>
      <circle cx="32" cy="0" r="34" fill="var(--main)" />
      <circle cx="96" cy="0" r="34" fill="var(--tint)" />
      <circle cx="160" cy="0" r="34" fill="var(--accent)" />
    </>
  );
}

export const MOONS_SIZE = { width: 180, height: 180 };
export function Moons({ color }: { color: string }) {
  return (
    <g fill={color}>
      <path d="M44 26 a20 20 0 1 0 14 30 a16 16 0 0 1 -14 -30z" />
      <path d="M132 118 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1z" />
      <circle cx="140" cy="40" r="6" />
      <circle cx="52" cy="130" r="8" />
      <circle cx="90" cy="86" r="4" />
    </g>
  );
}

export const ZIGZAG_SIZE = { width: 40, height: 72 };
export function Zigzag() {
  return Array.from({ length: 4 }, (_, i) => (
    <path
      key={i}
      d={`M-4 ${26 + i * 14} l20 -18 20 18 20 -18 20 18`}
      fill="none"
      stroke={i % 2 === 0 ? "var(--main)" : "var(--tint)"}
      strokeWidth="8"
    />
  ));
}

export function Gingham({ size }: { size: number }) {
  return (
    <>
      <rect width={size} height={size} fill="#FFFFFF" />
      <rect width={size / 2} height={size} fill="var(--main)" fillOpacity=".38" />
      <rect width={size} height={size / 2} fill="var(--main)" fillOpacity=".38" />
    </>
  );
}

export const STRIPES_SIZE = { width: 56, height: 56 };
export function Stripes() {
  return <path d="M0 56 L56 0 M-14 14 L14 -14 M42 70 L70 42" stroke="var(--panel)" strokeOpacity=".45" strokeWidth="12" />;
}

export const RINGS_SIZE = { width: 80, height: 80 };
export function Rings() {
  const corners = [[0, 0], [80, 0], [0, 80], [80, 80]] as const;
  return (
    <g fill="var(--soft)">
      <circle cx="40" cy="40" r="26" fill="none" stroke="var(--soft)" strokeWidth="5" />
      <circle cx="40" cy="40" r="7" />
      {corners.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="12" />
      ))}
    </g>
  );
}
