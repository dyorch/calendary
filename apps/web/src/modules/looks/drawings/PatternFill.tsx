import type { ReactNode } from "react";
import { useSvgId } from "./use-svg-id";

interface PatternFillProps {
  /** Size of the piece that repeats. */
  width: number;
  height: number;
  className?: string;
  children: ReactNode;
}

/** Fills its box by repeating a small drawing. Decorative. */
export function PatternFill({ width, height, className, children }: PatternFillProps) {
  const id = useSvgId();
  return (
    <svg className={className} width="100%" height="100%" aria-hidden="true">
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse">
          {children}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
