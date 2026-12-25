import { useTranslation } from "react-i18next";
import type { EventDto } from "@calendary/shared";
import { formatEventDate, formatEventTime } from "@/shared/lib/format-date";

export function EventDetails({ event }: { event: EventDto }) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "es";

  return (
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
  );
}
