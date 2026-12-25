import { useEffect } from "react";
import type { PageTheme } from "../lib/event-theme";

/** Applies a theme to the whole page while the event is on screen. */
export function useEventTheme(theme: PageTheme | null): void {
  useEffect(() => {
    if (!theme) return undefined;
    document.documentElement.dataset.theme = theme;
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [theme]);
}
