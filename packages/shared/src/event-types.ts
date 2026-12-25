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

export type EventTheme = "paper" | "soft" | "elegant" | "festive";

export interface EventTypeConfig {
  /** Look of the event page, unless the dress code calls for the dark one. */
  theme: EventTheme;
  /** Whether guests can suggest and vote songs. Enforced by the API too. */
  playlist: boolean;
}

/**
 * Everything a type changes, in one place. Adding a type means adding it to
 * EVENT_TYPES, configuring it here and translating it: the compiler points at
 * whatever is missing.
 */
export const EVENT_TYPE_CONFIG: Record<EventType, EventTypeConfig> = {
  birthday: { theme: "paper", playlist: true },
  quinceanera: { theme: "elegant", playlist: true },
  baby_shower: { theme: "soft", playlist: true },
  wedding: { theme: "elegant", playlist: true },
  anniversary: { theme: "elegant", playlist: true },
  graduation: { theme: "festive", playlist: true },
  baptism: { theme: "soft", playlist: false },
  farewell: { theme: "paper", playlist: true },
  general: { theme: "paper", playlist: true },
};
