import { useTranslation } from "react-i18next";
import { QueryState } from "@/shared/components/QueryState";
import { useSongs } from "../hooks/useSongs";
import { SongForm } from "./SongForm";
import { SongList } from "./SongList";

export function Playlist({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const query = useSongs(slug);

  return (
    <section className="section" id="playlist">
      <div className="container">
        <h2>{t("songs.title")}</h2>
        <SongForm slug={slug} />
        <QueryState query={query}>{(songs) => <SongList slug={slug} songs={songs} />}</QueryState>
      </div>
    </section>
  );
}
