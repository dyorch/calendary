import { useTranslation } from "react-i18next";
import { QueryState } from "@/shared/components/QueryState";
import { useSongs } from "../hooks/useSongs";
import { QueuePlayer } from "./QueuePlayer";
import { SongForm } from "./SongForm";
import { SongList } from "./SongList";

interface PlaylistProps {
  slug: string;
  coverUrl: string | null;
}

export function Playlist({ slug, coverUrl }: PlaylistProps) {
  const { t } = useTranslation();
  const query = useSongs(slug);

  return (
    <section className="block block--panel music" id="playlist">
      <h2 className="block__title">{t("songs.title")}</h2>
      <QueryState query={query}>
        {(songs) => (
          <>
            <div className="music__columns">
              <QueuePlayer songs={songs} coverUrl={coverUrl} />
              <SongForm slug={slug} />
            </div>
            <SongList slug={slug} songs={songs} />
          </>
        )}
      </QueryState>
    </section>
  );
}
