import type { ReactNode } from "react";
import type { EventType } from "@calendary/shared";
import { Blossom, Leaf, Lemon } from "./botany";
import { Duck, Plane } from "./creatures";

const LEAF_GREEN = "#2E7D5B";

const ICONS: Record<EventType, ReactNode> = {
  birthday: (
    <>
      <path d="M10 116 V84 a10 10 0 0 1 10 -10 H100 a10 10 0 0 1 10 10 V116Z" fill="var(--main)" />
      <path
        d="M10 84 a10 10 0 0 1 10 -10 H100 a10 10 0 0 1 10 10 v6 q-8 14 -16 0 q-8 12 -17 0 q-9 16 -18 0 q-8 12 -17 0 q-8 14 -16 0 q-8 10 -16 0Z"
        fill="#FFFFFF"
      />
      {[32, 60, 88].map((x) => (
        <g key={x}>
          <rect x={x - 6} y="38" width="12" height="38" rx="3" fill="var(--deep)" />
          <path d={`M${x - 6} 52 l12 -8 m-12 22 l12 -8`} stroke="#FFFFFF" strokeWidth="4" />
          <path d={`M${x} 10 c10 12 9 19 0 24 c-9 -5 -10 -12 0 -24Z`} fill="var(--accent)" />
        </g>
      ))}
    </>
  ),
  quinceanera: (
    <>
      <path d="M12 92 L4 32 L36 58 L60 14 L84 58 L116 32 L108 92Z" fill="var(--accent)" />
      <rect x="12" y="88" width="96" height="20" rx="5" fill="var(--deep)" />
      <g fill="var(--main)">
        <circle cx="4" cy="30" r="8" />
        <circle cx="60" cy="13" r="8" />
        <circle cx="116" cy="30" r="8" />
      </g>
      <g fill="#FFFFFF">
        <circle cx="34" cy="98" r="5.5" />
        <circle cx="60" cy="98" r="5.5" />
        <circle cx="86" cy="98" r="5.5" />
      </g>
    </>
  ),
  baby_shower: (
    <>
      <Duck x={56} y={66} scale={1.18} body="var(--accent)" beak="var(--main)" eye="var(--deep)" wing="#00000018" />
      <path
        d="M2 104 q10 -10 20 0 t20 0 t20 0 t20 0 t20 0 t20 0"
        fill="none"
        stroke="var(--deep)"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </>
  ),
  wedding: (
    <>
      <Lemon x={80} y={52} angle={38} scale={1.05} color="#F2B01E" />
      <Leaf x={60} y={30} angle={-160} length={46} width={14} color={LEAF_GREEN} />
      <Leaf x={62} y={30} angle={-20} length={46} width={14} color={LEAF_GREEN} />
      <Lemon x={50} y={82} angle={-20} scale={1.45} />
      <Blossom x={60} y={34} scale={1.35} core="var(--main)" />
    </>
  ),
  anniversary: (
    <>
      <circle cx="60" cy="60" r="56" fill="var(--deep)" />
      <g fill="none" stroke="#FFFFFF" strokeOpacity=".25" strokeWidth="2">
        <circle cx="60" cy="60" r="48" />
        <circle cx="60" cy="60" r="41" />
        <circle cx="60" cy="60" r="34" />
      </g>
      <circle cx="60" cy="60" r="25" fill="var(--accent)" />
      <path
        d="M60 76 C44 64 46 50 54 50 C58 50 60 54 60 56 C60 54 62 50 66 50 C74 50 76 64 60 76Z"
        fill="var(--main)"
      />
    </>
  ),
  graduation: (
    <>
      <path d="M26 58 V86 C36 102 84 102 94 86 V58Z" fill="var(--main)" />
      <path d="M60 18 L118 46 L60 74 L2 46Z" fill="var(--deep)" />
      <path d="M60 46 L104 56 V88" fill="none" stroke="var(--accent)" strokeWidth="5" />
      <path d="M97 86 h14 l4 24 h-22z" fill="var(--accent)" />
      <circle cx="60" cy="46" r="5" fill="var(--accent)" />
    </>
  ),
  baptism: (
    <>
      <path
        d="M60 104 C20 96 4 64 14 42 C24 22 44 18 60 18 C76 18 96 22 106 42 C116 64 100 96 60 104Z"
        fill="var(--tint)"
      />
      <g fill="none" stroke="var(--deep)" strokeWidth="4.5" strokeLinecap="round">
        {[26, 43, 60, 77, 94].map((x) => (
          <path key={x} d={`M60 100 Q${(x + 60) / 2} 60 ${x} 28`} />
        ))}
      </g>
      <rect x="42" y="94" width="36" height="16" rx="6" fill="var(--accent)" />
    </>
  ),
  farewell: <Plane x={60} y={62} scale={0.56} angle={-24} body="var(--deep)" wing="var(--main)" window="#FFFFFF" />,
  general: (
    <>
      <rect x="12" y="20" width="96" height="92" rx="8" fill="#FFFFFF" stroke="var(--deep)" strokeWidth="5" />
      <path d="M12 28 a8 8 0 0 1 8 -8 H100 a8 8 0 0 1 8 8 V46 H12Z" fill="var(--deep)" />
      <rect x="31" y="8" width="10" height="24" rx="5" fill="var(--main)" />
      <rect x="79" y="8" width="10" height="24" rx="5" fill="var(--main)" />
      <path d="M60 56 l7 14 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2z" fill="var(--accent)" />
    </>
  ),
};

export function EventTypeIcon({ type, className }: { type: EventType; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} overflow="visible" aria-hidden="true">
      {ICONS[type]}
    </svg>
  );
}
