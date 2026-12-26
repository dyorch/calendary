import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as embed from "../lib/spotify-embed";
import { useQueuePlayer } from "./useQueuePlayer";

type Listener = (update?: embed.PlaybackUpdate) => void;

/** Stands in for Spotify's player: records what it is told and lets us talk back. */
function fakePlayer() {
  const listeners = new Map<string, Listener>();
  const controller = {
    loadUri: vi.fn(),
    play: vi.fn(),
    destroy: vi.fn(),
    addListener: (event: string, listener: Listener) => listeners.set(event, listener),
  };
  const createController = vi.fn((_element, _options, onCreated) => onCreated(controller));
  vi.spyOn(embed, "loadEmbedApi").mockResolvedValue({ createController } as embed.EmbedApi);
  return {
    controller,
    createController,
    ready: () => act(() => listeners.get("ready")?.()),
    at: (position: number) =>
      act(() => listeners.get("playback_update")?.({ data: { isPaused: false, duration: 30, position } })),
  };
}

function setup(ids: string[]) {
  const view = renderHook(({ queue }) => useQueuePlayer(queue), { initialProps: { queue: ids } });
  view.result.current.containerRef.current = document.createElement("div");
  return view;
}

describe("useQueuePlayer", () => {
  let player: ReturnType<typeof fakePlayer>;
  beforeEach(() => {
    player = fakePlayer();
  });

  it("loads nothing from Spotify until somebody presses play", () => {
    setup(["a", "b"]);
    expect(embed.loadEmbedApi).not.toHaveBeenCalled();
  });

  it("plays the next song once when one ends", async () => {
    const { result } = setup(["a", "b", "c"]);
    act(() => result.current.play("a"));
    await waitFor(() => expect(player.createController).toHaveBeenCalled());
    player.ready();
    expect(result.current).toMatchObject({ status: "playing", currentId: "a" });

    player.at(12);
    player.at(30);
    player.at(30);
    expect(player.controller.loadUri.mock.calls).toEqual([["spotify:track:b"]]);
    expect(result.current.currentId).toBe("b");
  });

  it("follows the votes as they are when the song ends", async () => {
    const { result, rerender } = setup(["a", "b", "c"]);
    act(() => result.current.play("a"));
    await waitFor(() => expect(player.createController).toHaveBeenCalled());

    rerender({ queue: ["c", "a", "b"] });
    player.at(30);
    expect(player.controller.loadUri).toHaveBeenLastCalledWith("spotify:track:c");
  });

  it("stops after the last song and can start again", async () => {
    const { result } = setup(["a"]);
    act(() => result.current.play("a"));
    await waitFor(() => expect(player.createController).toHaveBeenCalled());
    player.at(30);
    expect(result.current).toMatchObject({ status: "idle", currentId: null });

    act(() => result.current.play("a"));
    expect(player.controller.loadUri).toHaveBeenCalledWith("spotify:track:a");
  });

  it("says so when Spotify cannot be reached", async () => {
    vi.spyOn(embed, "loadEmbedApi").mockRejectedValue(new Error("blocked"));
    const { result } = setup(["a"]);
    act(() => result.current.play("a"));
    await waitFor(() => expect(result.current.status).toBe("failed"));
  });
});
