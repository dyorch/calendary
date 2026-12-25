import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import type { SongDto } from "@calendary/shared";
import { HoneypotField } from "@/shared/components/HoneypotField";
import { formatApiError } from "@/shared/lib/format-api-error";
import { playlistApi } from "../playlist.api";

export function Playlist({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const [songs, setSongs] = useState<SongDto[]>([]);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [suggestedBy, setSuggestedBy] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void playlistApi.list(slug).then(({ songs: list }) => setSongs(list));
  }, [slug]);

  const sortSongs = (list: SongDto[]) =>
    [...list].sort((a, b) => b.votes - a.votes || a.createdAt.localeCompare(b.createdAt));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { song } = await playlistApi.suggest(slug, {
        title,
        artist: artist || undefined,
        suggestedBy: suggestedBy || undefined,
      });
      setSongs((current) => sortSongs([...current, song]));
      setTitle("");
      setArtist("");
    } catch (err) {
      setError(formatApiError(t, err));
    } finally {
      setSubmitting(false);
    }
  };

  const vote = async (songId: number) => {
    setError(null);
    try {
      const { song } = await playlistApi.vote(slug, songId);
      setSongs((current) => sortSongs(current.map((s) => (s.id === song.id ? song : s))));
    } catch (err) {
      setError(formatApiError(t, err));
    }
  };

  return (
    <section className="section" id="playlist">
      <div className="container">
        <h2>{t("songs.title")}</h2>
        {error && <div className="notice notice--error">{error}</div>}

        <form className="card form-inline" onSubmit={(e) => void submit(e)}>
          <label className="field field--grow">
            <span className="field__label">{t("songs.songTitle")}</span>
            <input
              className="field__input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={120}
            />
          </label>
          <label className="field">
            <span className="field__label">
              {t("songs.artist")} <span className="field__hint">({t("eventForm.optional")})</span>
            </span>
            <input
              className="field__input"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              maxLength={80}
            />
          </label>
          <label className="field">
            <span className="field__label">
              {t("songs.suggestedBy")}{" "}
              <span className="field__hint">({t("eventForm.optional")})</span>
            </span>
            <input
              className="field__input"
              value={suggestedBy}
              onChange={(e) => setSuggestedBy(e.target.value)}
              maxLength={60}
            />
          </label>
          <HoneypotField />
          <button className="btn btn--primary" type="submit" disabled={submitting || !title.trim()}>
            {submitting ? t("songs.submitting") : t("songs.submit")}
          </button>
        </form>

        {songs.length === 0 ? (
          <p className="empty-state">{t("songs.empty")}</p>
        ) : (
          <ol className="song-list">
            {songs.map((song) => (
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
                    disabled={song.votedByMe}
                    onClick={() => void vote(song.id)}
                  >
                    {song.votedByMe ? t("songs.voted") : t("songs.vote")}
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
