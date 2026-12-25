import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import type { CreateEventResult } from "@calendary/shared";
import { useClipboard } from "@/shared/hooks/useClipboard";

/** The only time the manage link is shown: the API keeps just its hash. */
export function EventCreatedPanel({ event, manageToken }: CreateEventResult) {
  const { t } = useTranslation();
  const { copied, copy } = useClipboard();
  const manageUrl = `${window.location.origin}/e/${event.slug}/manage#${manageToken}`;

  return (
    <div className="card created-panel" role="status">
      <h3>{t("created.title")}</h3>
      <p>{t("created.intro")}</p>
      <p className="created-panel__link">
        <code>{manageUrl}</code>
      </p>
      <div className="created-panel__actions">
        <button className="btn" type="button" onClick={() => void copy(manageUrl)}>
          {copied ? t("created.copied") : t("created.copy")}
        </button>
        <Link className="btn btn--primary" to={`/e/${event.slug}`}>
          {t("created.goToEvent")}
        </Link>
      </div>
    </div>
  );
}
