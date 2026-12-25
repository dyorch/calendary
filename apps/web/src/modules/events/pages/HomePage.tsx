import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { CreateEventResult } from "@calendary/shared";
import { CreateEventForm } from "../components/CreateEventForm";
import { EventCreatedPanel } from "../components/EventCreatedPanel";
import { UpcomingEvents } from "../components/UpcomingEvents";

export function HomePage() {
  const { t } = useTranslation();
  const [created, setCreated] = useState<CreateEventResult | null>(null);

  return (
    <main>
      <section className="hero">
        <div className="container">
          <h1 className="hero__title">{t("home.heroTitle")}</h1>
          <p className="hero__subtitle">{t("home.heroSubtitle")}</p>
        </div>
      </section>

      <section className="section" id="create">
        <div className="container">
          <h2>{t("home.createTitle")}</h2>
          {created ? <EventCreatedPanel {...created} /> : <CreateEventForm onCreated={setCreated} />}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>{t("home.upcomingTitle")}</h2>
          <UpcomingEvents />
        </div>
      </section>
    </main>
  );
}
