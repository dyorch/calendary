import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { EVENT_TYPES } from "@calendary/shared";
import { EventTypeIcon, PatternFill, patterns, TypePattern } from "@/modules/looks";
import { SitePage } from "@/shared/components/SitePage";
import { StyleSamples } from "../components/StyleSamples";
import { UpcomingEvents } from "../components/UpcomingEvents";

const PENNANTS = ["var(--accent)", "var(--main)", "var(--tint)"];
const STEPS = ["choose", "personalize", "share"] as const;

export default function HomePage() {
  const { t } = useTranslation();

  return (
    <SitePage
      banner={
        <div className="ornament" style={{ height: 58 }}>
          <PatternFill {...patterns.pennantsSize(PENNANTS.length)}>
            <patterns.Pennants colors={PENNANTS} />
          </PatternFill>
        </div>
      }
    >
      <main>
        <section className="home-hero">
          <PatternFill {...patterns.CONFETTI_SIZE} className="ground">
            <patterns.Confetti colors={["var(--line)", "var(--main-soft)"]} />
          </PatternFill>
          <div className="wrap home-hero__inner">
            <div className="home-hero__text">
              <h1 className="home-hero__title">{t("home.title")}</h1>
              <p className="home-hero__lead">{t("home.lead")}</p>
              <Link className="btn btn--accent btn--large" to="/create">
                {t("header.create")}
              </Link>
              <p>{t("home.free")}</p>
            </div>
            <ul className="type-tiles">
              {EVENT_TYPES.map((type) => (
                <li key={type}>
                  <Link className="type-tile" to={`/create?type=${type}`}>
                    <TypePattern type={type} className="type-tile__pattern" />
                    <EventTypeIcon type={type} className="type-tile__icon" />
                    <span className="type-tile__name">{t(`eventTypes.${type}.label`)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="home-section">
          <div className="wrap home-section__inner">
            <h2 className="home-section__title">{t("home.stylesTitle")}</h2>
            <StyleSamples />
          </div>
        </section>

        <section className="home-section home-section--tinted">
          <ol className="wrap steps">
            {STEPS.map((step, i) => (
              <li key={step} className="steps__item">
                <span className="steps__number" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h2 className="steps__title">{t(`home.steps.${step}.title`)}</h2>
                  <p>{t(`home.steps.${step}.text`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="home-section">
          <div className="wrap home-section__inner">
            <div>
              <h2 className="home-section__title">{t("home.upcomingTitle")}</h2>
              <p>{t("home.upcomingLead")}</p>
            </div>
            <UpcomingEvents />
          </div>
        </section>
      </main>
    </SitePage>
  );
}
