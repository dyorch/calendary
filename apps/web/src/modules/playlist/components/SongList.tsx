import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import type { SongDto } from "@calendary/shared";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { useMyVotes } from "../hooks/useMyVotes";
import { useVoteSong } from "../hooks/useVoteSong";
import { SongArt } from "./SongArt";

export function SongList({ slug, songs }: { slug: string; songs: SongDto[] }) {
  const { t } = useTranslation();
  const { data: myVotes = [] } = useMyVotes(slug);
  const voteSong = useVoteSong(slug);
  const mostVotes = Math.max(1, ...songs.map((song) => song.votes));

  if (songs.length === 0) return <p>{t("songs.empty")}</p>;

  return (
    <div className="songs">
      <h3 className="songs__title">{t("songs.votesTitle")}</h3>
      {voteSong.isError && <ErrorNotice error={voteSong.error} />}
      <ol className="songs__list">
        {songs.map((song) => {
          const isVoted = myVotes.includes(song.id);
          return (
            <li key={song.id} className="song">
              <SongArt imageUrl={song.imageUrl} />
              <div className="song__info">
                <strong className="song__title">{song.title}</strong>
                {song.artist && <span>{song.artist}</span>}
                {song.suggestedBy && <span>{t("songs.byName", { name: song.suggestedBy })}</span>}
                <span
                  className="song__votes"
                  style={{ "--share": song.votes / mostVotes } as CSSProperties}
                >
                  {t("songs.votes", { count: song.votes })}
                </span>
              </div>
              <button
                className="btn btn--outline"
                type="button"
                disabled={isVoted}
                aria-label={isVoted ? undefined : t("songs.voteFor", { title: song.title })}
                onClick={() => voteSong.mutate(song.id)}
              >
                {isVoted ? t("songs.voted") : t("songs.vote")}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
