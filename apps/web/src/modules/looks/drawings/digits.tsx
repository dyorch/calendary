// Digits of the countdown, one drawing per kind. `tilt` turns the ones that
// would not sit perfectly straight in real life.
import type { DigitArt } from "../lib/look";
import { useSvgId } from "./use-svg-id";

interface DigitProps {
  value: string;
  tilt: number;
}

const text = { textAnchor: "middle", fontFamily: "var(--font-digits)" } as const;

function CandleDigit({ value }: DigitProps) {
  const stripes = useSvgId();
  return (
    <svg viewBox="0 0 104 196" className="digit" aria-hidden="true">
      <defs>
        <pattern id={stripes} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="22" height="22" fill="var(--main)" />
          <rect width="10" height="22" fill="var(--mid)" />
        </pattern>
      </defs>
      <path d="M52 2 C64 18 66 28 52 40 C38 28 40 18 52 2Z" fill="#FFB01F" />
      <path d="M52 17 C58 26 58 32 52 37 C46 32 46 26 52 17Z" fill="#FFF3A3" />
      <path d="M52 38 V66" stroke="var(--deep)" strokeWidth="5" strokeLinecap="round" />
      <text
        {...text}
        x="52"
        y="186"
        fontSize="158"
        fill={`url(#${stripes})`}
        stroke="#FFFFFF"
        strokeWidth="12"
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {value}
      </text>
    </svg>
  );
}

function TileDigit({ value }: DigitProps) {
  const corners = [[11, 11, 0], [109, 11, 90], [109, 129, 180], [11, 129, 270]] as const;
  return (
    <svg viewBox="0 0 120 140" className="digit" aria-hidden="true">
      <rect x="2" y="2" width="116" height="136" rx="6" fill="#FFFFFF" stroke="var(--main)" strokeWidth="4" />
      <rect x="11" y="11" width="98" height="118" rx="3" fill="none" stroke="var(--main)" strokeWidth="2" />
      {corners.map(([x, y, angle]) => (
        <g key={angle} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <path d="M0 0 H26 A26 26 0 0 1 0 26 Z" fill="var(--main)" />
          <circle cx="8" cy="8" r="5" fill="var(--accent)" />
        </g>
      ))}
      <text {...text} x="60" y="105" fontSize="98" fill="var(--main)">
        {value}
      </text>
    </svg>
  );
}

function SheetDigit({ value }: DigitProps) {
  return (
    <svg viewBox="0 0 100 128" className="digit" aria-hidden="true">
      <rect x="1.5" y="1.5" width="97" height="125" rx="10" fill="#FFFFFF" stroke="var(--main)" strokeWidth="3" />
      <path d="M0 10 a10 10 0 0 1 10 -10 H90 a10 10 0 0 1 10 10 V28 H0Z" fill="var(--main)" />
      <circle cx="28" cy="14" r="5" fill="#FFFFFF" />
      <circle cx="72" cy="14" r="5" fill="#FFFFFF" />
      <text {...text} x="50" y="106" fontSize="88" fill="var(--deep)">
        {value}
      </text>
    </svg>
  );
}

function NoteDigit({ value, tilt }: DigitProps) {
  return (
    <svg viewBox="0 0 112 136" className="digit" aria-hidden="true">
      <g transform={`rotate(${tilt} 56 70)`}>
        <rect x="4" y="12" width="104" height="120" rx="3" fill="#FFFFFF" stroke="var(--line)" strokeWidth="2" />
        <text {...text} x="56" y="108" fontSize="112" fill="var(--deep)">
          {value}
        </text>
        <rect x="34" y="2" width="44" height="20" fill="var(--accent)" fillOpacity=".92" transform="rotate(-4 56 12)" />
      </g>
    </svg>
  );
}

function BlockDigit({ value, tilt }: DigitProps) {
  return (
    <svg viewBox="0 0 136 136" className="digit" aria-hidden="true">
      <g transform={`rotate(${tilt} 60 128)`}>
        <path d="M8 32 L32 10 H132 L108 32Z" fill="var(--soft)" />
        <path d="M108 32 L132 10 V108 L108 132Z" fill="var(--mid)" />
        <rect x="6" y="30" width="104" height="104" rx="10" fill="var(--tint)" />
        <rect x="16" y="40" width="84" height="84" rx="8" fill="#FFFFFF" />
        <text {...text} x="58" y="110" fontSize="78" fontWeight="700" fill="var(--deep)">
          {value}
        </text>
      </g>
    </svg>
  );
}

function FlapDigit({ value }: DigitProps) {
  return (
    <svg viewBox="0 0 100 132" className="digit" aria-hidden="true">
      <rect width="100" height="132" rx="10" fill="#352C60" />
      <rect y="66" width="100" height="66" rx="10" fill="#2B2350" />
      <text {...text} x="50" y="104" fontSize="104" fill="var(--main)">
        {value}
      </text>
      <path d="M0 66 H100" stroke="#100C22" strokeWidth="4" />
      <rect x="-3" y="57" width="7" height="18" fill="#100C22" />
      <rect x="96" y="57" width="7" height="18" fill="#100C22" />
    </svg>
  );
}

const DIGITS: Record<Exclude<DigitArt, "arch">, (props: DigitProps) => React.ReactNode> = {
  candle: CandleDigit,
  tile: TileDigit,
  sheet: SheetDigit,
  note: NoteDigit,
  block: BlockDigit,
  flap: FlapDigit,
};

/** A number as elegant pages show it: whole, under an arch. */
function ArchNumber({ value, caption }: { value: string; caption: string | undefined }) {
  return (
    <span className="arch">
      <span className="arch__value">{value}</span>
      {caption && <span className="arch__caption">{caption}</span>}
    </span>
  );
}

interface NumberArtProps {
  art: DigitArt;
  /** The number, already padded. */
  value: string;
  /** Only arches have room for it. */
  caption?: string;
}

export function NumberArt({ art, value, caption }: NumberArtProps) {
  if (art === "arch") return <ArchNumber value={value} caption={caption} />;
  const Digit = DIGITS[art];
  return (
    <span className={`digits digits--${art}`}>
      {[...value].map((digit, i) => (
        <span key={i} className="digits__cell">
          <Digit value={digit} tilt={i % 2 === 0 ? -3 : 3} />
        </span>
      ))}
    </span>
  );
}
