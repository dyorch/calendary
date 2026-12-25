import { useTranslation } from "react-i18next";
import { QueryState } from "@/shared/components/QueryState";
import { useMyRsvp } from "../hooks/useMyRsvp";
import { useRsvpSummary } from "../hooks/useRsvpSummary";
import { RsvpForm } from "./RsvpForm";

export function RsvpSection({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const mine = useMyRsvp(slug);
  const { data: summary } = useRsvpSummary(slug);

  return (
    <section className="section" id="rsvp">
      <div className="container">
        <h2>{t("rsvp.title")}</h2>
        {summary && summary.attendingCount > 0 && (
          <p className="rsvp-summary">
            {t("rsvp.attendingCount", { count: summary.attendingCount })}
            {summary.totalGuests > 0 && (
              <> · {t("rsvp.plusGuests", { count: summary.totalGuests })}</>
            )}
          </p>
        )}
        <QueryState query={mine}>
          {(current) => <RsvpForm slug={slug} current={current} />}
        </QueryState>
      </div>
    </section>
  );
}
