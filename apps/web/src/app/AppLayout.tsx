import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/shared/components/LanguageSwitcher";

export function AppLayout({ children }: { children: ReactNode }) {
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

      {children}

      <footer className="site-footer">
        <div className="container">
          <span>{t("brand")}</span> · <span>{t("footer.line")}</span>
        </div>
      </footer>
    </>
  );
}
