import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { SitePage } from "./SitePage";

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <SitePage>
      <main className="wrap page-body page-body--narrow">
        <h1 className="page-title">{t("notFound.title")}</h1>
        <p>{t("notFound.hint")}</p>
        <Link className="btn btn--primary" to="/">
          {t("notFound.back")}
        </Link>
      </main>
    </SitePage>
  );
}
