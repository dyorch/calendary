import type { ReactNode } from "react";

interface SceneProps {
  width?: number;
  height?: number;
  /** Which part survives when the box is cropped. */
  align?: "xMidYMid" | "xMidYMax" | "xMidYMin";
  children: ReactNode;
}

/** Canvas of a cover. It fills its box like a photo would. */
export function Scene({ width = 520, height = 420, align = "xMidYMid", children }: SceneProps) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="cover__art"
      preserveAspectRatio={`${align} slice`}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}
