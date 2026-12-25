import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  EVENT_TYPE_CONFIG,
  type RsvpDto,
  type RsvpSummaryDto,
  type SongDto,
  type WishDto,
} from "@calendary/shared";
import { eventsApi } from "@/modules/events";
import { playlistApi } from "@/modules/playlist";
import { rsvpsApi } from "@/modules/rsvps";
import { wishesApi } from "@/modules/wishes";
import { formatApiError } from "@/shared/lib/format-api-error";

const tokenStorageKey = (slug: string) => `manage-token:${slug}`;

export function ManagePage() {
  const { slug = "" } = useParams();
  const { t } = useTranslation();
  const [token, setToken] = useState<string | null>(null);
  const [tokenInput, setTokenInput] = useState("");
  const [rsvps, setRsvps] = useState<RsvpDto[]>([]);
  const [summary, setSummary] = useState<RsvpSummaryDto | null>(null);
  const [wishes, setWishes] = useState<WishDto[]>([]);
  /** Null when this kind of event has no playlist. */
  const [songs, setSongs] = useState<SongDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The token arrives in the URL fragment exactly once, right after creation.
  useEffect(() => {
    const fromHash = window.location.hash.slice(1);
    if (fromHash) {
      sessionStorage.setItem(tokenStorageKey(slug), fromHash);
      history.replaceState(null, "", window.location.pathname);
      setToken(fromHash);
      return;
    }
    setToken(sessionStorage.getItem(tokenStorageKey(slug)));
  }, [slug]);

  const load = useCallback(
    async (activeToken: string) => {
      setError(null);
      try {
        const data = await rsvpsApi.listForManager(slug, activeToken);
        setRsvps(data.rsvps);
        setSummary(data.summary);
        const [{ event }, wishData] = await Promise.all([
          eventsApi.get(slug),
          wishesApi.list(slug),
        ]);
        setWishes(wishData.wishes);
        const hasPlaylist = EVENT_TYPE_CONFIG[event.type].playlist;
        setSongs(hasPlaylist ? (await playlistApi.list(slug)).songs : null);
      } catch (err) {
        setError(formatApiError(t, err));
        setSummary(null);
      }
    },
    [slug, t],
  );

  useEffect(() => {
    if (token) void load(token);
  }, [token, load]);

  const unlock = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = tokenInput.trim();
    if (!trimmed) return;
    sessionStorage.setItem(tokenStorageKey(slug), trimmed);
    setToken(trimmed);
  };

  const removeWish = async (wishId: number) => {
    if (!token) return;
    try {
      await wishesApi.remove(slug, wishId, token);
      setWishes((current) => current.filter((w) => w.id !== wishId));
    } catch (err) {
      setError(formatApiError(t, err));
    }
  };

  const removeSong = async (songId: number) => {
    if (!token) return;
    try {
      await playlistApi.remove(slug, songId, token);
      setSongs((current) => current?.filter((s) => s.id !== songId) ?? null);
    } catch (err) {
      setError(formatApiError(t, err));
    }
  };

  return (
    <main className="container section">
      <h1>{t("manage.title")}</h1>
      {error && <div className="notice notice--error">{error}</div>}

      {!summary && (
        <form className="card form-inline" onSubmit={unlock}>
          <label className="field field--grow">
            <span className="field__label">{t("manage.tokenPrompt")}</span>
            <input
              className="field__input"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              autoComplete="off"
            />
          </label>
          <button className="btn btn--primary" type="submit">
            {t("manage.unlock")}
          </button>
        </form>
      )}

      {summary && (
        <>
          <section className="section">
            <h2>{t("manage.summaryTitle")}</h2>
            <div className="detail-grid">
              <div className="card detail">
                <p className="eyebrow">{t("manage.attending")}</p>
                <p className="detail__main">{summary.attendingCount}</p>
              </div>
              <div className="card detail">
                <p className="eyebrow">{t("manage.guests")}</p>
                <p className="detail__main">{summary.totalGuests}</p>
              </div>
              <div className="card detail">
                <p className="eyebrow">{t("manage.notAttending")}</p>
                <p className="detail__main">{summary.notAttendingCount}</p>
              </div>
            </div>
          </section>

          <section className="section">
            <h2>{t("manage.rsvpListTitle")}</h2>
            {rsvps.length === 0 ? (
              <p className="empty-state">{t("manage.rsvpEmpty")}</p>
            ) : (
              <ul className="manage-list">
                {rsvps.map((rsvp) => (
                  <li key={rsvp.id} className="card manage-row">
                    <span className="manage-row__name">{rsvp.name}</span>
                    <span className="badge">
                      {rsvp.attending ? t("manage.yes") : t("manage.no")}
                    </span>
                    {rsvp.guests > 0 && <span>+{rsvp.guests}</span>}
                    {rsvp.message && <span className="manage-row__message">{rsvp.message}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="section">
            <h2>{t("manage.moderationTitle")}</h2>
            <h3>{t("manage.moderationWishes")}</h3>
            <ul className="manage-list">
              {wishes.map((wish) => (
                <li key={wish.id} className="card manage-row">
                  <span className="manage-row__message">
                    {wish.message} — {wish.name}
                  </span>
                  <button
                    className="btn btn--small"
                    type="button"
                    onClick={() => void removeWish(wish.id)}
                  >
                    {t("manage.delete")}
                  </button>
                </li>
              ))}
            </ul>
            {songs && (
              <>
                <h3>{t("manage.moderationSongs")}</h3>
                <ul className="manage-list">
                  {songs.map((song) => (
                    <li key={song.id} className="card manage-row">
                      <span className="manage-row__message">
                        {song.title}
                        {song.artist ? ` — ${song.artist}` : ""}
                      </span>
                      <button
                        className="btn btn--small"
                        type="button"
                        onClick={() => void removeSong(song.id)}
                      >
                        {t("manage.delete")}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </>
      )}
    </main>
  );
}
