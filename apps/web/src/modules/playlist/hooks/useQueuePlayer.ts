import { useCallback, useEffect, useRef, useState } from "react";
import { nextTrack } from "../lib/next-track";
import { loadEmbedApi, trackUri, type EmbedController } from "../lib/spotify-embed";

/** Height of Spotify's compact player. */
const PLAYER_HEIGHT = 80;

export type PlayerStatus = "idle" | "loading" | "playing" | "failed";

/**
 * Plays Spotify tracks one after another, like a playlist, without creating
 * one anywhere: when a song ends, the next in the queue is loaded.
 *
 * Attach `containerRef` to an empty element: the player is mounted inside it,
 * out of React's reach.
 */
export function useQueuePlayer(trackIds: string[]) {
  const containerRef = useRef<HTMLDivElement>(null);
  const controller = useRef<EmbedController | null>(null);
  const played = useRef(new Set<string>());
  const queue = useRef(trackIds);
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [currentId, setCurrentId] = useState<string | null>(null);

  useEffect(() => {
    queue.current = trackIds;
  }, [trackIds]);

  useEffect(
    () => () => {
      controller.current?.destroy();
      controller.current = null;
    },
    [],
  );

  const mountPlayer = useCallback(async (firstId: string) => {
    const api = await loadEmbedApi();
    const container = containerRef.current;
    if (!container) return;

    let hasEnded = false;
    const playNext = () => {
      const next = nextTrack(queue.current, played.current);
      if (!next) {
        played.current.clear();
        setCurrentId(null);
        setStatus("idle");
        return;
      }
      played.current.add(next);
      setCurrentId(next);
      controller.current?.loadUri(trackUri(next));
    };

    const element = document.createElement("div");
    container.replaceChildren(element);
    api.createController(
      element,
      { uri: trackUri(firstId), width: "100%", height: PLAYER_HEIGHT },
      (created) => {
        controller.current = created;
        // Fires for the first song and again for each one that is loaded.
        created.addListener("ready", () => {
          created.play();
          setStatus("playing");
        });
        created.addListener("playback_update", ({ data }) => {
          const isAtEnd = data.duration > 0 && data.position >= data.duration;
          // The end is reported several times; only the first one counts.
          if (isAtEnd && !hasEnded) playNext();
          hasEnded = isAtEnd;
        });
      },
    );
  }, []);

  const play = useCallback(
    (id: string) => {
      played.current.add(id);
      setCurrentId(id);
      if (controller.current) {
        setStatus("playing");
        controller.current.loadUri(trackUri(id));
        return;
      }
      setStatus("loading");
      mountPlayer(id).catch(() => {
        played.current.delete(id);
        setCurrentId(null);
        setStatus("failed");
      });
    },
    [mountPlayer],
  );

  return { containerRef, status, currentId, play };
}
