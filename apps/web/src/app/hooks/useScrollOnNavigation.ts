import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * What a full page load would do and client-side navigation does not: jump to
 * the `#section` in the link, or start new pages at the top. Going back is left
 * to the browser, which restores the previous position.
 */
export function useScrollOnNavigation(): void {
  const { key, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView();
    else if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [key, hash, navigationType]);
}
