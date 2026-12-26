import { useEffect } from "react";

/** Names the browser tab while a page is open, and restores it on the way out. */
export function useDocumentTitle(title: string | undefined): void {
  useEffect(() => {
    if (!title) return undefined;
    const previous = document.title;
    document.title = `${title} | Calendary`;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
