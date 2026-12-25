import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { EventDto } from "@calendary/shared";
import { Playlist } from "@/modules/playlist";
import { RsvpSection } from "@/modules/rsvps";
import { WishWall } from "@/modules/wishes";
import { NotFoundPage } from "@/shared/components/NotFoundPage";
import { formatEventDate, formatEventTime } from "@/shared/lib/format-date";
import { ApiRequestError } from "@/shared/lib/http";
import { Countdown } from "../components/Countdown";
import { eventsApi } from "../events.api";

const NOIR_PATTERN = /black|negro|noir/i;

export function EventPage() {
  const { slug = "" } = useParams();
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "es";
  const [event, setEvent] = useState<EventDto | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setEvent(null);
    setMissing(false);
    eventsApi
      .get(slug)
      .then(({ event: data }) => setEvent(data))
      .catch((err: unknown) => {
        if (err instanceof ApiRequestError && err.status === 404) setMissing(true);
      });
  }, [slug]);

  useEffect(() => {
    // Black-tie events switch the page to the noir mood.
    if (event?.dressCode && NOIR_PATTERN.test(event.dressCode)) {
      document.documentElement.dataset.theme = "noir";
      return () => {
        delete document.documentElement.dataset.theme;
      };
    }
    return undefined;
  }, [event]);

  if (missing) return <NotFoundPage />;
  if (!event) return <main className="container section" aria-busy="true" />;

  return (
    <main>
      <section className="event-hero">
        <div className="container">
          <p className="eyebrow">{t("details.hostedBy")} {event.hostName}</p>
          <h1 className="hero__title">{event.title}</h1>
          <p className="event-hero__date">
            {formatEventDate(event.startsAt, language)} · {formatEventTime(event.startsAt, language)}
          </p>
          {event.description && <p className="event-hero__description">{event.description}</p>}
          <Countdown startsAt={event.startsAt} />
        </div>
      </section>

      <section className="section">
        <div className="container detail-grid">
          <div className="card detail">
            <p className="eyebrow">{t("details.when")}</p>
            <p className="detail__main">{formatEventDate(event.startsAt, language)}</p>
            <p>{formatEventTime(event.startsAt, language)}</p>
          </div>
          {(event.venue || event.address) && (
            <div className="card detail">
              <p className="eyebrow">{t("details.where")}</p>
              {event.venue && <p className="detail__main">{event.venue}</p>}
              {event.address && <p>{event.address}</p>}
              {event.mapsUrl && (
                <a className="btn btn--small" href={event.mapsUrl} target="_blank" rel="noreferrer">
                  {t("details.openMaps")}
                </a>
              )}
            </div>
          )}
          {event.dressCode && (
            <div className="card detail">
              <p className="eyebrow">{t("details.dressCode")}</p>
              <p className="detail__main">{event.dressCode}</p>
            </div>
          )}
        </div>
      </section>

      <RsvpSection slug={event.slug} />
      <WishWall slug={event.slug} />
      <Playlist slug={event.slug} />
    </main>
  );
}
