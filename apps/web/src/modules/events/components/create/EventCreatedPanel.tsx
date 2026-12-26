import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useClipboard } from "@/shared/hooks/useClipboard";
import type { PublishedEvent } from "../../hooks/useCreateEvent";

function LinkToCopy({ title, hint, url }: { title: string; hint: string; url: string }) {
  const { t } = useTranslation();
  const { copied, copy } = useClipboard();
  return (
    <div className="created__link">
      <h2>{title}</h2>
      <p>{hint}</p>
      <code>{url}</code>
      <button className="btn btn--primary" type="button" onClick={() => void copy(url)}>
        {copied ? t("created.copied") : t("created.copy")}
      </button>
    </div>
  );
}

/** The only time the manage link is shown: the API keeps just its hash. */
export function EventCreatedPanel({ event, manageToken, coverFailed }: PublishedEvent) {
  const { t } = useTranslation();
  const eventUrl = `${window.location.origin}/e/${event.slug}`;

  return (
    <div className="created" role="status">
      <h1 className="page-title">{t("created.title")}</h1>
      {coverFailed && <p className="notice">{t("created.coverFailed")}</p>}
      <LinkToCopy
        title={t("created.guestsTitle")}
        hint={t(`created.guests.${event.visibility}`)}
        url={eventUrl}
      />
      <LinkToCopy
        title={t("created.manageTitle")}
        hint={t("created.manageHint")}
        url={`${eventUrl}/manage#${manageToken}`}
      />
      <Link className="btn btn--accent btn--large" to={`/e/${event.slug}`}>
        {t("created.goToEvent")}
      </Link>
    </div>
  );
}
