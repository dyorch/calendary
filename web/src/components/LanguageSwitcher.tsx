import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES } from "../i18n";

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current = i18n.resolvedLanguage ?? "es";

  return (
    <div className="lang-switcher" role="group" aria-label="Language">
      {SUPPORTED_LANGUAGES.map((language) => (
        <button
          key={language}
          type="button"
          className={`lang-switcher__option${language === current ? " is-active" : ""}`}
          onClick={() => void i18n.changeLanguage(language)}
          aria-pressed={language === current}
        >
          {language.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
