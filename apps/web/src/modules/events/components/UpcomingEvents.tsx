import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { QueryState } from "@/shared/components/QueryState";
import { formatEventDate, formatEventTime } from "@/shared/lib/format-date";
import { useUpcomingEvents } from "../hooks/useUpcomingEvents";

export function UpcomingEvents() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "es";
  const upcoming = useUpcomingEvents();

  return (
    <QueryState query={upcoming}>
      {(events) =>
        events.length === 0 ? (
          <p className="empty-state">{t("home.noUpcoming")}</p>
        ) : (
          <ul className="event-list">
            {events.map((event) => (
              <li key={event.slug}>
                <Link className="card event-card" to={`/e/${event.slug}`}>
                  <span className="eyebrow">{t(`eventTypes.${event.type}.label`)}</span>
                  <span className="event-card__title">{event.title}</span>
                  <span className="event-card__meta">
                    {formatEventDate(event.startsAt, language)} ·{" "}
                    {formatEventTime(event.startsAt, language)}
                  </span>
                  {event.venue && <span className="event-card__meta">{event.venue}</span>}
                  {event.dressCode && <span className="badge">{event.dressCode}</span>}
                </Link>
              </li>
            ))}
          </ul>
        )
      }
    </QueryState>
  );
}
