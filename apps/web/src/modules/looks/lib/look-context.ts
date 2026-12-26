import { createContext, useContext } from "react";
import type { Look } from "./look";

export const LookContext = createContext<Look | null>(null);

/** Look of the page around this component. */
export function useLook(): Look {
  const look = useContext(LookContext);
  if (!look) throw new Error("useLook must be used inside <LookProvider>");
  return look;
}
