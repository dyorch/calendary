import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { EventDto } from "@calendary/shared";
import { calendarSheet, formatEventDate, formatEventTime } from "@/shared/lib/format-date";
import { calendarFileHref } from "../lib/calendar-file";

function MapDrawing() {
  return (
    <svg viewBox="0 0 92 92" className="detail__map" aria-hidden="true">
      <rect width="92" height="92" rx="12" fill="var(--soft)" />
      <path
        d="M-4 62 L40 40 L96 58 M30 -4 L46 96 M66 -4 L60 96"
        stroke="var(--panel)"
        strokeWidth="9"
        fill="none"
      />
      <path d="M50 66 C32 44 34 20 50 20 C66 20 68 44 50 66Z" fill="var(--main)" />
      <circle cx="50" cy="37" r="7" fill="var(--panel)" />
    </svg>
  );
}

interface EventDetailsProps {
  event: EventDto;
  /** One more card at the end. */
  children?: ReactNode;
}

export function EventDetails({ event, children }: EventDetailsProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "es";
  const sheet = calendarSheet(event.startsAt, language);
  const place = event.venue ?? event.address;

  return (
    <section className="details" aria-label={t("details.title")}>
      <div className="detail">
        <div className="detail__sheet" aria-hidden="true">
          <span className="detail__sheet-month">{sheet.month}</span>
          <span className="detail__sheet-day">{sheet.day}</span>
        </div>
        <div className="detail__text">
          <h2 className="detail__label">{t("details.when")}</h2>
          <p className="detail__main">{formatEventDate(event.startsAt, language)}</p>
          <p>{formatEventTime(event.startsAt, language)}</p>
          <a
            className="text-link"
            href={calendarFileHref(event, `${window.location.origin}/e/${event.slug}`)}
            download={`${event.slug}.ics`}
          >
            {t("details.saveDate")}
          </a>
        </div>
      </div>

      {place && (
        <div className="detail">
          <MapDrawing />
          <div className="detail__text">
            <h2 className="detail__label">{t("details.where")}</h2>
            <p className="detail__main">{place}</p>
            {event.venue && event.address && <p>{event.address}</p>}
            {event.mapsUrl && (
              <a className="text-link" href={event.mapsUrl} target="_blank" rel="noreferrer">
                {t("details.openMaps")}
              </a>
            )}
          </div>
        </div>
      )}

      {event.dressCode && (
        <div className="detail">
          <div className="detail__text">
            <h2 className="detail__label detail__label--shown">{t("details.dressCode")}</h2>
            <p className="detail__main">{event.dressCode}</p>
          </div>
        </div>
      )}
      {children}
    </section>
  );
}
