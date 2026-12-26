import { describe, expect, it } from "vitest";
import { nextTrack } from "./next-track";

describe("nextTrack", () => {
  it("follows the order of the votes and skips what already played", () => {
    expect(nextTrack(["a", "b", "c"], new Set())).toBe("a");
    expect(nextTrack(["a", "b", "c"], new Set(["a"]))).toBe("b");
  });

  it("goes back for a song that climbed over the current one", () => {
    expect(nextTrack(["c", "a", "b"], new Set(["a"]))).toBe("c");
  });

  it("stops when everything has played", () => {
    expect(nextTrack(["a"], new Set(["a"]))).toBeNull();
    expect(nextTrack([], new Set())).toBeNull();
  });
});
