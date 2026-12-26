/** Tones a page can have, whatever is being celebrated. */
export const EVENT_STYLES = ["elegant", "playful", "casual", "sweet", "night"] as const;

export type EventStyle = (typeof EVENT_STYLES)[number];

/** Color a style starts with when it is not the one its event type suggests. */
export const STYLE_COLORS: Record<EventStyle, string> = {
  elegant: "#1F3B30",
  playful: "#D91E6E",
  casual: "#B5452C",
  sweet: "#1F7F5C",
  night: "#FFA63D",
};

/** Public events are listed on the home page; private ones need the link. */
export const EVENT_VISIBILITIES = ["private", "public"] as const;

export type EventVisibility = (typeof EVENT_VISIBILITIES)[number];
