import { useTranslation } from "react-i18next";
import type { RsvpDto, RsvpSummaryDto } from "@calendary/shared";

interface GuestListProps {
  rsvps: RsvpDto[];
  summary: RsvpSummaryDto;
}

export function GuestList({ rsvps, summary }: GuestListProps) {
  const { t } = useTranslation();
  const totals = [
    { label: t("manage.attending"), value: summary.attendingCount },
    { label: t("manage.guests"), value: summary.totalGuests },
    { label: t("manage.notAttending"), value: summary.notAttendingCount },
  ];

  return (
    <>
      <section className="section">
        <h2>{t("manage.summaryTitle")}</h2>
        <div className="detail-grid">
          {totals.map((total) => (
            <div key={total.label} className="card detail">
              <p className="eyebrow">{total.label}</p>
              <p className="detail__main">{total.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>{t("manage.rsvpListTitle")}</h2>
        {rsvps.length === 0 ? (
          <p className="empty-state">{t("manage.rsvpEmpty")}</p>
        ) : (
          <ul className="manage-list">
            {rsvps.map((rsvp) => (
              <li key={rsvp.id} className="card manage-row">
                <span className="manage-row__name">{rsvp.name}</span>
                <span className="badge">{rsvp.attending ? t("manage.yes") : t("manage.no")}</span>
                {rsvp.guests > 0 && <span>+{rsvp.guests}</span>}
                {rsvp.message && <span className="manage-row__message">{rsvp.message}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
