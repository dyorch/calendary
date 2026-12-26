import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES } from "@/i18n";

/** Offers the other language, named in that language. */
export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const other = SUPPORTED_LANGUAGES.find((language) => language !== i18n.resolvedLanguage) ?? "en";

  return (
    <button
      className="language-switcher"
      type="button"
      lang={other}
      aria-label={t("header.switchLanguage", { lng: other })}
      onClick={() => void i18n.changeLanguage(other)}
    >
      {other.toUpperCase()}
    </button>
  );
}
