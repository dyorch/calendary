import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { EVENT_STYLES, STYLE_COLORS, type EventStyle, type EventType } from "@calendary/shared";
import { LookProvider, NumberArt, useLook } from "@/modules/looks";

/** A demo event of each style; see apps/api/scripts/demo-events.mjs. */
const SAMPLES: Record<EventStyle, { type: EventType; slug: string; number: string }> = {
  elegant: { type: "wedding", slug: "la-boda-de-elena-y-bruno", number: "98" },
  playful: { type: "birthday", slug: "los-30-de-marcela", number: "29" },
  casual: { type: "general", slug: "noche-de-lectura", number: "63" },
  sweet: { type: "baby_shower", slug: "baby-shower-de-mateo", number: "35" },
  night: { type: "farewell", slug: "la-despedida-de-andres", number: "14" },
};

function SampleNumber({ value }: { value: string }) {
  return <NumberArt art={useLook().digits} value={value} />;
}

export function StyleSamples() {
  const { t } = useTranslation();
  return (
    <ul className="style-samples">
      {EVENT_STYLES.map((style) => {
        const { type, slug, number } = SAMPLES[style];
        return (
          <li key={style}>
            <LookProvider type={type} style={style} color={STYLE_COLORS[style]} className="style-sample">
              <Link className="style-sample__link" to={`/e/${slug}`}>
                <div className="style-sample__number" aria-hidden="true">
                  <SampleNumber value={number} />
                </div>
                <h3 className="style-sample__name">{t(`styles.${style}.label`)}</h3>
                <p>{t(`styles.${style}.description`)}</p>
                <span className="text-link">{t("home.seeExample")}</span>
              </Link>
            </LookProvider>
          </li>
        );
      })}
    </ul>
  );
}
