import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <main className="container section not-found">
      <h1>{t("notFound.title")}</h1>
      <Link className="btn" to="/">
        {t("notFound.back")}
      </Link>
    </main>
  );
}
