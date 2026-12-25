import type { ComponentProps } from "react";

/**
 * Off-screen field that only bots fill. Spread `register("website")` on it: the
 * API drops submissions that carry a value, so it has to be sent.
 */
export function HoneypotField(props: ComponentProps<"input">) {
  return (
    <input
      {...props}
      className="hp-field"
      type="text"
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
    />
  );
}
