/** Off-screen field that only bots fill; the API drops submissions that carry it. */
export function HoneypotField() {
  return (
    <input
      className="hp-field"
      type="text"
      name="website"
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
    />
  );
}
