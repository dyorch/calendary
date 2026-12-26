import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { LanguageSwitcher } from "./LanguageSwitcher";

/** Same header everywhere; it takes the colors of the page it is on. */
export function SiteHeader() {
  const { t } = useTranslation();
  return (
    <header className="site-header">
      <Link className="site-header__brand" to="/">
        {t("brand")}
      </Link>
      <nav className="site-header__nav">
        <LanguageSwitcher />
        <Link className="site-header__create" to="/create">
          {t("header.create")}
        </Link>
      </nav>
    </header>
  );
}
