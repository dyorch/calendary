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
    <section className="manage-section">
      <h2>{t("manage.rsvpListTitle")}</h2>
      <dl className="totals">
        {totals.map((total) => (
          <div key={total.label} className="totals__item">
            <dt>{total.label}</dt>
            <dd>{total.value}</dd>
          </div>
        ))}
      </dl>
      {rsvps.length === 0 ? (
        <p>{t("manage.rsvpEmpty")}</p>
      ) : (
        <ul className="rows">
          {rsvps.map((rsvp) => (
            <li key={rsvp.id} className="row">
              <div className="row__text">
                <strong>{rsvp.name}</strong>
                {rsvp.message && <span>{rsvp.message}</span>}
              </div>
              <span>
                {rsvp.attending
                  ? t("manage.comes", { count: rsvp.guests })
                  : t("manage.doesNotCome")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
