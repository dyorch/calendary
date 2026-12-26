import { useTranslation } from "react-i18next";
import { useRsvpSummary } from "../hooks/useRsvpSummary";

/** How many people said yes. Who they are is only for the creator. */
export function GoingCard({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const { data: summary } = useRsvpSummary(slug);
  if (!summary || summary.attendingCount === 0) return null;

  return (
    <div className="detail detail--going">
      <div className="detail__sheet" aria-hidden="true">
        <span className="detail__sheet-day">{summary.attendingCount}</span>
      </div>
      <div className="detail__text">
        <h2 className="detail__label">{t("rsvp.going")}</h2>
        <p className="detail__main">{t("rsvp.attendingCount", { count: summary.attendingCount })}</p>
        {summary.totalGuests > 0 && <p>{t("rsvp.plusGuests", { count: summary.totalGuests })}</p>}
      </div>
    </div>
  );
}
