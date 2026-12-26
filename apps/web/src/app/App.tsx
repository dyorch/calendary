import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { NotFoundPage } from "@/shared/components/NotFoundPage";
import { useScrollOnNavigation } from "./hooks/useScrollOnNavigation";

// Most visits are guests opening one event: they should not download the rest.
const HomePage = lazy(() => import("@/modules/events/pages/HomePage"));
const CreatePage = lazy(() => import("@/modules/events/pages/CreatePage"));
const EventPage = lazy(() => import("@/modules/events/pages/EventPage"));
const ManagePage = lazy(() => import("@/modules/manage/pages/ManagePage"));

export function App() {
  useScrollOnNavigation();

  return (
    <Suspense>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/create" element={<CreatePage />} />
        <Route path="/e/:slug" element={<EventPage />} />
        <Route path="/e/:slug/manage" element={<ManagePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
