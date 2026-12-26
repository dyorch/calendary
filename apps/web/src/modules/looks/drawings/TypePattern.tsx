import type { ReactNode } from "react";
import type { EventType } from "@calendary/shared";
import { PatternFill } from "./PatternFill";
import { Confetti, CONFETTI_SIZE } from "./patterns";

interface Piece {
  width: number;
  height: number;
  drawing: ReactNode;
}

// Drawn with currentColor: the background decides how loud they are.
const confetti: Piece = { ...CONFETTI_SIZE, drawing: <Confetti colors={["currentColor"]} /> };
const ring = (radius: number, cx: number, cy: number) => (
  <circle cx={cx} cy={cy} r={radius} fill="none" stroke="currentColor" strokeWidth="6" />
);

const PIECES: Record<EventType, Piece> = {
  birthday: confetti,
  general: confetti,
  quinceanera: {
    width: 44,
    height: 44,
    drawing: <path d="M22 6 l4 11 11 5 -11 5 -4 11 -4 -11 -11 -5 11 -5z" fill="currentColor" />,
  },
  baby_shower: {
    width: 52,
    height: 52,
    drawing: (
      <g fill="currentColor">
        <circle cx="13" cy="13" r="7" />
        <circle cx="39" cy="39" r="7" />
      </g>
    ),
  },
  wedding: {
    width: 60,
    height: 60,
    drawing: (
      <>
        {ring(17, 0, 0)}
        {ring(17, 60, 0)}
        {ring(17, 0, 60)}
        {ring(17, 60, 60)}
        <circle cx="30" cy="30" r="7" fill="currentColor" />
      </>
    ),
  },
  anniversary: {
    width: 80,
    height: 80,
    drawing: (
      <>
        {ring(30, 40, 40)}
        {ring(13, 40, 40)}
      </>
    ),
  },
  graduation: { width: 48, height: 48, drawing: <path d="M0 48 L24 0 L48 48Z" fill="currentColor" /> },
  baptism: {
    width: 60,
    height: 24,
    drawing: <path d="M0 12 q15 -14 30 0 t30 0" fill="none" stroke="currentColor" strokeWidth="5" />,
  },
  farewell: {
    width: 40,
    height: 40,
    drawing: <path d="M-4 30 L20 10 L44 30" fill="none" stroke="currentColor" strokeWidth="7" />,
  },
};

export function TypePattern({ type, className }: { type: EventType; className?: string }) {
  const { drawing, ...size } = PIECES[type];
  return (
    <PatternFill {...size} className={className}>
      {drawing}
    </PatternFill>
  );
}
