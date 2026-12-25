import { EVENT_TYPE_CONFIG, type EventDto, type EventTheme } from "@calendary/shared";

export type PageTheme = EventTheme | "noir";

const BLACK_DRESS_CODE = /black|negro|noir/i;

/** The event type sets the look; a black dress code overrides it. */
export function resolveTheme({ type, dressCode }: Pick<EventDto, "type" | "dressCode">): PageTheme {
  if (dressCode && BLACK_DRESS_CODE.test(dressCode)) return "noir";
  return EVENT_TYPE_CONFIG[type].theme;
}

export const CONFETTI_COLORS: Record<PageTheme, string[]> = {
  paper: ["#c9a35c", "#8a3620", "#efe9db"],
  noir: ["#c9a35c", "#8a3620", "#efe9db"],
  soft: ["#e59a85", "#8fbecb", "#f6d9a8"],
  elegant: ["#b8913f", "#3f6b5a", "#efe3c2"],
  festive: ["#a81e52", "#f0a92e", "#4a7fb5"],
};
