interface PlacedProps {
  x: number;
  y: number;
  scale?: number;
  angle?: number;
}

const place = ({ x, y, angle = 0, scale = 1 }: PlacedProps) =>
  `translate(${x} ${y}) rotate(${angle}) scale(${scale})`;

export function Duck({ body, beak, eye, wing, ...at }: PlacedProps & Record<"body" | "beak" | "eye" | "wing", string>) {
  return (
    <g transform={place(at)}>
      <path
        d="M-44 8 C-50 -10 -34 -8 -26 -4 C-14 -6 0 -4 6 -8 C-4 -34 34 -46 40 -18 C46 6 34 34 -2 34 C-28 34 -42 26 -44 8Z"
        fill={body}
      />
      <path d="M36 -22 C50 -26 58 -18 56 -14 C50 -8 42 -8 37 -10Z" fill={beak} />
      <circle cx="25" cy="-22" r="4.5" fill={eye} />
      <path d="M-24 8 C-14 0 2 2 8 10 C2 24 -18 24 -24 8Z" fill={wing} />
    </g>
  );
}

export function Plane({ body, wing, window, ...at }: PlacedProps & Record<"body" | "wing" | "window", string>) {
  return (
    <g transform={place(at)}>
      <path d="M6 -10 L-36 -74 H-10 L48 -10Z M-82 -8 L-104 -42 H-84 L-56 -8Z" fill={wing} />
      <path
        d="M-96 -2 C-96 -18 -60 -20 -30 -20 H58 C92 -20 112 -8 112 2 C112 14 88 22 56 22 H-46 C-78 22 -96 14 -96 -2Z"
        fill={body}
      />
      <path d="M4 10 L-44 76 H-16 L46 10Z" fill={wing} />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={-40 + i * 19} cy="-4" r="5.5" fill={window} />
      ))}
      <path d="M78 -13 C94 -10 100 -5 103 0 H76Z" fill={window} />
    </g>
  );
}
