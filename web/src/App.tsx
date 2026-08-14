import { Link, Route, Routes } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "./components/LanguageSwitcher";
import { EventPage } from "./pages/EventPage";
import { HomePage } from "./pages/HomePage";
import { ManagePage } from "./pages/ManagePage";
import { NotFoundPage } from "./pages/NotFoundPage";

export function App() {
  const { t } = useTranslation();

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link className="site-header__brand" to="/">
            {t("brand")}
          </Link>
          <nav className="site-header__nav">
            <Link className="btn btn--small" to="/#create">
              {t("header.create")}
            </Link>
            <LanguageSwitcher />
          </nav>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/e/:slug" element={<EventPage />} />
        <Route path="/e/:slug/manage" element={<ManagePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <footer className="site-footer">
        <div className="container">
          <span>{t("brand")}</span> · <span>{t("footer.line")}</span>
        </div>
      </footer>
    </>
  );
}
