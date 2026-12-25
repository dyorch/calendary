import { useEffect, useState } from "react";
import { countdownTo, type CountdownParts } from "../lib/countdown";

/** Time left until a date, updated every second until it arrives. */
export function useCountdown(targetIso: string): CountdownParts {
  const [now, setNow] = useState(() => Date.now());
  const parts = countdownTo(targetIso, now);

  useEffect(() => {
    if (parts.isLive) return undefined;
    const interval = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(interval);
  }, [parts.isLive]);

  return parts;
}
