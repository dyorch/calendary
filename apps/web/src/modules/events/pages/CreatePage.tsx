import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { EVENT_TYPES, type EventType } from "@calendary/shared";
import { SitePage } from "@/shared/components/SitePage";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { CreateEventForm } from "../components/create/CreateEventForm";
import { EventCreatedPanel } from "../components/create/EventCreatedPanel";
import type { PublishedEvent } from "../hooks/useCreateEvent";

const isEventType = (value: string | null): value is EventType =>
  EVENT_TYPES.some((type) => type === value);

export default function CreatePage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const [created, setCreated] = useState<PublishedEvent | null>(null);
  const type = params.get("type");
  useDocumentTitle(t("create.title"));

  const showCreated = (event: PublishedEvent) => {
    setCreated(event);
    window.scrollTo(0, 0);
  };

  return (
    <SitePage>
      <main className="wrap page-body">
        {created ? (
          <EventCreatedPanel {...created} />
        ) : (
          <>
            <h1 className="page-title">{t("create.title")}</h1>
            <CreateEventForm
              initialType={isEventType(type) ? type : "birthday"}
              onCreated={showCreated}
            />
          </>
        )}
      </main>
    </SitePage>
  );
}
