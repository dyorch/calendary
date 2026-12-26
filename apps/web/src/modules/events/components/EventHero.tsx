import { useTranslation } from "react-i18next";
import type { EventDto } from "@calendary/shared";
import { Cover, Sprig, useLook } from "@/modules/looks";
import { formatEventDate, formatEventTime } from "@/shared/lib/format-date";

/** Long titles get smaller type, so they do not take over the page. */
const LONG_TITLE = 34;

export function EventHero({ event }: { event: EventDto }) {
  const { t, i18n } = useTranslation();
  const { style } = useLook();
  const language = i18n.resolvedLanguage ?? "es";
  const isElegant = style === "elegant";

  return (
    <div className="event-hero">
      <div className="event-hero__text">
        <div className="event-hero__heading">
          {isElegant && <Sprig className="event-hero__sprig" />}
          <h1 className={`event-hero__title${event.title.length > LONG_TITLE ? " is-long" : ""}`}>
            {event.title}
          </h1>
          {isElegant && <Sprig className="event-hero__sprig event-hero__sprig--right" />}
        </div>
        <p className="event-hero__date">
          <time dateTime={event.startsAt}>
            {formatEventDate(event.startsAt, language)}, {formatEventTime(event.startsAt, language)}
          </time>
        </p>
        {event.description && <p className="event-hero__description">{event.description}</p>}
        <p className="event-hero__host">{t("details.hostedBy", { name: event.hostName })}</p>
      </div>
      <div className="event-hero__frame">
        <div className="cover">
          <Cover photoUrl={event.coverUrl} />
        </div>
      </div>
    </div>
  );
}
