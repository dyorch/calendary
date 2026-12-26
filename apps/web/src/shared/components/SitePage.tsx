import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { SiteHeader } from "./SiteHeader";

interface SitePageProps {
  /** Drawing above the header. */
  banner?: ReactNode;
  children: ReactNode;
}

/** Frame of every page that is not an event: header, content and footer. */
export function SitePage({ banner, children }: SitePageProps) {
  const { t } = useTranslation();
  return (
    <div className="site-page">
      <div className="site-page__top">
        {banner}
        <div className="wrap">
          <SiteHeader />
        </div>
      </div>
      {children}
      <footer className="site-footer">
        <div className="wrap site-footer__inner">
          <Link className="site-footer__brand" to="/">
            {t("brand")}
          </Link>
          <a href="https://dyorch.com">{t("footer.author")}</a>
        </div>
      </footer>
    </div>
  );
}
