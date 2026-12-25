import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { EventSummaryDto } from "@calendary/shared";
import { formatEventDate, formatEventTime } from "@/shared/lib/format-date";
import { CreateEventForm } from "../components/CreateEventForm";
import { eventsApi } from "../events.api";

export function HomePage() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "es";
  const [events, setEvents] = useState<EventSummaryDto[]>([]);

  useEffect(() => {
    void eventsApi.list().then(({ events: list }) => setEvents(list));
  }, []);

  return (
    <main>
      <section className="hero">
        <div className="container">
          <h1 className="hero__title">{t("home.heroTitle")}</h1>
          <p className="hero__subtitle">{t("home.heroSubtitle")}</p>
        </div>
      </section>

      <section className="section" id="create">
        <div className="container">
          <h2>{t("home.createTitle")}</h2>
          <CreateEventForm />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>{t("home.upcomingTitle")}</h2>
          {events.length === 0 ? (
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
          )}
        </div>
      </section>
    </main>
  );
}
