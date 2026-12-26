import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import type { EventSummaryDto } from "@calendary/shared";
import { Cover, LookProvider } from "@/modules/looks";
import { QueryState } from "@/shared/components/QueryState";
import { formatEventDate, formatEventTime } from "@/shared/lib/format-date";
import { useUpcomingEvents } from "../hooks/useUpcomingEvents";

const FIRST_EVENTS = 6;

function EventCard({ event }: { event: EventSummaryDto }) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "es";

  return (
    <LookProvider type={event.type} style={event.style} color={event.color} className="event-card">
      <Link className="event-card__link" to={`/e/${event.slug}`}>
        <div className="event-card__cover cover">
          <Cover photoUrl={event.coverUrl} />
        </div>
        <div className="event-card__text">
          <h3 className="event-card__title">{event.title}</h3>
          <p>
            {formatEventDate(event.startsAt, language)}, {formatEventTime(event.startsAt, language)}
          </p>
          {event.venue && <p>{event.venue}</p>}
        </div>
      </Link>
    </LookProvider>
  );
}

function EventCards({ events }: { events: EventSummaryDto[] }) {
  const { t } = useTranslation();
  const [isExpanded, setExpanded] = useState(false);
  if (events.length === 0) return <p>{t("home.noUpcoming")}</p>;

  const visible = isExpanded ? events : events.slice(0, FIRST_EVENTS);
  return (
    <>
      <ul className="event-cards">
        {visible.map((event) => (
          <li key={event.slug}>
            <EventCard event={event} />
          </li>
        ))}
      </ul>
      {visible.length < events.length && (
        <button className="btn btn--outline" type="button" onClick={() => setExpanded(true)}>
          {t("home.showAll", { count: events.length })}
        </button>
      )}
    </>
  );
}

export function UpcomingEvents() {
  return <QueryState query={useUpcomingEvents()}>{(events) => <EventCards events={events} />}</QueryState>;
}
