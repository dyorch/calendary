import { STYLE_COLORS, type EventStyle } from "./styles";

/** Kinds of celebration, in the order the form offers them. */
export const EVENT_TYPES = [
  "birthday",
  "quinceanera",
  "baby_shower",
  "wedding",
  "anniversary",
  "graduation",
  "baptism",
  "farewell",
  "general",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export interface EventTypeConfig {
  /** Suggested look. The creator can pick any other style and color. */
  style: EventStyle;
  color: string;
  /** Whether guests can add and vote songs. Enforced by the API too. */
  playlist: boolean;
}

/**
 * Everything a type changes, in one place. Adding a type means adding it to
 * EVENT_TYPES, configuring it here and translating it: the compiler points at
 * whatever is missing.
 */
export const EVENT_TYPE_CONFIG: Record<EventType, EventTypeConfig> = {
  birthday: { style: "playful", color: "#D91E6E", playlist: true },
  quinceanera: { style: "elegant", color: "#5A1B3C", playlist: true },
  baby_shower: { style: "sweet", color: "#1F7F5C", playlist: true },
  wedding: { style: "elegant", color: "#1F3B30", playlist: true },
  anniversary: { style: "elegant", color: "#5A1B3C", playlist: true },
  graduation: { style: "playful", color: "#12707F", playlist: true },
  baptism: { style: "sweet", color: "#2346D1", playlist: false },
  farewell: { style: "night", color: "#FFA63D", playlist: true },
  general: { style: "casual", color: "#B5452C", playlist: true },
};

/** Color to start with for a type and a style, before the creator picks one. */
export function suggestedColor(type: EventType, style: EventStyle): string {
  const suggested = EVENT_TYPE_CONFIG[type];
  if (suggested.style === style) return suggested.color;
  // The playful wedding is drawn with blue tiles and lemons.
  if (type === "wedding" && style === "playful") return "#2346D1";
  return STYLE_COLORS[style];
}
