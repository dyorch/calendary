import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { useManagedRsvps } from "@/modules/rsvps";
import { ErrorNotice } from "@/shared/components/ErrorNotice";
import { QueryState } from "@/shared/components/QueryState";
import { ApiRequestError } from "@/shared/lib/http";
import { GuestList } from "../components/GuestList";
import { Moderation } from "../components/Moderation";
import { UnlockForm } from "../components/UnlockForm";
import { useManageToken } from "../hooks/useManageToken";

export function ManagePage() {
  const { slug = "" } = useParams();
  // Each event has its own token: start over when the address changes.
  return <EventManager key={slug} slug={slug} />;
}

function EventManager({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const { token, saveToken } = useManageToken(slug);
  const guests = useManagedRsvps(slug, token);
  const isRejected = guests.error instanceof ApiRequestError && guests.error.status === 401;

  return (
    <main className="container section">
      <h1>{t("manage.title")}</h1>

      {token === null || isRejected ? (
        <>
          {isRejected && <ErrorNotice error={guests.error} />}
          <UnlockForm onUnlock={saveToken} />
        </>
      ) : (
        <QueryState query={guests}>
          {(data) => (
            <>
              <GuestList {...data} />
              <Moderation slug={slug} token={token} />
            </>
          )}
        </QueryState>
      )}
    </main>
  );
}
