import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { EVENT_TYPE_CONFIG, type EventDto } from "@calendary/shared";
import { Ground, LookProvider, Ornament } from "@/modules/looks";
import { Playlist } from "@/modules/playlist";
import { GoingCard, RsvpSection } from "@/modules/rsvps";
import { WishWall } from "@/modules/wishes";
import { NotFoundPage } from "@/shared/components/NotFoundPage";
import { QueryState } from "@/shared/components/QueryState";
import { SiteHeader } from "@/shared/components/SiteHeader";
import { SitePage } from "@/shared/components/SitePage";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { ApiRequestError } from "@/shared/lib/http";
import { Countdown } from "../components/Countdown";
import { EventDetails } from "../components/EventDetails";
import { EventHero } from "../components/EventHero";
import { useEvent } from "../hooks/useEvent";

export default function EventPage() {
  const { slug = "" } = useParams();
  const query = useEvent(slug);
  useDocumentTitle(query.data?.title);

  if (query.error instanceof ApiRequestError && query.error.status === 404) return <NotFoundPage />;
  if (query.data) return <EventView event={query.data} />;
  return (
    <SitePage>
      <main className="wrap page-body">
        <QueryState query={query}>{() => null}</QueryState>
      </main>
    </SitePage>
  );
}

/** Same structure for every event; the look decides how it is dressed. */
function EventView({ event }: { event: EventDto }) {
  const { t } = useTranslation();
  const { slug, type, style, color } = event;

  return (
    <LookProvider type={type} style={style} color={color} className="event">
      {event.visibility === "private" && <meta name="robots" content="noindex" />}
      <Ground />
      <Ornament edge="top" />
      <div className="wrap event__content">
        <SiteHeader />
        <main>
          <EventHero event={event} />
          <Countdown startsAt={event.startsAt} />
          <EventDetails event={event}>
            <GoingCard slug={slug} />
          </EventDetails>
          <div className="event__guests">
            <RsvpSection slug={slug} />
            <WishWall slug={slug} title={t(`eventTypes.${type}.wallTitle`)} />
          </div>
          {EVENT_TYPE_CONFIG[type].playlist && <Playlist slug={slug} coverUrl={event.coverUrl} />}
        </main>
        <footer className="event-footer">
          <span>{t("footer.madeWith")}</span>
          <Link className="text-link" to="/create">
            {t("footer.makeYours")}
          </Link>
        </footer>
      </div>
      <Ornament edge="bottom" />
    </LookProvider>
  );
}
