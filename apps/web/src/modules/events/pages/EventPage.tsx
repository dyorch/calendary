import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { EVENT_TYPE_CONFIG } from "@calendary/shared";
import { Playlist } from "@/modules/playlist";
import { RsvpSection } from "@/modules/rsvps";
import { WishWall } from "@/modules/wishes";
import { NotFoundPage } from "@/shared/components/NotFoundPage";
import { QueryState } from "@/shared/components/QueryState";
import { formatEventDate, formatEventTime } from "@/shared/lib/format-date";
import { ApiRequestError } from "@/shared/lib/http";
import { Countdown } from "../components/Countdown";
import { EventDetails } from "../components/EventDetails";
import { useEvent } from "../hooks/useEvent";
import { useEventTheme } from "../hooks/useEventTheme";
import { CONFETTI_COLORS, resolveTheme } from "../lib/event-theme";

export function EventPage() {
  const { slug = "" } = useParams();
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "es";
  const query = useEvent(slug);
  const event = query.data;
  const theme = event ? resolveTheme(event) : null;
  useEventTheme(theme);

  if (query.error instanceof ApiRequestError && query.error.status === 404) return <NotFoundPage />;
  if (!event || !theme) {
    return (
      <main className="container section">
        <QueryState query={query}>{() => null}</QueryState>
      </main>
    );
  }

  return (
    <main>
      <section className="event-hero">
        <div className="container">
          <p className="eyebrow">
            {t(`eventTypes.${event.type}.label`)} · {t("details.hostedBy")} {event.hostName}
          </p>
          <h1 className="hero__title">{event.title}</h1>
          <p className="event-hero__date">
            {formatEventDate(event.startsAt, language)} · {formatEventTime(event.startsAt, language)}
          </p>
          {event.description && <p className="event-hero__description">{event.description}</p>}
          <Countdown startsAt={event.startsAt} confettiColors={CONFETTI_COLORS[theme]} />
        </div>
      </section>

      <EventDetails event={event} />
      <RsvpSection slug={event.slug} />
      <WishWall slug={event.slug} title={t(`eventTypes.${event.type}.wallTitle`)} />
      {EVENT_TYPE_CONFIG[event.type].playlist && <Playlist slug={event.slug} />}
    </main>
  );
}
