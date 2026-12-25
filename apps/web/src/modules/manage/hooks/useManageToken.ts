import { useCallback, useEffect, useState } from "react";

const storageKey = (slug: string) => `manage-token:${slug}`;
const tokenInUrl = () => window.location.hash.slice(1);

/**
 * The creator's token for an event. It arrives once, in the URL fragment of the
 * manage link; from there it moves to this tab's session storage and out of the
 * address bar, so it is not left in screenshots or shared by accident.
 */
export function useManageToken(slug: string) {
  const [token, setToken] = useState<string | null>(
    () => tokenInUrl() || sessionStorage.getItem(storageKey(slug)),
  );

  useEffect(() => {
    const fromUrl = tokenInUrl();
    if (!fromUrl) return;
    sessionStorage.setItem(storageKey(slug), fromUrl);
    window.history.replaceState(window.history.state, "", window.location.pathname);
  }, [slug]);

  const saveToken = useCallback(
    (value: string) => {
      sessionStorage.setItem(storageKey(slug), value);
      setToken(value);
    },
    [slug],
  );

  return { token, saveToken };
}
