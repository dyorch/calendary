type Rgb = [number, number, number];

function toRgb(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

const toHex = (rgb: number[]) =>
  `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`.toUpperCase();

/** `amount` 0 returns the first color, 1 the second. */
export function mix(from: string, to: string, amount: number): string {
  const target = toRgb(to);
  return toHex(toRgb(from).map((v, i) => v + ((target[i] ?? 0) - v) * amount));
}

function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((v) => {
    const channel = v / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/**
 * Lifts a very dark color without changing its hue. Mixing bottle green with
 * white gives gray; mixing this gives a pale green.
 */
export function atLeastAsLightAs(color: string, lightness: number): string {
  const channels = toRgb(color).map((v) => v / 255);
  const [max, min] = [Math.max(...channels), Math.min(...channels)];
  const current = (max + min) / 2;
  if (current >= lightness || current === 0) return color;
  // Below 0.5, scaling the three channels changes only the lightness in HSL.
  return toHex(channels.map((v) => (v * lightness * 255) / current));
}

/** Moves a color towards another until it can be read on `ground`. */
export function readableOn(ground: string, color: string, towards: string, ratio: number): string {
  let result = color;
  for (let step = 0; step < 40 && contrast(result, ground) < ratio; step++) {
    result = mix(result, towards, 0.08);
  }
  return result;
}
