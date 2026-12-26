import { Plane } from "../creatures";
import { Scene } from "./Scene";

const SUN = { x: 260, y: 230 };
const farPoint = (degrees: number) => {
  const t = (degrees * Math.PI) / 180;
  return `${(SUN.x + 620 * Math.cos(t)).toFixed(0)} ${(SUN.y + 620 * Math.sin(t)).toFixed(0)}`;
};

export function FlightCover() {
  return (
    <Scene>
      <rect width="520" height="420" fill="var(--soft)" />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={`M${SUN.x} ${SUN.y} L${farPoint(i * 30 + 15)} L${farPoint(i * 30 + 30)}Z`}
          fill="var(--line)"
        />
      ))}
      <circle cx="260" cy="220" r="150" fill="var(--main)" />
      <circle cx="260" cy="220" r="134" fill="none" stroke="var(--deep)" strokeWidth="4" />
      <Plane x={262} y={212} scale={1.62} angle={-22} body="#FFFFFF" wing="var(--deep)" window="var(--deep)" />

      <path
        d="M104 318 v-20 a10 10 0 0 1 10 -10 h36 a10 10 0 0 1 10 10 v20"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="11"
      />
      <rect x="66" y="318" width="132" height="102" rx="12" fill="#FFFFFF" />
      <path d="M92 318 V420 M172 318 V420" stroke="var(--main)" strokeWidth="8" />
      <circle cx="132" cy="364" r="19" fill="var(--deep)" />

      <path
        d="M384 346 v-12 a8 8 0 0 1 8 -8 h26 a8 8 0 0 1 8 8 v12"
        fill="none"
        stroke="var(--tint)"
        strokeWidth="9"
      />
      <rect x="352" y="346" width="106" height="74" rx="10" fill="var(--tint)" />
      <path d="M352 374 H458" stroke="var(--deep)" strokeWidth="6" />
      <rect x="397" y="366" width="16" height="16" rx="3" fill="var(--main)" />
    </Scene>
  );
}
