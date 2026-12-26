import { useMemo, type ReactNode } from "react";
import type { EventStyle, EventType } from "@calendary/shared";
import { resolveLook } from "../lib/look";
import { LookContext } from "../lib/look-context";
import { paletteVariables } from "../lib/palette";

interface LookProviderProps {
  type: EventType;
  style: EventStyle;
  color: string;
  className?: string;
  children: ReactNode;
}

/**
 * Dresses everything inside it: colors go down as CSS custom properties, and
 * the choice of drawings through context. See styles/looks.css for the rest.
 */
export function LookProvider({ type, style, color, className, children }: LookProviderProps) {
  const look = useMemo(() => resolveLook(type, style, color), [type, style, color]);

  return (
    <LookContext value={look}>
      <div
        className={["look", `look--${style}`, className].filter(Boolean).join(" ")}
        data-event-type={type}
        style={paletteVariables(look.palette)}
      >
        {children}
      </div>
    </LookContext>
  );
}
