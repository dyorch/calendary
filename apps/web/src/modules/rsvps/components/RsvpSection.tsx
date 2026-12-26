import { useTranslation } from "react-i18next";
import { useLook } from "@/modules/looks";
import { QueryState } from "@/shared/components/QueryState";
import { useMyRsvp } from "../hooks/useMyRsvp";
import { RsvpForm } from "./RsvpForm";

export function RsvpSection({ slug }: { slug: string }) {
  const { t } = useTranslation();
  const mine = useMyRsvp(slug);
  const tone = useLook().style === "elegant" ? "formal" : "friendly";

  return (
    <section className="block block--main rsvp" id="rsvp">
      <h2 className="block__title rsvp__title">{t(`rsvp.${tone}.title`)}</h2>
      <QueryState query={mine}>
        {(current) => <RsvpForm slug={slug} current={current} tone={tone} />}
      </QueryState>
    </section>
  );
}
