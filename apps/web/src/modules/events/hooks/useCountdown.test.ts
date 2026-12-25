import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCountdown } from "./useCountdown";

const NOW = new Date("2027-01-01T00:00:00Z");
const inSeconds = (seconds: number) => new Date(NOW.getTime() + seconds * 1_000).toISOString();

describe("useCountdown", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("splits the time left into days, hours, minutes and seconds", () => {
    const { result } = renderHook(() => useCountdown(inSeconds(2 * 86_400 + 3 * 3_600 + 4 * 60 + 5)));
    expect(result.current).toEqual({ days: 2, hours: 3, minutes: 4, seconds: 5, isLive: false });
  });

  it("ticks every second and goes live when the moment arrives", () => {
    const { result } = renderHook(() => useCountdown(inSeconds(2)));

    act(() => vi.advanceTimersByTime(1_000));
    expect(result.current).toMatchObject({ seconds: 1, isLive: false });

    act(() => vi.advanceTimersByTime(1_000));
    expect(result.current.isLive).toBe(true);
  });

  it("stops its timer once live, and on unmount", () => {
    const live = renderHook(() => useCountdown(inSeconds(-1)));
    expect(vi.getTimerCount()).toBe(0);
    live.unmount();

    const pending = renderHook(() => useCountdown(inSeconds(60)));
    expect(vi.getTimerCount()).toBe(1);
    pending.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
