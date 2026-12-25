import { act, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import { describe, expect, it } from "vitest";
import { useManageToken } from "./useManageToken";

describe("useManageToken", () => {
  it("takes the token from the URL, hides it and remembers it for the tab", () => {
    window.history.replaceState(null, "", "/e/party/manage#secret-token");

    // StrictMode runs effects twice, like development does.
    const first = renderHook(() => useManageToken("party"), { wrapper: StrictMode });
    expect(first.result.current.token).toBe("secret-token");
    expect(window.location.hash).toBe("");
    expect(window.location.pathname).toBe("/e/party/manage");
    first.unmount();

    const reloaded = renderHook(() => useManageToken("party"));
    expect(reloaded.result.current.token).toBe("secret-token");
  });

  it("does not offer one event's token to another", () => {
    window.history.replaceState(null, "", "/e/party/manage#secret-token");
    renderHook(() => useManageToken("party"));

    const other = renderHook(() => useManageToken("wedding"));
    expect(other.result.current.token).toBeNull();
  });

  it("keeps a token typed by hand", () => {
    const { result } = renderHook(() => useManageToken("party"));
    expect(result.current.token).toBeNull();

    act(() => result.current.saveToken("typed"));
    expect(result.current.token).toBe("typed");
    expect(renderHook(() => useManageToken("party")).result.current.token).toBe("typed");
  });
});
