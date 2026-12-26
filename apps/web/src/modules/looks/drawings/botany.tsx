interface PlacedProps {
  x: number;
  y: number;
  scale?: number;
  angle?: number;
}

const place = ({ x, y, angle = 0, scale = 1 }: PlacedProps) =>
  `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(0)}) scale(${scale})`;

export function Leaf({ length = 30, width = 10, color, ...at }: PlacedProps & { length?: number; width?: number; color: string }) {
  const [near, far] = [length * 0.3, length * 0.75];
  return (
    <path
      transform={place(at)}
      d={`M0 0 C${near} ${-width} ${far} ${-width} ${length} 0 C${far} ${width} ${near} ${width} 0 0Z`}
      fill={color}
    />
  );
}

export function Lemon({ color = "var(--accent)", ...at }: PlacedProps & { color?: string }) {
  return (
    <g transform={place(at)}>
      <path
        d="M-30 0 C-26 -4 -24 -8 -20 -13 C-8 -24 10 -24 20 -12 C23 -8 26 -4 31 0 C26 4 23 8 20 12 C10 24 -8 24 -20 13 C-24 8 -26 4 -30 0Z"
        fill={color}
      />
      <path d="M-12 -10 C-4 -16 6 -16 12 -11" fill="none" stroke="#FFFFFF" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

export function Blossom({ core, ...at }: PlacedProps & { core: string }) {
  return (
    <g transform={place(at)}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse key={angle} cy="-9" rx="6" ry="9" fill="#FFFFFF" transform={`rotate(${angle})`} />
      ))}
      <circle r="4.5" fill={core} />
    </g>
  );
}

export function Daisy(at: PlacedProps) {
  return (
    <g transform={place(at)}>
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse key={i} cy="-15" rx="6" ry="13" fill="#FFFFFF" transform={`rotate(${i * 36})`} />
      ))}
      <circle r="8" fill="var(--accent)" />
    </g>
  );
}

/** Olive branch in thin strokes, for both sides of an elegant title. */
export function Sprig({ className }: { className?: string }) {
  const [start, bend, end] = [[20, 300], [60, 120], [236, 26]] as const;
  const leaves = Array.from({ length: 11 }, (_, i) => {
    const t = (i + 1) / 12;
    const along = (axis: 0 | 1) =>
      (1 - t) ** 2 * start[axis] + 2 * t * (1 - t) * bend[axis] + t * t * end[axis];
    const slope = (axis: 0 | 1) =>
      2 * (1 - t) * (bend[axis] - start[axis]) + 2 * t * (end[axis] - bend[axis]);
    const angle = (Math.atan2(slope(1), slope(0)) * 180) / Math.PI;
    return { x: along(0), y: along(1), angle, length: 54 - t * 22, spread: 44 - t * 10 };
  });

  return (
    <svg viewBox="0 0 270 310" className={className} aria-hidden="true" stroke="var(--main)">
      <path d="M20 300 Q60 120 236 26" fill="none" strokeWidth="2" />
      <g strokeWidth="1.5">
        {leaves.flatMap(({ x, y, angle, length, spread }, i) =>
          ([-1, 1] as const).map((side) => (
            <Leaf
              key={`${i}${side}`}
              x={x}
              y={y}
              angle={angle + side * spread}
              length={length}
              width={length * 0.16}
              color={side < 0 ? "var(--main)" : "none"}
            />
          )),
        )}
      </g>
    </svg>
  );
}
