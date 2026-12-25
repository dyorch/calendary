import { Route, Routes } from "react-router-dom";
import { EventPage, HomePage } from "@/modules/events";
import { ManagePage } from "@/modules/manage";
import { NotFoundPage } from "@/shared/components/NotFoundPage";
import { AppLayout } from "./AppLayout";
import { useScrollOnNavigation } from "./hooks/useScrollOnNavigation";

export function App() {
  useScrollOnNavigation();

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/e/:slug" element={<EventPage />} />
        <Route path="/e/:slug/manage" element={<ManagePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppLayout>
  );
}
