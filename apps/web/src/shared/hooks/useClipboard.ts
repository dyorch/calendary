import { useCallback, useState } from "react";

/** Copies text and remembers that it did, so the button can say so. */
export function useClipboard() {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Denied or unavailable: the text stays on screen to be copied by hand.
      setCopied(false);
    }
  }, []);

  return { copied, copy };
}
