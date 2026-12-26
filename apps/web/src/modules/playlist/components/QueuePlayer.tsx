import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { SongDto } from "@calendary/shared";
import { Cover } from "@/modules/looks";
import { useQueuePlayer } from "../hooks/useQueuePlayer";

interface QueuePlayerProps {
  /** Already in the order of the votes. */
  songs: SongDto[];
  coverUrl: string | null;
}

type PlayableSong = SongDto & { spotifyId: string };
const isPlayable = (song: SongDto): song is PlayableSong => song.spotifyId !== null;

export function QueuePlayer({ songs, coverUrl }: QueuePlayerProps) {
  const { t } = useTranslation();
  const playable = useMemo(() => songs.filter(isPlayable), [songs]);
  const trackIds = useMemo(() => playable.map((song) => song.spotifyId), [playable]);
  const { containerRef, status, currentId, play } = useQueuePlayer(trackIds);
  const first = trackIds[0];
  const isStarted = status === "loading" || status === "playing";

  return (
    <div className="player">
      <div className="player__header">
        <div className="player__cover cover">
          <Cover photoUrl={coverUrl} />
        </div>
        <h3 className="player__title">{t("songs.playlistName")}</h3>
        {first && !isStarted && (
          <button
            className="player__play"
            type="button"
            aria-label={t("songs.play")}
            onClick={() => play(first)}
          >
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
              <path d="M8 5 L19 12 L8 19Z" fill="currentColor" />
            </svg>
          </button>
        )}
      </div>

      <div className="player__embed" ref={containerRef} hidden={!isStarted} />
      {status === "failed" && <p role="alert">{t("songs.playerFailed")}</p>}

      {playable.length === 0 ? (
        <p>{t("songs.playerEmpty")}</p>
      ) : (
        <>
          <ol className="player__queue">
            {playable.map((song, i) => (
              <li key={song.id}>
                <button
                  className="player__track"
                  type="button"
                  aria-label={t("songs.playSong", { title: song.title })}
                  aria-current={song.spotifyId === currentId ? "true" : undefined}
                  disabled={status === "loading"}
                  onClick={() => play(song.spotifyId)}
                >
                  <span className="player__number">{i + 1}</span>
                  <span>
                    <strong>{song.title}</strong>
                    {song.artist && <span className="player__artist">{song.artist}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <p className="player__note">{t("songs.sampleNote")}</p>
        </>
      )}
    </div>
  );
}
