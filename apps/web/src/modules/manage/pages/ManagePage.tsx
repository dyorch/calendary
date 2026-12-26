import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { useEvent } from "@/modules/events";
import { useManagedRsvps } from "@/modules/rsvps";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { QueryState } from "@/shared/components/QueryState";
import { SitePage } from "@/shared/components/SitePage";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { ApiRequestError } from "@/shared/lib/http";
import { EventSettings } from "../components/EventSettings";
import { GuestList } from "../components/GuestList";
import { Moderation } from "../components/Moderation";
import { UnlockForm } from "../components/UnlockForm";
import { useManageToken } from "../hooks/useManageToken";

export default function ManagePage() {
  const { slug = "" } = useParams();
  // Each event has its own token: start over when the address changes.
  return <EventManager key={slug} slug={slug} />;
}

function EventManager({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const { token, saveToken } = useManageToken(slug);
  const event = useEvent(slug);
  const guests = useManagedRsvps(slug, token);
  const isRejected = guests.error instanceof ApiRequestError && guests.error.status === 401;
  useDocumentTitle(t("manage.title"));

  return (
    <SitePage>
      <meta name="robots" content="noindex" />
      <main className="wrap page-body page-body--narrow">
        <div>
          <h1 className="page-title">{event.data?.title ?? t("manage.title")}</h1>
          <Link className="text-link" to={`/e/${slug}`}>
            {t("manage.seeEvent")}
          </Link>
        </div>

        {token === null || isRejected ? (
          <>
            {isRejected && <ErrorNotice error={guests.error} />}
            <UnlockForm onUnlock={saveToken} />
          </>
        ) : (
          <>
            <QueryState query={guests}>{(data) => <GuestList {...data} />}</QueryState>
            {guests.data && (
              <QueryState query={event}>
                {(data) => (
                  <>
                    <EventSettings event={data} token={token} />
                    <Moderation event={data} token={token} />
                  </>
                )}
              </QueryState>
            )}
          </>
        )}
      </main>
    </SitePage>
  );
}
