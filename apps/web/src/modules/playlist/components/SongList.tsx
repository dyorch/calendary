import { useTranslation } from "react-i18next";
import type { SongDto } from "@calendary/shared";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { useMyVotes } from "../hooks/useMyVotes";
import { useVoteSong } from "../hooks/useVoteSong";

export function SongList({ slug, songs }: { slug: string; songs: SongDto[] }) {
  const { t } = useTranslation();
  const { data: myVotes = [] } = useMyVotes(slug);
  const voteSong = useVoteSong(slug);

  if (songs.length === 0) return <p className="empty-state">{t("songs.empty")}</p>;

  return (
    <>
      {voteSong.isError && <ErrorNotice error={voteSong.error} />}
      <ol className="song-list">
        {songs.map((song) => {
          const isVoted = myVotes.includes(song.id);
          return (
            <li key={song.id} className="card song">
              <div className="song__info">
                <span className="song__title">{song.title}</span>
                {song.artist && <span className="song__artist">{song.artist}</span>}
                {song.suggestedBy && (
                  <span className="song__by">{t("songs.byName", { name: song.suggestedBy })}</span>
                )}
              </div>
              <div className="song__votes">
                <span>{t("songs.votes", { count: song.votes })}</span>
                <button
                  className="btn btn--small"
                  type="button"
                  disabled={isVoted}
                  onClick={() => voteSong.mutate(song.id)}
                >
                  {isVoted ? t("songs.voted") : t("songs.vote")}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
