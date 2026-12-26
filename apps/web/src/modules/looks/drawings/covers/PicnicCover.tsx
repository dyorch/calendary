import { Daisy, Leaf } from "../botany";
import { Gingham } from "../patterns";
import { useSvgId } from "../use-svg-id";
import { Scene } from "./Scene";

const STEM_GREEN = "#5E7F57";
const CABLES = [{ y: 34, sag: 58, bulbs: 9 }, { y: 10, sag: 40, bulbs: 7 }];
const STEMS = [[252, 196, 168], [260, 258, 140], [266, 322, 164], [256, 226, 206], [264, 294, 204]] as const;
const DAISIES = [[196, 164, 1.35], [258, 136, 1.5], [324, 160, 1.35], [224, 206, 1.05], [296, 202, 1.05]] as const;

/** Table outdoors with flowers, lemonade and lights. */
export function PicnicCover() {
  const cloth = useSvgId();
  return (
    <Scene>
      <defs>
        <pattern id={cloth} width="40" height="40" patternUnits="userSpaceOnUse">
          <Gingham size={40} />
        </pattern>
      </defs>
      <rect width="520" height="420" fill="var(--soft)" />

      {CABLES.map(({ y, sag, bulbs }) => (
        <g key={y}>
          <path d={`M-10 ${y} Q260 ${y + 2 * sag} 530 ${y}`} fill="none" stroke="var(--deep)" strokeWidth="3" />
          {Array.from({ length: bulbs }, (_, i) => {
            const t = (i + 1) / (bulbs + 1);
            const x = -10 + 540 * t;
            const cableY = y + 4 * t * (1 - t) * sag;
            return (
              <g key={i}>
                <rect x={x - 5} y={cableY} width="10" height="10" fill="var(--deep)" />
                <circle cx={x} cy={cableY + 20} r="12" fill="var(--accent)" />
              </g>
            );
          })}
        </g>
      ))}

      <rect y="318" width="520" height="102" fill={`url(#${cloth})`} />
      <rect y="314" width="520" height="7" fill="var(--main)" />

      <g fill="none" stroke={STEM_GREEN} strokeWidth="5">
        {STEMS.map(([from, to, y]) => (
          <path key={to} d={`M${from} 262 Q${(from + to) / 2} ${y + 50} ${to} ${y}`} />
        ))}
      </g>
      <Leaf x={238} y={226} angle={-150} length={34} width={9} color={STEM_GREEN} />
      <Leaf x={284} y={222} angle={-30} length={34} width={9} color={STEM_GREEN} />
      {DAISIES.map(([x, y, scale]) => (
        <Daisy key={x} x={x} y={y} scale={scale} />
      ))}

      <path
        d="M218 252 H302 V270 Q316 278 316 296 V334 Q316 348 302 348 H218 Q204 348 204 334 V296 Q204 278 218 270Z"
        fill="#FFFFFF"
      />
      <path d="M204 304 H316 V334 Q316 348 302 348 H218 Q204 348 204 334Z" fill="var(--tint)" fillOpacity=".55" />
      <rect x="214" y="246" width="92" height="12" rx="4" fill="var(--main)" />

      {([[96, 1], [424, -1]] as const).map(([x, side]) => (
        <g key={x}>
          <path d={`M${x + side * 10} 268 l${side * 16} -62`} stroke="var(--main)" strokeWidth="7" strokeLinecap="round" />
          <path d={`M${x - 34} 262 h68 l-8 94 h-52Z`} fill="#FFFFFF" />
          <path d={`M${x - 31} 290 h62 l-5 66 h-52Z`} fill="var(--accent)" fillOpacity=".75" />
          <circle cx={x - side * 30} cy="262" r="17" fill="var(--accent)" />
          <circle cx={x - side * 30} cy="262" r="11" fill="#FFF4CF" />
        </g>
      ))}
    </Scene>
  );
}
